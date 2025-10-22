# Security Guidelines for **Podnesia Platform** (podnesia-platform-1)

These guidelines embed security by design into the new Podnesia platform, leveraging the existing `podnesia-platform-1` starter template. They align with industry best practices and the core security principles outlined in the organization’s security policy.

---

## 1. Introduction

This document provides actionable security controls and recommendations tailored to the Podnesia codebase. It covers authentication, data protection, API security, and infrastructure hardening, ensuring a defense-in-depth approach from development through deployment.

---

## 2. Security by Design & Governance

•  **Threat Modeling**: At each feature sprint (e.g., Servers, Containers, Billing), perform a quick threat modeling exercise (e.g., STRIDE) to identify potential risks.  
•  **Security Ownership**: Assign a security champion on the dev team to review pull requests for adherence to these guidelines.  
•  **Secure Development Lifecycle (SDL)**: Integrate static analysis (e.g., ESLint security plugins, TypeScript strict mode) and dynamic scanning into CI.

---

## 3. Authentication & Access Control

•  **Better Auth Configuration**:  
   - Enforce **strong password policies** (min. length 12, complexity rules).  
   - Use **bcrypt** or **Argon2** with unique salts for password hashing.  
   - Implement **account lockout** after repeated failed logins (e.g., 5 attempts).  
•  **Session Management**:  
   - Generate unpredictable session tokens; store in HTTP-only, Secure, SameSite=strict cookies.  
   - Enforce idle (e.g., 15 min) and absolute (e.g., 8 hr) session timeouts.  
   - Provide a clear logout endpoint that invalidates sessions server-side.  
•  **JWT Security** (if used for APIs):  
   - Sign tokens with a strong HMAC or RSA algorithm (avoid `none`).  
   - Validate `exp`, `iss`, `aud`, and revoke on password change.  
•  **Role-Based Access Control (RBAC)**:  
   - Extend the `Users` Drizzle schema with a `role` enum (`admin`, `user`).  
   - Implement Next.js `middleware.ts` to guard `/app/admin/*` vs. `/app/dashboard/*`.  
   - Validate roles on **every** API route under `/api/admin` and `/api/user`.

---

## 4. Input Handling & Processing

•  **Server-Side Validation**:  
   - Validate all Next.js API inputs using a schema validation library (e.g., Zod, Joi).  
   - Reject unexpected fields and enforce strict typing.  
•  **Prevent Injection**:  
   - Use Drizzle ORM’s parameterized queries exclusively—never string-interpolate SQL.  
   - Sanitize user-supplied strings before passing them to any shell or OS command.  
•  **XSS Mitigation**:  
   - Encode all dynamic content in React (default).  
   - For any `dangerouslySetInnerHTML`, sanitize with a library like DOMPurify.  
   - Configure a strict Content Security Policy (CSP) via `next.config.js` and response headers.  
•  **Safe Redirects**:  
   - Maintain an allow-list of internal routes; reject or sanitize any `redirect` query parameter.

---

## 5. Data Protection & Privacy

•  **Encryption at Rest**:  
   - Store `servers.api_token` and `container_variables.value` encrypted with AES-256-GCM.  
   - Manage encryption keys via environment variables or a secrets manager (e.g., AWS Secrets Manager).  
•  **TLS Everywhere**:  
   - Enforce HTTPS for all web traffic via HSTS (`Strict-Transport-Security`).  
   - Configure Next.js to redirect HTTP to HTTPS in production.  
•  **Database Security**:  
   - Use a dedicated PostgreSQL user with minimal privileges (least privilege).  
   - Enable SSL/TLS connections to the database.  
   - Regularly rotate database credentials and update `.env` via secure channels.  
•  **PII Protection**:  
   - Mask or hash email addresses in logs and non-admin API responses.  
   - Purge stale user data in compliance with GDPR/CCPA retention policies.

---

## 6. API & Service Security

•  **HTTPS & Cipher Suites**:  
   - Use TLS 1.2+ with strong ciphers only.  
   - Disable weak protocols (SSLv3, TLS 1.0/1.1).  
