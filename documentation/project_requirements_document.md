# Project Requirements Document (PRD)

## 1. Project Overview

Podnesia is a cloud orchestration web platform designed to manage fleets of remote Docker agents on behalf of its users. It provides a unified, multi-tenant interface for administrators and end users to register Docker hosts (called “servers”), launch and manage containers, define billing packages, and automate background tasks like usage reporting and billing. The platform solves the friction of dealing with disparate agent APIs, manual configuration, and billing calculations by offering a secure, role-based dashboard and a standardized service layer.  

We’re building Podnesia to accelerate time-to-market for container orchestration workflows while ensuring strong security, clear access controls, and automated billing. Key objectives for the first release include:  
- Secure sign-up/sign-in flows with admin and user roles.  
- A scalable PostgreSQL schema (13 tables) for servers, containers, packages, transactions, and more.  
- A polished React/Next.js UI for separate Admin and User dashboards.  
- A service layer to communicate with remote Docker agents and encrypted storage of credentials.  
- Automated background jobs for billing, health checks, and container metrics.  

**Success Criteria**  
- New users can register, add a Docker server, and launch containers in under five minutes.  
- Admins can define packages and view aggregated billing data with zero manual calculations.  
- API endpoints respond in under 100 ms at 100 parallel requests.  
- All sensitive data is AES-256 encrypted at rest, and role-based access rules are enforced consistently.

## 2. In-Scope vs. Out-of-Scope

**In-Scope (Version 1.0)**
- User authentication and session management using Better Auth.  
- Role-Based Access Control (admin vs. user) and route protection with Next.js middleware.  
- PostgreSQL database schema (13 core tables) defined via Drizzle ORM.  
- CRUD interfaces for:  
  - Servers (Docker agent registrations)  
  - Containers (create, start, stop, delete)  
  - Packages (billing plans)  
  - Transactions & Balance (top-up, auto-billing logs)  
- Agent communication service encapsulating API token auth, retries, and error handling.  
- AES-256 encryption utilities for sensitive fields (`api_token`, container env vars).  
- Background jobs (with BullMQ/Redis or Inngest) for:  
  - Auto-billing at the end of each billing cycle.  
  - Health checks on registered servers.  
  - Polling container metrics periodically.  
  - Archiving or suspending containers on insufficient balance.  
- A responsive Next.js + Tailwind + `shadcn/ui` dashboard layout with light/dark themes.  
- Basic unit and integration tests for core business logic.  

**Out-of-Scope (Later Phases)**
- Social login (Google OAuth) and SSO integrations.  
- Advanced analytics dashboards (charts, trend analysis).  
- Multi-cloud or hybrid orchestration beyond plain Docker agents.  
- Mobile-first or native mobile apps.  
- Plugin ecosystem for custom agent types.  
- Chat, notifications, or real-time WebSocket messaging.  
- GDPR compliance workflows (data deletion requests, audit logs beyond basic).  

## 3. User Flow

**New User Journey**  
1. Visitor lands on marketing site and clicks “Sign Up.”  
2. Fills name, email, password, selects “user” role, and confirms email.  
3. Redirected to the personal Dashboard (`/dashboard`).  
4. From the sidebar, user navigates to “Servers” and clicks “Add Server.”  
5. Enters server name, host URL, and API token (encrypted automatically).  
6. After validation, the new server appears in the table.  
7. User jumps to “Containers,” selects a Docker image or template, and launches a container.  
8. The UI shows real-time status badges (running, stopped) and a running bill estimate.  

**Admin Journey**  
1. Admin logs in via `/admin/sign-in` using existing credentials.  
2. Redirected to the Admin Dashboard (`/admin`).  
3. Sidebar offers links: Servers, Packages, Users, Transactions, Settings.  
4. Admin clicks “Packages,” creates new billing tiers with hourly and flat-rate pricing.  
5. Admin navigates to “Users” to view profiles, activate or deactivate accounts.  
6. Admin checks “Transactions” to see auto-billing logs and manual top-ups.  
7. System sends toast notifications on job failures or thresholds (via Sonner).  

## 4. Core Features

