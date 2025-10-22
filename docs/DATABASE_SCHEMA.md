# Database Schema Documentation

## Overview

This document describes the complete database schema for the Podnesia platform, built with Drizzle ORM and PostgreSQL.

## Table Structure

### 1. User Table (Extended Auth)

Extended from Better Auth base schema with additional fields:

**Fields:**
- `id` (text, PK) - From auth system
- `name` (text) - From auth system
- `email` (text, unique) - From auth system
- `image` (text) - Profile picture URL (Google OAuth)
- `phone` (text, nullable) - For WhatsApp notifications
- `role` (enum: 'admin', 'user', default: 'user') - User role
- `balance` (decimal(15,2), default: 0) - Account balance in IDR

**Relations:**
- Has many: containers, balance_transactions, tickets, user_coupons

### 2. Categories

Container categories for organizing templates.

**Fields:**
- `id` (text, PK) - CUID2
- `name` (text) - Category name
- `slug` (text, unique) - URL-friendly identifier
- `icon` (text, nullable) - Icon name/identifier

**Relations:**
- Has many: templates

### 3. Templates

Predefined container configurations.

**Fields:**
- `id` (text, PK) - CUID2
- `category_id` (text, FK → categories) - Category reference
- `name` (text) - Template name
- `slug` (text, unique) - URL-friendly identifier
- `logo` (text) - Logo image URL
- `description` (text) - Template description
- `docker_image` (text) - Docker image name
- `port` (integer, nullable) - Default container port
- `proxy_enable` (boolean, default: false) - Enable reverse proxy

**Relations:**
- Belongs to: category
- Has many: template_variables, packages, containers

### 4. Template Variables

Configurable environment variables for templates.

**Fields:**
- `id` (text, PK) - CUID2
- `template_id` (text, FK → templates) - Template reference
- `key` (text) - Variable name
- `value` (text, nullable) - Default value
- `editable` (boolean) - Whether user can modify
- `order` (integer, default: 0) - Display order

**Relations:**
- Belongs to: template

### 5. Packages

Resource and pricing packages for containers.

**Fields:**
- `id` (text, PK) - CUID2
- `template_id` (text, FK → templates) - Template reference
- `name` (text) - Package name (Starter, Pro, etc.)
- `cpu` (decimal(5,2)) - CPU cores
- `memory` (decimal(10,2)) - Memory in GB
- `disk` (decimal(10,2)) - Disk space in GB
- `cycle` (enum: 'hourly', 'daily', 'monthly') - Billing cycle
- `price` (decimal(10,2)) - Price per cycle in IDR
- `is_active` (boolean, default: true) - Package availability

**Relations:**
- Belongs to: template
- Has many: containers

### 6. Servers

Physical Docker agent servers.

**Fields:**
- `id` (text, PK) - CUID2
- `name` (text) - Server name
- `region` (text) - Geographic region
- `url` (text) - Agent API base URL
- `api_token` (text) - Encrypted API authentication token
- `ip_address` (text) - Server IP address
- `wildcard_domain` (text) - Wildcard domain for subdomains
- `state` (enum: 'enabled', 'disabled') - Server status
- `last_health_check` (timestamp) - Last successful health check
- `total_containers` (integer) - Total containers count
- `running_containers` (integer) - Running containers count
- `cpu_usage_percent` (decimal(5,2)) - Server CPU usage
- `memory_usage_gb` (decimal(10,2)) - Memory usage in GB
- `memory_total_gb` (decimal(10,2)) - Total memory in GB
- `disk_usage_gb` (decimal(10,2)) - Disk usage in GB
- `disk_total_gb` (decimal(10,2)) - Total disk space in GB

**Relations:**
- Has many: containers

### 7. Containers

User-created container instances.

**Fields:**
- `id` (text, PK) - CUID2
- `user_id` (text, FK → users) - Owner reference
- `template_id` (text, FK → templates) - Template reference
- `package_id` (text, FK → packages) - Package reference
- `server_id` (text, FK → servers) - Server reference
- `name` (text) - Container name (unique per user)
- `docker_container_id` (text, nullable) - Docker container ID from agent
- `state` (enum: 'pending', 'running', 'stopped', 'suspended', 'failed')
- `suspended_reason` (text, nullable) - Suspension reason
- `suspended_at` (timestamp, nullable) - Suspension timestamp
- `use_own_domain` (boolean, default: false) - Custom domain flag
- `domain` (text, nullable) - Container domain
- `cpu_usage` (decimal(5,2)) - Current CPU usage
- `memory_usage` (decimal(10,2)) - Current memory usage in GB
- `disk_usage` (decimal(10,2)) - Current disk usage in GB
- `last_stats_update` (timestamp) - Last stats refresh
- `last_billed_at` (timestamp) - Last billing timestamp
- `next_billing_at` (timestamp) - Next billing due date

**Relations:**
- Belongs to: user, template, package, server
- Has many: container_variables, balance_transactions

### 8. Container Variables

Environment variables for specific containers.

**Fields:**
- `id` (text, PK) - CUID2
- `container_id` (text, FK → containers) - Container reference
- `key` (text) - Variable name
- `value` (text) - Variable value (encrypted if sensitive)
- `is_sensitive` (boolean, default: false) - Encryption flag

