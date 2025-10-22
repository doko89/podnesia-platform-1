# Backend Structure Document for Podnesia Platform

## 1. Backend Architecture

Our backend is built on a modern, modular, and type-safe JavaScript/TypeScript stack. The core components are:

- **Next.js API Routes**: Serve as our HTTP server framework, providing RESTful endpoints and edge functions where needed.  
- **TypeScript**: Ensures type safety across the entire codebase, reducing runtime errors and improving maintainability.  
- **Drizzle ORM**: A TypeScript-first ORM that handles database queries in a type-safe way, streamlining schema definitions and migrations.  
- **Feature-Based Folder Structure**: Organizes code by feature (e.g., `auth`, `servers`, `containers`), making it easy to find and extend functionality.

How this supports key goals:

- **Scalability**:  
  • Stateless API routes can be scaled horizontally behind a load balancer.  
  • Database connections are pooled efficiently by Drizzle and PostgreSQL.  
- **Maintainability**:  
  • Clear separation of concerns (routes, services, utilities, schema).  
  • Type safety and consistent linting/formatting prevent drift as the codebase grows.  
- **Performance**:  
  • Serverless or container-based deployments reduce cold-start times for API routes.  
  • Caching layers (see Infrastructure Components) speed up repeated queries and static asset delivery.

## 2. Database Management

We use a relational database for strong consistency and complex queries:

- **Technology**:  
  • PostgreSQL (hosted as a managed instance, e.g., AWS RDS or DigitalOcean Managed DB)  
  • Drizzle ORM for schema definition and data access
- **Data Structure**:  
  • 13 core tables: Users, Servers, Containers, Templates, Packages, Transactions, Coupons, BalanceTopUps, Tickets, TicketMessages, ContainerStats, AgentHealthChecks, Roles.  
  • Relationships are defined in Drizzle with one-to-many and many-to-many as needed (for example, one user can own multiple servers).  
- **Data Access**:  
  • All queries go through Drizzle’s type-safe query builder.  
  • Connection pooling and prepared statements optimize database load.  
- **Data Management Practices**:  
  • Versioned migrations to evolve the schema over time.  
  • Automated backups and point-in-time recovery settings on the managed database.  
  • Encryption of sensitive columns (API tokens, container environment variables) with AES-256 before storage.

## 3. Database Schema

Below is a human-readable overview of each table’s purpose and main fields, followed by the PostgreSQL `CREATE TABLE` statements.

### Human-Readable Schema Overview

- **Users**: Stores account information and roles.  
  Fields: `id`, `email`, `passwordHash`, `role` (`admin` or `user`), `createdAt`, `updatedAt`.
- **Servers**: Remote Docker host details.  
  Fields: `id`, `userId`, `name`, `host`, `port`, `apiTokenEncrypted`, `createdAt`.
- **Containers**: Tracks container instances on servers.  
  Fields: `id`, `serverId`, `templateId`, `status`, `createdAt`, `stoppedAt`.
- **Templates**: Predefined container configurations.  
  Fields: `id`, `name`, `image`, `defaultEnvVars`, `cpuLimit`, `memoryLimit`.
- **Packages**: Billing packages for container plans.  
  Fields: `id`, `name`, `pricePerHour`, `cpu`, `memory`.
- **Transactions**: Records billing events.  
  Fields: `id`, `userId`, `amount`, `type` (`debit`, `credit`), `relatedContainerId`, `timestamp`.
- **Coupons**: Discount codes.  
  Fields: `id`, `code`, `discountPercent`, `expiresAt`.
- **BalanceTopUps**: User balance additions.  
  Fields: `id`, `userId`, `amount`, `paymentProvider`, `timestamp`.
- **Tickets**: Support requests.  
  Fields: `id`, `userId`, `subject`, `status`, `createdAt`, `closedAt`.
- **TicketMessages**: Messages within tickets.  
  Fields: `id`, `ticketId`, `senderId`, `message`, `sentAt`.
- **ContainerStats**: Periodic resource usage.  
  Fields: `id`, `containerId`, `cpuUsage`, `memoryUsage`, `timestamp`.
- **AgentHealthChecks**: Tracks agent availability.  
  Fields: `id`, `serverId`, `status`, `checkedAt`.
