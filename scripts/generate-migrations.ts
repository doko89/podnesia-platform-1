import 'dotenv/config';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { drizzle } from 'drizzle-orm/node-postgres';
import { sql } from 'drizzle-orm';
import { db } from '../db';

async function generateInitialSQL() {
  console.log('🔄 Generating initial database schema...');

  // Create all tables using SQL
  const tables = [
    // Categories table
    sql`
      CREATE TABLE IF NOT EXISTS categories (
        id TEXT PRIMARY KEY DEFAULT substr(encode(gen_random_bytes(16), 'hex'), 1, 24),
        name TEXT NOT NULL,
        slug TEXT UNIQUE NOT NULL,
        icon TEXT,
        created_at TIMESTAMP DEFAULT NOW() NOT NULL,
        updated_at TIMESTAMP DEFAULT NOW() NOT NULL
      );
    `,

    // Servers table
    sql`
      CREATE TABLE IF NOT EXISTS servers (
        id TEXT PRIMARY KEY DEFAULT substr(encode(gen_random_bytes(16), 'hex'), 1, 24),
        name TEXT NOT NULL,
        region TEXT NOT NULL,
        url TEXT NOT NULL,
        api_token TEXT NOT NULL,
        ip_address TEXT NOT NULL,
        wildcard_domain TEXT NOT NULL,
        state TEXT DEFAULT 'enabled' NOT NULL,
        last_health_check TIMESTAMP,
        total_containers INTEGER DEFAULT 0 NOT NULL,
        running_containers INTEGER DEFAULT 0 NOT NULL,
        cpu_usage_percent DECIMAL(5,2),
        memory_usage_gb DECIMAL(10,2),
        memory_total_gb DECIMAL(10,2),
        disk_usage_gb DECIMAL(10,2),
        disk_total_gb DECIMAL(10,2),
        created_at TIMESTAMP DEFAULT NOW() NOT NULL,
        updated_at TIMESTAMP DEFAULT NOW() NOT NULL
      );
    `,

    // Templates table
    sql`
      CREATE TABLE IF NOT EXISTS templates (
        id TEXT PRIMARY KEY DEFAULT substr(encode(gen_random_bytes(16), 'hex'), 1, 24),
        category_id TEXT NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
        name TEXT NOT NULL,
        slug TEXT UNIQUE NOT NULL,
        logo TEXT,
        description TEXT,
        docker_image TEXT NOT NULL,
        port INTEGER,
        proxy_enable BOOLEAN DEFAULT false NOT NULL,
        created_at TIMESTAMP DEFAULT NOW() NOT NULL,
        updated_at TIMESTAMP DEFAULT NOW() NOT NULL
      );
    `,

    // Template variables table
    sql`
      CREATE TABLE IF NOT EXISTS template_variables (
        id TEXT PRIMARY KEY DEFAULT substr(encode(gen_random_bytes(16), 'hex'), 1, 24),
        template_id TEXT NOT NULL REFERENCES templates(id) ON DELETE CASCADE,
        key TEXT NOT NULL,
        value TEXT,
        editable BOOLEAN NOT NULL,
        "order" INTEGER DEFAULT 0 NOT NULL,
        created_at TIMESTAMP DEFAULT NOW() NOT NULL,
        updated_at TIMESTAMP DEFAULT NOW() NOT NULL,
        UNIQUE(template_id, key)
      );
    `,

    // Packages table
    sql`
      CREATE TABLE IF NOT EXISTS packages (
        id TEXT PRIMARY KEY DEFAULT substr(encode(gen_random_bytes(16), 'hex'), 1, 24),
        template_id TEXT NOT NULL REFERENCES templates(id) ON DELETE CASCADE,
        name TEXT NOT NULL,
        cpu DECIMAL(5,2) NOT NULL,
        memory DECIMAL(10,2) NOT NULL,
        disk DECIMAL(10,2) NOT NULL,
        cycle TEXT NOT NULL,
        price DECIMAL(10,2) NOT NULL,
        is_active BOOLEAN DEFAULT true NOT NULL,
        created_at TIMESTAMP DEFAULT NOW() NOT NULL,
        updated_at TIMESTAMP DEFAULT NOW() NOT NULL
      );
    `,

    // Containers table
    sql`
      CREATE TABLE IF NOT EXISTS containers (
        id TEXT PRIMARY KEY DEFAULT substr(encode(gen_random_bytes(16), 'hex'), 1, 24),
        user_id TEXT NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
        template_id TEXT NOT NULL REFERENCES templates(id) ON DELETE CASCADE,
        package_id TEXT NOT NULL REFERENCES packages(id) ON DELETE CASCADE,
        server_id TEXT NOT NULL REFERENCES servers(id) ON DELETE CASCADE,
        name TEXT NOT NULL,
        docker_container_id TEXT,
        state TEXT DEFAULT 'pending' NOT NULL,
        suspended_reason TEXT,
        suspended_at TIMESTAMP,
        use_own_domain BOOLEAN DEFAULT false NOT NULL,
        domain TEXT,
        cpu_usage DECIMAL(5,2),
        memory_usage DECIMAL(10,2),
        disk_usage DECIMAL(10,2),
        last_stats_update TIMESTAMP,
        last_billed_at TIMESTAMP,
        next_billing_at TIMESTAMP,
        created_at TIMESTAMP DEFAULT NOW() NOT NULL,
        updated_at TIMESTAMP DEFAULT NOW() NOT NULL,
        UNIQUE(user_id, name),
        UNIQUE(docker_container_id)
      );
    `,

    // Container variables table
    sql`
      CREATE TABLE IF NOT EXISTS container_variables (
        id TEXT PRIMARY KEY DEFAULT substr(encode(gen_random_bytes(16), 'hex'), 1, 24),
        container_id TEXT NOT NULL REFERENCES containers(id) ON DELETE CASCADE,
        key TEXT NOT NULL,
        value TEXT NOT NULL,
        is_sensitive BOOLEAN DEFAULT false NOT NULL,
        created_at TIMESTAMP DEFAULT NOW() NOT NULL,
        updated_at TIMESTAMP DEFAULT NOW() NOT NULL,
        UNIQUE(container_id, key)
      );
    `,

    // Balance transactions table
    sql`
      CREATE TABLE IF NOT EXISTS balance_transactions (
        id TEXT PRIMARY KEY DEFAULT substr(encode(gen_random_bytes(16), 'hex'), 1, 24),
        user_id TEXT NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
        container_id TEXT REFERENCES containers(id) ON DELETE SET NULL,
        type TEXT NOT NULL,
        amount DECIMAL(15,2) NOT NULL,
        balance_before DECIMAL(15,2) NOT NULL,
        balance_after DECIMAL(15,2) NOT NULL,
        description TEXT,
        created_at TIMESTAMP DEFAULT NOW() NOT NULL
      );
    `,

    // Coupons table
    sql`
      CREATE TABLE IF NOT EXISTS coupons (
        id TEXT PRIMARY KEY DEFAULT substr(encode(gen_random_bytes(16), 'hex'), 1, 24),
        code TEXT UNIQUE NOT NULL,
        discount_type TEXT NOT NULL,
        discount_value DECIMAL(10,2) NOT NULL,
        max_uses INTEGER,
        used_count INTEGER DEFAULT 0 NOT NULL,
        valid_from TIMESTAMP NOT NULL,
        valid_until TIMESTAMP NOT NULL,
        is_active BOOLEAN DEFAULT true NOT NULL,
        created_at TIMESTAMP DEFAULT NOW() NOT NULL,
        updated_at TIMESTAMP DEFAULT NOW() NOT NULL
      );
    `,

    // User coupons table
    sql`
      CREATE TABLE IF NOT EXISTS user_coupons (
        id TEXT PRIMARY KEY DEFAULT substr(encode(gen_random_bytes(16), 'hex'), 1, 24),
        user_id TEXT NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
        coupon_id TEXT NOT NULL REFERENCES coupons(id) ON DELETE CASCADE,
        container_id TEXT REFERENCES containers(id) ON DELETE SET NULL,
        used_at TIMESTAMP DEFAULT NOW() NOT NULL,
        UNIQUE(user_id, coupon_id, container_id)
      );
    `,

    // Tickets table
    sql`
      CREATE TABLE IF NOT EXISTS tickets (
        id TEXT PRIMARY KEY DEFAULT substr(encode(gen_random_bytes(16), 'hex'), 1, 24),
        user_id TEXT NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
        subject TEXT NOT NULL,
        status TEXT DEFAULT 'open' NOT NULL,
        priority TEXT DEFAULT 'medium' NOT NULL,
        created_at TIMESTAMP DEFAULT NOW() NOT NULL,
        updated_at TIMESTAMP DEFAULT NOW() NOT NULL
      );
    `,

    // Ticket messages table
    sql`
      CREATE TABLE IF NOT EXISTS ticket_messages (
        id TEXT PRIMARY KEY DEFAULT substr(encode(gen_random_bytes(16), 'hex'), 1, 24),
        ticket_id TEXT NOT NULL REFERENCES tickets(id) ON DELETE CASCADE,
        user_id TEXT NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
        message TEXT NOT NULL,
        is_admin BOOLEAN DEFAULT false NOT NULL,
        created_at TIMESTAMP DEFAULT NOW() NOT NULL
      );
    `,

    // Create indexes
    sql`CREATE INDEX IF NOT EXISTS servers_url_idx ON servers(url);`,
    sql`CREATE INDEX IF NOT EXISTS servers_region_idx ON servers(region);`,
    sql`CREATE INDEX IF NOT EXISTS categories_name_idx ON categories(name);`,
    sql`CREATE INDEX IF NOT EXISTS templates_category_id_idx ON templates(category_id);`,
    sql`CREATE INDEX IF NOT EXISTS templates_name_idx ON templates(name);`,
    sql`CREATE INDEX IF NOT EXISTS packages_template_id_idx ON packages(template_id);`,
    sql`CREATE INDEX IF NOT EXISTS packages_cycle_idx ON packages(cycle);`,
    sql`CREATE INDEX IF NOT EXISTS containers_user_id_idx ON containers(user_id);`,
    sql`CREATE INDEX IF NOT EXISTS containers_template_id_idx ON containers(template_id);`,
    sql`CREATE INDEX IF NOT EXISTS containers_server_id_idx ON containers(server_id);`,
    sql`CREATE INDEX IF NOT EXISTS containers_state_idx ON containers(state);`,
    sql`CREATE INDEX IF NOT EXISTS balance_transactions_user_id_idx ON balance_transactions(user_id);`,
    sql`CREATE INDEX IF NOT EXISTS balance_transactions_container_id_idx ON balance_transactions(container_id);`,
    sql`CREATE INDEX IF NOT EXISTS balance_transactions_type_idx ON balance_transactions(type);`,
    sql`CREATE INDEX IF NOT EXISTS balance_transactions_created_at_idx ON balance_transactions(created_at);`,
    sql`CREATE INDEX IF NOT EXISTS coupons_code_idx ON coupons(code);`,
    sql`CREATE INDEX IF NOT EXISTS coupons_active_idx ON coupons(is_active);`,
    sql`CREATE INDEX IF NOT EXISTS user_coupons_user_id_idx ON user_coupons(user_id);`,
    sql`CREATE INDEX IF NOT EXISTS user_coupons_coupon_id_idx ON user_coupons(coupon_id);`,
    sql`CREATE INDEX IF NOT EXISTS tickets_user_id_idx ON tickets(user_id);`,
    sql`CREATE INDEX IF NOT EXISTS tickets_status_idx ON tickets(status);`,
    sql`CREATE INDEX IF NOT EXISTS tickets_priority_idx ON tickets(priority);`,
    sql`CREATE INDEX IF NOT EXISTS tickets_created_at_idx ON tickets(created_at);`,
    sql`CREATE INDEX IF NOT EXISTS ticket_messages_ticket_id_idx ON ticket_messages(ticket_id);`,
    sql`CREATE INDEX IF NOT EXISTS ticket_messages_user_id_idx ON ticket_messages(user_id);`,
    sql`CREATE INDEX IF NOT EXISTS ticket_messages_created_at_idx ON ticket_messages(created_at);`,
  ];

  try {
    for (const table of tables) {
      await db.execute(table);
    }

    console.log('✅ Database schema created successfully!');
  } catch (error) {
    console.error('❌ Error creating database schema:', error);
    throw error;
  }
}

// Run if executed directly
if (require.main === module) {
  generateInitialSQL().catch(console.error);
}

export { generateInitialSQL };