**Relations:**
- Belongs to: container

### 9. Balance Transactions

User balance transaction history.

**Fields:**
- `id` (text, PK) - CUID2
- `user_id` (text, FK → users) - User reference
- `container_id` (text, FK → containers, nullable) - Container reference
- `type` (enum: 'topup', 'container_charge', 'refund') - Transaction type
- `amount` (decimal(15,2)) - Amount (positive for credit, negative for debit)
- `balance_before` (decimal(15,2)) - Balance before transaction
- `balance_after` (decimal(15,2)) - Balance after transaction
- `description` (text) - Transaction description

**Relations:**
- Belongs to: user, container (optional)

### 10. Coupons

Discount coupons system.

**Fields:**
- `id` (text, PK) - CUID2
- `code` (text, unique) - Coupon code
- `discount_type` (enum: 'percentage', 'fixed') - Discount calculation
- `discount_value` (decimal(10,2)) - Discount amount
- `max_uses` (integer, nullable) - Usage limit (null = unlimited)
- `used_count` (integer, default: 0) - Current usage count
- `valid_from` (timestamp) - Validity start
- `valid_until` (timestamp) - Validity end
- `is_active` (boolean, default: true) - Coupon status

**Relations:**
- Has many: user_coupons

### 11. User Coupons

Junction table for coupon usage tracking.

**Fields:**
- `id` (text, PK) - CUID2
- `user_id` (text, FK → users) - User reference
- `coupon_id` (text, FK → coupons) - Coupon reference
- `container_id` (text, FK → containers, nullable) - Applied container
- `used_at` (timestamp) - Usage timestamp

**Relations:**
- Belongs to: user, coupon, container

### 12. Tickets

Support ticket system.

**Fields:**
- `id` (text, PK) - CUID2
- `user_id` (text, FK → users) - Ticket owner
- `subject` (text) - Ticket subject
- `status` (enum: 'open', 'in_progress', 'closed', default: 'open')
- `priority` (enum: 'low', 'medium', 'high', default: 'medium')

**Relations:**
- Belongs to: user
- Has many: ticket_messages

### 13. Ticket Messages

Messages within support tickets.

**Fields:**
- `id` (text, PK) - CUID2
- `ticket_id` (text, FK → tickets) - Ticket reference
- `user_id` (text, FK → users) - Message author
- `message` (text) - Message content
- `is_admin` (boolean, default: false) - Admin message flag

**Relations:**
- Belongs to: ticket, user

## Enums

### User Role
- `admin` - Full system access
- `user` - Regular user access

### Server State
- `enabled` - Server accepts new containers
- `disabled` - Server denies new containers

### Container State
- `pending` - Being created
- `running` - Active and operational
- `stopped` - Stopped by user
- `suspended` - Suspended due to insufficient balance
- `failed` - Creation/start failed

### Transaction Type
- `topup` - Balance recharge
- `container_charge` - Container usage charge
- `refund` - Balance refund

### Coupon Discount Type
- `percentage` - Percentage discount
- `fixed` - Fixed amount discount

### Ticket Status
- `open` - New ticket
- `in_progress` - Being handled
- `closed` - Resolved

### Ticket Priority
- `low` - Low priority
- `medium` - Normal priority
- `high` - High priority

### Package Cycle
- `hourly` - Hourly billing
- `daily` - Daily billing
- `monthly` - Monthly billing

## Indexes

### Performance Indexes
- Foreign key indexes on all relationships
- Search indexes on names, slugs, codes
- Status/state indexes for filtering
- Time-based indexes for queries by date
- Composite indexes for common query patterns

### Unique Constraints
- User email uniqueness
- Template slug uniqueness
- Container name uniqueness per user
- Docker container ID uniqueness
- Template variable uniqueness per template
- Coupon code uniqueness
- User coupon usage uniqueness

## Security

### Encryption
- Server API tokens are encrypted using AES-256
- Sensitive container variables are encrypted
- Encryption key stored in environment variable

### Data Privacy
- Password hashing via Better Auth
- Optional user phone numbers for notifications
- Sensitive data masked in UI where appropriate

## Seed Data

### Default Categories
- Database (PostgreSQL, MySQL, Redis)
- Web Server (Nginx, Apache)
- Application (Node.js, Python, PHP)

### Default Templates
- PostgreSQL 15
- MySQL 8.0
- Redis 7
- Nginx
- Node.js 18
- Python 3.11
- PHP 8.2

### Default Packages
- Starter (0.5 CPU, 0.5GB RAM, 5GB disk)
- Basic (1 CPU, 1GB RAM, 10GB disk)
- Standard (2 CPU, 2GB RAM, 20GB disk)
- Pro (4 CPU, 4GB RAM, 40GB disk)
- Enterprise (8 CPU, 8GB RAM, 80GB disk)

All packages are available in hourly, daily, and monthly cycles with proportional pricing.

## Migration Commands

```bash
# Create database schema
npm run db:schema

# Seed initial data
npm run db:seed

# Generate migration files (when drizzle-kit works)
npm run db:generate

# Apply migrations
npm run db:migrate

# Reset database
npm run db:reset
```