•  **Rate Limiting & Throttling**:  
   - Integrate a middleware (e.g., `express-rate-limit` or Next.js Edge middleware) to cap requests per IP for login and critical endpoints.  
•  **CORS**:  
   - Restrict `origins` to the official Podnesia front-end domains.  
   - Avoid `Access-Control-Allow-Origin: *`.  
•  **Versioned APIs**:  
   - Prefix endpoints with `/api/v1/...`, enabling safe evolution.  
•  **Minimal Data Exposure**:  
   - Return only required fields in JSON responses; use serializers to omit sensitive fields (e.g., `api_token`, `password_hash`).

---

## 7. Web Application Security Hygiene

•  **Anti-CSRF**:  
   - Use synchronizer tokens for all state-changing Next.js API routes.  
   - Set SameSite=strict on cookies.  
•  **Security Headers**:  
   - `Content-Security-Policy`: Lock down script sources (`'self'`, vetted CDNs) and styles.  
   - `X-Content-Type-Options: nosniff`; `X-Frame-Options: DENY`; `Referrer-Policy: no-referrer`.  
•  **Secure Cookies**:  
   - Mark cookies `HttpOnly`, `Secure`, `SameSite=Strict`.  
•  **Subresource Integrity (SRI)**:  
   - Add integrity hashes for any CDN-hosted scripts or styles.

---

## 8. Infrastructure & Configuration Management

•  **Container Hardening**:  
   - Build minimal Docker images (e.g., using `node:alpine`).  
   - Drop unnecessary Linux capabilities (`--cap-drop ALL`).  
•  **Environment Configuration**:  
   - Keep secrets out of source; load via `.env` and `.env.production` with restricted ACLs.  
   - Disable Next.js dev/debug flags in production.  
•  **Network Security**:  
   - Expose only ports 80/443 (HTTPS).  
   - Use VPC or private subnets for internal services (e.g., Redis, database).  
•  **Patch Management**:  
   - Automate base image and dependency updates; rebuild Docker images monthly.  
   - Monitor CVEs in Node.js, Next.js, Drizzle ORM, and other dependencies.

---

## 9. Dependency Management

•  **Approved Libraries**:  
   - Vet new dependencies for active maintenance and no high-severity CVEs.  
•  **Lockfiles & SBOM**:  
   - Commit `package-lock.json` to enforce deterministic installs.  
   - Generate an SBOM (Software Bill of Materials) and scan with Snyk or OSS-Fuzz.  
•  **Minimize Attack Surface**:  
   - Remove unused packages and features (e.g., any example code left in starter).  
•  **Automated Scanning**:  
   - Integrate GitHub Dependabot or npm audit into CI.

---

## 10. DevOps & CI/CD Security

•  **Secure Pipelines**:  
   - Run CI jobs with least-privilege service accounts.  
   - Store CI secrets in encrypted vaults (e.g., GitHub Actions Secrets).  
•  **Pre-Commit Hooks**:  
   - Enforce ESLint, Prettier, and security lint rules (e.g., `eslint-plugin-security`).  
•  **Deployment Validation**:  
   - Include automated security and integration tests as a gate before production deploy.  
•  **Runtime Monitoring**:  
   - Integrate a WAF, application logs, and alerting for anomalous behavior (failed logins, high error rates).

---

## 11. Conclusion & Continuous Improvement

Security is an ongoing process. Regularly review these guidelines, update dependencies, and adapt controls as the platform evolves. Conduct periodic penetration tests and code audits to ensure that Podnesia remains robust, resilient, and trustworthy by design.

**Next Steps:**
1. Incorporate this document into the project’s `README.md` or a dedicated `SECURITY.md`.  
2. Schedule a security kickoff meeting with the team to assign responsibilities.  
3. Prioritize the implementation of missing controls (e.g., CSRF tokens, RBAC middleware, encryption utilities).  
4. Automate security checks in the CI/CD pipeline.

---

*End of Security Guidelines*