- **Authentication & RBAC**: Sign-up, sign-in, session handling with Better Auth. Role field in `Users` table (`'admin'` or `'user'`).
- **Database Schema**: 13 tables (Users, Servers, Containers, Packages, Transactions, Tickets, etc.) defined in Drizzle ORM.
- **Server Management**: Register/unregister Docker agents. AES-256 encrypt `api_token` at rest.
- **Container Management**: CRUD operations, start/stop/restart via agent API. Display status badges.
- **Package & Billing**: Define pricing plans, auto-billing job, manual top-ups, balance tracking.
- **Agent Service Layer**: Centralized module for HTTP calls to Docker agents with retries/backoff.
- **Background Jobs**: Bill run, health checks, metrics polling, container suspension.
- **UI Components**: Tables, forms, dialogs, badges from `shadcn/ui`, styled by Tailwind.
- **Data Fetching**: React Query or SWR for live updates and polling.
- **Encryption Utilities**: AES-256 functions for sensitive fields using an `ENCRYPTION_KEY` env var.
- **API Endpoints**: Namespaced under `/api/admin/*`, `/api/user/*`, `/api/public/*`.
- **Testing**: Unit tests (Vitest/Jest), integration tests, basic E2E tests (Playwright/Cypress).

## 5. Tech Stack & Tools

- Frontend:  
  - Next.js (App Router) with TypeScript  
  - React 18+  
  - Tailwind CSS  
  - shadcn/ui component library  
  - React Query (or SWR) for client data fetching
- Backend:  
  - Next.js API Routes (Node.js 18+)  
  - Better Auth for authentication  
  - Drizzle ORM + PostgreSQL  
  - BullMQ (Redis) or Inngest for job queue  
- Utilities & DevOps:  
  - Docker & Docker Compose for local development  
  - ESLint, Prettier, Husky pre-commit hooks  
  - Sonner for toast notifications  
  - Vault or ENV for `ENCRYPTION_KEY` management
- Testing & QA:  
  - Vitest or Jest (unit/integration)  
  - Playwright or Cypress (end-to-end)
- IDE & Plugins:  
  - VS Code with Tailwind Intellisense, Drizzle VS Code extension, ESLint, Prettier

## 6. Non-Functional Requirements

- **Performance**:  
  - Dashboard pages render in under 200 ms on TTFB.  
  - API endpoints respond under 100 ms for 100 concurrent requests.  
- **Security**:  
  - All credentials at rest encrypted with AES-256.  
  - TLS required for all HTTP traffic.  
  - OWASP Top 10 defenses (XSS, CSRF, SQL Injection).  
  - Strict input validation and sanitization on server-side.
- **Usability**:  
  - Accessible UI (WCAG 2.1 AA).  
  - Light/dark theme toggle.  
  - Clear error messages and toast feedback (Sonner).
- **Reliability**:  
  - Background jobs monitored, retry on failure.  
  - Health check alerts if server unreachable for 5 minutes.
- **Compliance**:  
  - GDPR-ready data encryption and data export capabilities.  
  - Audit logs for admin actions.

## 7. Constraints & Assumptions

- Requires Node.js 18+ and Docker for local development.  
- PostgreSQL and Redis instances must be available in staging/production.  
- `ENCRYPTION_KEY` environment variable provisioned and rotated via secret management.  
- Assumes remote Docker agents speak a known REST API protocol.  
- Users have modern browsers supporting ES modules and CSS variables.

## 8. Known Issues & Potential Pitfalls

- **Agent API Rate Limits**: If many containers/servers are polled simultaneously, agent APIs may throttle.  
  - *Mitigation*: Implement exponential backoff, bulk‐status endpoints, job batching.
- **Network Flakiness**: Remote agents may be unreachable intermittently.  
  - *Mitigation*: Circuit breaker pattern, offline status indication, retry queue.
- **Encryption Key Mismanagement**: Loss or rotation mishaps can lock data.  
  - *Mitigation*: Use a robust secrets manager and key-versioning strategy.
- **Data Consistency in Jobs**: Partial failures in billing job may double-charge or miss billing.  
  - *Mitigation*: Use database transactions, idempotent job design, and compensating actions.
- **Role Enforcement Gaps**: Missing middleware on new routes can leak admin functionality.  
  - *Mitigation*: Centralize RBAC logic in a single `middleware.ts` and write tests for protected routes.

---

This document serves as the definitive guide for AI-driven generation of subsequent technical artifacts (Tech Stack docs, Frontend/Backend specs, file structures, IDE rules, etc.) and ensures no ambiguity remains about features, scope, or implementation details.