- **Roles**: Defines available user roles.  
  Fields: `roleName`, `permissions`.

### PostgreSQL Schema (SQL)

```sql
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(50) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE servers (
  id SERIAL PRIMARY KEY,
  user_id INT REFERENCES users(id) ON DELETE CASCADE,
  name VARCHAR(100) NOT NULL,
  host VARCHAR(255) NOT NULL,
  port INT NOT NULL,
  api_token_encrypted TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE templates (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  image VARCHAR(255) NOT NULL,
  default_env_vars JSONB,
  cpu_limit INT,
  memory_limit INT
);

CREATE TABLE containers (
  id SERIAL PRIMARY KEY,
  server_id INT REFERENCES servers(id) ON DELETE CASCADE,
  template_id INT REFERENCES templates(id),
  status VARCHAR(50) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  stopped_at TIMESTAMPTZ
);

CREATE TABLE packages (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  price_per_hour DECIMAL(10,2) NOT NULL,
  cpu INT,
  memory INT
);

CREATE TABLE transactions (
  id SERIAL PRIMARY KEY,
  user_id INT REFERENCES users(id) ON DELETE SET NULL,
  amount DECIMAL(10,2) NOT NULL,
  type VARCHAR(20) NOT NULL,
  related_container_id INT REFERENCES containers(id),
  timestamp TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE coupons (
  id SERIAL PRIMARY KEY,
  code VARCHAR(50) UNIQUE NOT NULL,
  discount_percent INT NOT NULL,
  expires_at TIMESTAMPTZ
);

CREATE TABLE balance_top_ups (
  id SERIAL PRIMARY KEY,
  user_id INT REFERENCES users(id) ON DELETE SET NULL,
  amount DECIMAL(10,2) NOT NULL,
  payment_provider VARCHAR(100),
  timestamp TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE tickets (
  id SERIAL PRIMARY KEY,
  user_id INT REFERENCES users(id) ON DELETE SET NULL,
  subject VARCHAR(255) NOT NULL,
  status VARCHAR(50) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  closed_at TIMESTAMPTZ
);

CREATE TABLE ticket_messages (
  id SERIAL PRIMARY KEY,
  ticket_id INT REFERENCES tickets(id) ON DELETE CASCADE,
  sender_id INT REFERENCES users(id),
  message TEXT NOT NULL,
  sent_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE container_stats (
  id SERIAL PRIMARY KEY,
  container_id INT REFERENCES containers(id) ON DELETE CASCADE,
  cpu_usage FLOAT,
  memory_usage FLOAT,
  timestamp TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE agent_health_checks (
  id SERIAL PRIMARY KEY,
  server_id INT REFERENCES servers(id) ON DELETE CASCADE,
  status VARCHAR(50) NOT NULL,
  checked_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE roles (
  role_name VARCHAR(50) PRIMARY KEY,
  permissions JSONB
);
```  

## 4. API Design and Endpoints

We follow a RESTful design using **Next.js API Routes**, organized into three namespaces:

### Namespaces and Patterns

- **Public** (`/api/public`): Endpoints that don’t require authentication (e.g., health checks).  
- **User** (`/api/user`): Actions a logged-in user can perform (e.g., view containers, top up balance).  
- **Admin** (`/api/admin`): Restricted to `admin` role for platform-wide tasks (e.g., manage servers, approve coupons).

### Key Endpoints

- **Authentication**  
  • `POST /api/auth/signup` – Register a new user.  
  • `POST /api/auth/signin` – Log in and start a session.  
  • `POST /api/auth/signout` – End the current session.
- **User Functions**  
  • `GET /api/user/containers` – List your containers.  
  • `POST /api/user/containers` – Create a new container.  
  • `GET /api/user/balance` – Check current balance.  
  • `POST /api/user/top-up` – Add funds to your account.  
- **Admin Functions**  
  • `GET /api/admin/servers` – List all registered servers.  
  • `POST /api/admin/servers` – Register a new server.  
  • `PATCH /api/admin/servers/{id}` – Update server details.  
  • `GET /api/admin/users` – List all users.  
  • `PATCH /api/admin/users/{id}/role` – Change user role.  
