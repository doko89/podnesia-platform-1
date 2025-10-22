# Tech Stack Document for Podnesia Platform

This document explains the technologies chosen for the Podnesia platform in clear, everyday language. It outlines why each tool or library was selected and how it contributes to a secure, scalable, and user-friendly container orchestration system.

## 1. Frontend Technologies

Our frontend is responsible for everything the user sees and interacts with in their browser. Here’s what we’re using and why:

- **Next.js (App Router)**
  - Provides a solid foundation for building pages and API endpoints in one project.
  - Enables fast page loads, server-side rendering, and smooth client-side transitions.
- **React & TypeScript**
  - React lets us build reusable components (buttons, tables, forms) so the interface stays consistent.
  - TypeScript adds type safety, catching many errors before the code runs—vital for a complex dashboard.
- **Tailwind CSS**
  - A utility-first styling tool that speeds up design by using reusable CSS classes.
  - Ensures a consistent look and feel without writing custom CSS from scratch.
- **shadcn/ui Component Library**
  - A set of pre-built UI building blocks (cards, modals, badges) styled with Tailwind.
  - Helps us quickly assemble complex interfaces like data tables and status indicators.
- **Theme Management (Light/Dark Mode)**
  - Gives users the option to switch between light and dark color schemes for better accessibility and comfort.

These technologies work together to create a responsive, fast, and visually cohesive user experience for both administrators and regular users.

## 2. Backend Technologies

On the server side, we need to handle data storage, business logic, and communication with remote Docker agents. We chose:

- **Next.js API Routes**
  - A straightforward way to define server-side endpoints alongside your frontend code.
  - Supports grouping routes by function (e.g., `/api/admin`, `/api/user`).
- **better-auth**
  - A flexible authentication library that ties directly into our database.
  - Out of the box, it handles sign-up, sign-in, session management, and can be extended for Google OAuth.
- **Drizzle ORM**
  - A modern, TypeScript-first library for interacting with SQL databases.
  - Ensures our database queries are type-safe and easy to maintain as our schema grows.
- **PostgreSQL**
  - A reliable, open-source relational database that excels at complex queries and transactional workloads.
  - Stores all platform data: users, roles, servers, containers, packages, billing records, and more.

Together, these tools form a robust backend that manages user security, persists data safely, and exposes a clear API for the frontend.

## 3. Infrastructure and Deployment

To ensure a smooth development process and reliable production deployments, we use:

- **Docker & Docker Compose**
  - Encapsulate the app, database, and any auxiliary services in containers to guarantee consistency across machines.
  - Simplify local setup—developers can spin up the entire stack with a single command.
- **Git & GitHub**
  - Version control system for tracking changes, collaborating on code, and managing pull requests.
- **CI/CD Pipeline (e.g., GitHub Actions)**
  - Automatically runs linting, tests, and builds on every commit and pull request.
  - Prevents breaking changes from reaching production and speeds up feedback loops.
- **Hosting Platform (Vercel, AWS, or similar)**
  - Deploys the Next.js application globally, offering built-in CDN, SSL certificates, and automatic scaling.
  - Environment variables (API keys, database credentials, encryption keys) are securely managed.

This setup ensures our application is reproducible, easy to maintain, and can grow seamlessly as user demand increases.

## 4. Third-Party Integrations

We enhance our platform by integrating reliable external services and libraries:

- **better-auth** (Authentication)
  - Manages user sessions and password hashing.
  - Can be extended to support social logins like Google OAuth.
- **Redis & BullMQ (or Inngest)** (Background Jobs)
  - Queues and processes time-consuming tasks (auto-billing, health checks, stats updates) outside of immediate API calls.
- **sonner** (Toast Notifications)
  - Provides non-blocking alerts in the UI for success, warning, or error messages.
- **React Query or SWR** (Data Fetching)
  - Simplifies client-side data fetching with built-in caching, polling, and revalidation for up-to-date container stats.
- **AES-256 Encryption Utility**
  - Encrypts sensitive data (API tokens, environment variables) before saving to the database, using a secret key from environment variables.

These integrations help us avoid reinventing the wheel and focus on core container orchestration features.

## 5. Security and Performance Considerations

Security and speed are crucial for a multi-tenant orchestration platform. Here’s how we handle them:

- **Authentication & Authorization**
  - Secure sessions with `better-auth` and middleware that enforces role-based access control (RBAC).
  - Admin and user areas are locked down based on roles stored in the database.
- **Data Protection**
  - AES-256 encryption for sensitive fields at rest.
  - HTTPS for all network traffic (managed by hosting provider).
- **Input Validation & Sanitization**
  - Server-side checks on all incoming data to prevent SQL injection and XSS attacks.
- **Performance Optimizations**
  - Next.js automatically splits code and only loads what’s needed per page.
  - Tailwind’s JIT compiler generates minimal CSS for faster page loads.
  - React Query/SWR reduces redundant network requests and keeps UI data fresh.
  - Database indexes on frequently queried fields (e.g., user ID, container state) speed up lookups.
- **Monitoring & Error Tracking** (Recommended)
  - Tools like Sentry can capture exceptions in real time for proactive debugging.

These measures ensure our platform remains secure, reliable, and responsive as it scales.

## 6. Conclusion and Overall Tech Stack Summary

Our technology choices for Podnesia strike a balance between modern developer experience, robust security, and a smooth user interface. By building on Next.js, React, TypeScript, and Tailwind CSS, we deliver a fast and consistent frontend. The combination of Next.js API routes, better-auth, Drizzle ORM, and PostgreSQL provides a solid, type-safe backend. Docker-based development and a CI/CD pipeline ensure that our deployments are predictable and scalable.

Unique aspects that set Podnesia apart:

- A component-driven UI using **shadcn/ui** for rapid dashboard development.
- Built-in **role-based access control** with a database-first authentication model.
- A clear separation of concerns: frontend, API routes, background jobs, and utilities all live alongside each other in a well-organized codebase.
- Ready-to-extend integrations for background processing, encryption, and third-party logins.

This tech stack positions Podnesia for rapid development, easy maintenance, and future growth as a full-fledged container orchestration platform.