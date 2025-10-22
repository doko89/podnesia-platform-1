import {
  pgTable,
  text,
  decimal,
  integer,
  boolean,
  timestamp,
  pgEnum,
  unique,
  index,
  primaryKey,
} from 'drizzle-orm/pg-core';
import { createId } from '@paralleldrive/cuid2';
import { Relations } from 'drizzle-orm';
import { user as authUser } from './auth';

// Enums
export const userRoleEnum = pgEnum('user_role', ['admin', 'user']);
export const serverStateEnum = pgEnum('server_state', ['enabled', 'disabled']);
export const containerStateEnum = pgEnum('container_state', [
  'pending',
  'running',
  'stopped',
  'suspended',
  'failed'
]);
export const transactionTypeEnum = pgEnum('transaction_type', [
  'topup',
  'container_charge',
  'refund'
]);
export const couponDiscountTypeEnum = pgEnum('coupon_discount_type', [
  'percentage',
  'fixed'
]);
export const ticketStatusEnum = pgEnum('ticket_status', ['open', 'in_progress', 'closed']);
export const ticketPriorityEnum = pgEnum('ticket_priority', ['low', 'medium', 'high']);
export const packageCycleEnum = pgEnum('package_cycle', ['hourly', 'daily', 'monthly']);

// Extend the existing user table with additional fields
export const extendedUser = {
  phone: text('phone'),
  role: userRoleEnum('role').default('user').notNull(),
  balance: decimal('balance', { precision: 15, scale: 2 }).default('0').notNull(),
};

// 1. Servers Table
export const servers = pgTable('servers', {
  id: text('id').$defaultFn(() => createId()).primaryKey(),
  name: text('name').notNull(),
  region: text('region').notNull(),
  url: text('url').notNull(),
  apiToken: text('api_token').notNull(), // Will be encrypted
  ipAddress: text('ip_address').notNull(),
  wildcardDomain: text('wildcard_domain').notNull(),
  state: serverStateEnum('state').default('enabled').notNull(),
  lastHealthCheck: timestamp('last_health_check'),
  totalContainers: integer('total_containers').default(0).notNull(),
  runningContainers: integer('running_containers').default(0).notNull(),
  cpuUsagePercent: decimal('cpu_usage_percent', { precision: 5, scale: 2 }),
  memoryUsageGb: decimal('memory_usage_gb', { precision: 10, scale: 2 }),
  memoryTotalGb: decimal('memory_total_gb', { precision: 10, scale: 2 }),
  diskUsageGb: decimal('disk_usage_gb', { precision: 10, scale: 2 }),
  diskTotalGb: decimal('disk_total_gb', { precision: 10, scale: 2 }),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
}, (table) => ({
  urlIndex: index('servers_url_idx').on(table.url),
  regionIndex: index('servers_region_idx').on(table.region),
}));