- **Agent Communication**  
  • `POST /api/agents/{serverId}/command` – Send control commands to a Docker agent (start/stop).  
  • `GET /api/agents/{serverId}/stats` – Fetch real-time container stats.
- **Billing & Coupons**  
  • `GET /api/user/transactions` – View billing history.  
  • `POST /api/admin/coupons` – Create a new discount code.

Each route delegates business logic to a service layer in `/lib`, ensuring controllers stay thin and easy to test.

## 5. Hosting Solutions

We recommend a cloud-based approach for reliability and global reach:

- **Compute**:
  • AWS Fargate or AWS Elastic Beanstalk for containerized Next.js instances.  
  • Alternatively, Vercel for serverless Next.js deployments.
- **Database**:
  • Managed PostgreSQL on AWS RDS (Multi-AZ for failover).  
  • Automated backups and encryption at rest.
- **Networking & DNS**:
  • Amazon Route 53 for domain management.  
  • Application Load Balancer (ALB) for distributing traffic.

Benefits:

- **Reliability** with multi-zone deployments and managed failover.  
- **Scalability** through auto-scaling groups or Fargate’s on-demand scaling.  
- **Cost-Effectiveness** by paying for what you use and avoiding over-provisioning.

## 6. Infrastructure Components

We layer supporting services to boost performance and resilience:

- **Load Balancer**: Distributes incoming requests across multiple Next.js instances.  
- **Cache**:
  • Redis (Elasticache) for session storage and rate limiting.  
  • In-memory caching via Next.js ISR (Incremental Static Regeneration) for public data.
- **CDN**: Amazon CloudFront to deliver static assets (images, CSS, JS) from edge locations.  
- **Message Queue**: Redis-backed **BullMQ** (or Inngest) for background jobs (billing, health checks).  
- **Logging & Tracing**: Centralized logs in CloudWatch or DataDog; distributed tracing via OpenTelemetry.

These components work together to reduce latency, handle traffic spikes, and ensure background tasks don’t block user requests.

## 7. Security Measures

We apply multi-layered security best practices:

- **Authentication & Authorization**:
  • `better-auth` with encrypted, HTTP-only cookies.  
  • Role-Based Access Control (RBAC) enforced by Next.js middleware.  
- **Data Encryption**:
  • TLS 1.2+ for all client–server communication.  
  • AES-256 encryption of sensitive database columns before storage.  
  • Secrets (API keys, encryption key) managed via AWS Secrets Manager or environment variables.
- **Network Security**:
  • VPC isolation for RDS and Redis instances.  
  • Security groups with least-privilege rules.
- **Vulnerability Management**:
  • Regular dependency audits (npm audit).  
  • Container image scanning.
- **Compliance**:
  • GDPR-aware data handling (user data deletion on request).  
  • Audit logging of critical actions (role changes, billing adjustments).

## 8. Monitoring and Maintenance

To ensure uptime and smooth operation:

- **Monitoring Tools**:
  • Prometheus/Grafana or AWS CloudWatch for resource and application metrics.  
  • DataDog or New Relic for APM (Application Performance Monitoring).
- **Logging**:
  • Winston or pino for structured application logs, shipped to a central store.  
  • Alerting on error rate spikes or slow response times.
- **Maintenance Practices**:
  • Automated database migrations via CI/CD pipelines.  
  • Scheduled health checks and clean-up jobs via BullMQ cron tasks.  
  • Regular dependency updates with semantic-release and Dependabot.

## 9. Conclusion and Overall Backend Summary

The Podnesia backend is a robust, scalable, and secure foundation for container orchestration:

- Built on Next.js API Routes with TypeScript for fast development and strong type safety.  
- PostgreSQL + Drizzle ORM for reliable, relational data management and type-safe queries.  
- Modular, feature-based architecture for team collaboration and maintainability.  
- Cloud-native hosting on AWS or Vercel for high availability and automatic scaling.  
- Comprehensive security and monitoring safeguards to protect data and ensure performance.

Together, these components align perfectly with Podnesia’s goal of providing a full-featured, multi-tenant Docker orchestration platform with role-based access, real-time statistics, and automated billing.