// 2. Categories Table
export const categories = pgTable('categories', {
  id: text('id').$defaultFn(() => createId()).primaryKey(),
  name: text('name').notNull(),
  slug: text('slug').unique().notNull(),
  icon: text('icon'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
}, (table) => ({
  nameIndex: index('categories_name_idx').on(table.name),
}));

// 3. Templates Table
export const templates = pgTable('templates', {
  id: text('id').$defaultFn(() => createId()).primaryKey(),
  categoryId: text('category_id').notNull().references(() => categories.id, { onDelete: 'cascade' }),
  name: text('name').notNull(),
  slug: text('slug').unique().notNull(),
  logo: text('logo'),
  description: text('description'),
  dockerImage: text('docker_image').notNull(),
  port: integer('port'),
  proxyEnable: boolean('proxy_enable').default(false).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
}, (table) => ({
  categoryIdIndex: index('templates_category_id_idx').on(table.categoryId),
  nameIndex: index('templates_name_idx').on(table.name),
}));

// 4. Template Variables Table
export const templateVariables = pgTable('template_variables', {
  id: text('id').$defaultFn(() => createId()).primaryKey(),
  templateId: text('template_id').notNull().references(() => templates.id, { onDelete: 'cascade' }),
  key: text('key').notNull(),
  value: text('value'),
  editable: boolean('editable').notNull(),
  order: integer('order').default(0).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
}, (table) => ({
  templateIdKeyUnique: unique('template_variables_template_key_unique').on(table.templateId, table.key),
}));

// 5. Packages Table
export const packages = pgTable('packages', {
  id: text('id').$defaultFn(() => createId()).primaryKey(),
  templateId: text('template_id').notNull().references(() => templates.id, { onDelete: 'cascade' }),
  name: text('name').notNull(),
  cpu: decimal('cpu', { precision: 5, scale: 2 }).notNull(),
  memory: decimal('memory', { precision: 10, scale: 2 }).notNull(), // in GB
  disk: decimal('disk', { precision: 10, scale: 2 }).notNull(), // in GB
  cycle: packageCycleEnum('cycle').notNull(),
  price: decimal('price', { precision: 10, scale: 2 }).notNull(),
  isActive: boolean('is_active').default(true).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
}, (table) => ({
  templateIdIndex: index('packages_template_id_idx').on(table.templateId),
  cycleIndex: index('packages_cycle_idx').on(table.cycle),
}));

// 6. Containers Table
export const containers = pgTable('containers', {
  id: text('id').$defaultFn(() => createId()).primaryKey(),
  userId: text('user_id').notNull().references(() => authUser.id, { onDelete: 'cascade' }),
  templateId: text('template_id').notNull().references(() => templates.id, { onDelete: 'cascade' }),
  packageId: text('package_id').notNull().references(() => packages.id, { onDelete: 'cascade' }),
  serverId: text('server_id').notNull().references(() => servers.id, { onDelete: 'cascade' }),
  name: text('name').notNull(),
  dockerContainerId: text('docker_container_id'),
  state: containerStateEnum('state').default('pending').notNull(),
  suspendedReason: text('suspended_reason'),
  suspendedAt: timestamp('suspended_at'),
  useOwnDomain: boolean('use_own_domain').default(false).notNull(),
  domain: text('domain'),
  cpuUsage: decimal('cpu_usage', { precision: 5, scale: 2 }),
  memoryUsage: decimal('memory_usage', { precision: 10, scale: 2 }),
  diskUsage: decimal('disk_usage', { precision: 10, scale: 2 }),
  lastStatsUpdate: timestamp('last_stats_update'),
  lastBilledAt: timestamp('last_billed_at'),
  nextBillingAt: timestamp('next_billing_at'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
}, (table) => ({
  userIdIndex: index('containers_user_id_idx').on(table.userId),
  templateIdIndex: index('containers_template_id_idx').on(table.templateId),
  serverIdIndex: index('containers_server_id_idx').on(table.serverId),
  stateIndex: index('containers_state_idx').on(table.state),
  userNameUnique: unique('containers_user_name_unique').on(table.userId, table.name),
  dockerContainerIdUnique: unique('containers_docker_id_unique').on(table.dockerContainerId),
}));

// 7. Container Variables Table
export const containerVariables = pgTable('container_variables', {
  id: text('id').$defaultFn(() => createId()).primaryKey(),
  containerId: text('container_id').notNull().references(() => containers.id, { onDelete: 'cascade' }),
  key: text('key').notNull(),
  value: text('value').notNull(), // Will be encrypted if is_sensitive = true
  isSensitive: boolean('is_sensitive').default(false).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
}, (table) => ({
  containerIdKeyUnique: unique('container_variables_container_key_unique').on(table.containerId, table.key),
}));

// 8. Balance Transactions Table
export const balanceTransactions = pgTable('balance_transactions', {
  id: text('id').$defaultFn(() => createId()).primaryKey(),
  userId: text('user_id').notNull().references(() => authUser.id, { onDelete: 'cascade' }),
  containerId: text('container_id').references(() => containers.id, { onDelete: 'set null' }),
  type: transactionTypeEnum('type').notNull(),
  amount: decimal('amount', { precision: 15, scale: 2 }).notNull(),
  balanceBefore: decimal('balance_before', { precision: 15, scale: 2 }).notNull(),
  balanceAfter: decimal('balance_after', { precision: 15, scale: 2 }).notNull(),
  description: text('description'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
}, (table) => ({
  userIdIndex: index('balance_transactions_user_id_idx').on(table.userId),
  containerIdIndex: index('balance_transactions_container_id_idx').on(table.containerId),
  typeIndex: index('balance_transactions_type_idx').on(table.type),
  createdAtIndex: index('balance_transactions_created_at_idx').on(table.createdAt),
}));

// 9. Coupons Table
export const coupons = pgTable('coupons', {
  id: text('id').$defaultFn(() => createId()).primaryKey(),
  code: text('code').unique().notNull(),
  discountType: couponDiscountTypeEnum('discount_type').notNull(),
  discountValue: decimal('discount_value', { precision: 10, scale: 2 }).notNull(),
  maxUses: integer('max_uses'),
  usedCount: integer('used_count').default(0).notNull(),
  validFrom: timestamp('valid_from').notNull(),
  validUntil: timestamp('valid_until').notNull(),
  isActive: boolean('is_active').default(true).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
}, (table) => ({
  codeIndex: index('coupons_code_idx').on(table.code),
  activeIndex: index('coupons_active_idx').on(table.isActive),
}));

// 10. User Coupons Table (Junction Table)
export const userCoupons = pgTable('user_coupons', {
  id: text('id').$defaultFn(() => createId()).primaryKey(),
  userId: text('user_id').notNull().references(() => authUser.id, { onDelete: 'cascade' }),
  couponId: text('coupon_id').notNull().references(() => coupons.id, { onDelete: 'cascade' }),
  containerId: text('container_id').references(() => containers.id, { onDelete: 'set null' }),
  usedAt: timestamp('used_at').defaultNow().notNull(),
}, (table) => ({
  userIdCouponIdContainerIdUnique: unique('user_coupons_user_coupon_container_unique').on(
    table.userId,
    table.couponId,
    table.containerId
  ),
  userIdIndex: index('user_coupons_user_id_idx').on(table.userId),
  couponIdIndex: index('user_coupons_coupon_id_idx').on(table.couponId),
}));

// 11. Tickets Table
export const tickets = pgTable('tickets', {
  id: text('id').$defaultFn(() => createId()).primaryKey(),
  userId: text('user_id').notNull().references(() => authUser.id, { onDelete: 'cascade' }),
  subject: text('subject').notNull(),
  status: ticketStatusEnum('status').default('open').notNull(),
  priority: ticketPriorityEnum('priority').default('medium').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
}, (table) => ({
  userIdIndex: index('tickets_user_id_idx').on(table.userId),
  statusIndex: index('tickets_status_idx').on(table.status),
  priorityIndex: index('tickets_priority_idx').on(table.priority),
  createdAtIndex: index('tickets_created_at_idx').on(table.createdAt),
}));

// 12. Ticket Messages Table
export const ticketMessages = pgTable('ticket_messages', {
  id: text('id').$defaultFn(() => createId()).primaryKey(),
  ticketId: text('ticket_id').notNull().references(() => tickets.id, { onDelete: 'cascade' }),
  userId: text('user_id').notNull().references(() => authUser.id, { onDelete: 'cascade' }),
  message: text('message').notNull(),
  isAdmin: boolean('is_admin').default(false).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
}, (table) => ({
  ticketIdIndex: index('ticket_messages_ticket_id_idx').on(table.ticketId),
  userIdIndex: index('ticket_messages_user_id_idx').on(table.userId),
  createdAtIndex: index('ticket_messages_created_at_idx').on(table.createdAt),
}));

// Type definitions for TypeScript
export type Server = typeof servers.$inferSelect;
export type NewServer = typeof servers.$inferInsert;
export type Category = typeof categories.$inferSelect;
export type NewCategory = typeof categories.$inferInsert;
export type Template = typeof templates.$inferSelect;
export type NewTemplate = typeof templates.$inferInsert;
export type TemplateVariable = typeof templateVariables.$inferSelect;
export type NewTemplateVariable = typeof templateVariables.$inferInsert;
export type Package = typeof packages.$inferSelect;
export type NewPackage = typeof packages.$inferInsert;
export type Container = typeof containers.$inferSelect;
export type NewContainer = typeof containers.$inferInsert;
export type ContainerVariable = typeof containerVariables.$inferSelect;
export type NewContainerVariable = typeof containerVariables.$inferInsert;
export type BalanceTransaction = typeof balanceTransactions.$inferSelect;
export type NewBalanceTransaction = typeof balanceTransactions.$inferInsert;
export type Coupon = typeof coupons.$inferSelect;
export type NewCoupon = typeof coupons.$inferInsert;
export type UserCoupon = typeof userCoupons.$inferSelect;
export type NewUserCoupon = typeof userCoupons.$inferInsert;
export type Ticket = typeof tickets.$inferSelect;
export type NewTicket = typeof tickets.$inferInsert;
export type TicketMessage = typeof ticketMessages.$inferSelect;
export type NewTicketMessage = typeof ticketMessages.$inferInsert;

// Relations
export const relations = {
  authUser: {
    // Add extended fields relation
  },
  categories: {
    templates: {
      relationName: 'category_templates',
    },
  },
  templates: {
    category: {
      relationName: 'category_templates',
    },
    variables: {
      relationName: 'template_variables',
    },
    packages: {
      relationName: 'template_packages',
    },
    containers: {
      relationName: 'template_containers',
    },
  },
  templateVariables: {
    template: {
      relationName: 'template_variables',
    },
  },
  packages: {
    template: {
      relationName: 'template_packages',
    },
    containers: {
      relationName: 'package_containers',
    },
  },
  servers: {
    containers: {
      relationName: 'server_containers',
    },
  },
  containers: {
    user: {
      relationName: 'user_containers',
    },
    template: {
      relationName: 'template_containers',
    },
    package: {
      relationName: 'package_containers',
    },
    server: {
      relationName: 'server_containers',
    },
    variables: {
      relationName: 'container_variables',
    },
    balanceTransactions: {
      relationName: 'container_transactions',
    },
  },
  containerVariables: {
    container: {
      relationName: 'container_variables',
    },
  },
  balanceTransactions: {
    user: {
      relationName: 'user_transactions',
    },
    container: {
      relationName: 'container_transactions',
    },
  },
  coupons: {
    userCoupons: {
      relationName: 'coupon_users',
    },
  },
  userCoupons: {
    user: {
      relationName: 'user_coupons',
    },
    coupon: {
      relationName: 'coupon_users',
    },
    container: {
      relationName: 'container_coupon',
    },
  },
  tickets: {
    user: {
      relationName: 'user_tickets',
    },
    messages: {
      relationName: 'ticket_messages',
    },
  },
  ticketMessages: {
    ticket: {
      relationName: 'ticket_messages',
    },
    user: {
      relationName: 'ticket_user_messages',
    },
  },
};