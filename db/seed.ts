import { db } from './index';
import { categories, templates, templateVariables, packages } from './schema';
import { createId } from '@paralleldrive/cuid2';

async function seed() {
  console.log('🌱 Seeding database...');

  // 1. Categories
  console.log('Creating categories...');
  const databaseCategory = await db.insert(categories).values({
    name: 'Database',
    slug: 'database',
    icon: 'database',
  }).returning().then(rows => rows[0]);

  const webServerCategory = await db.insert(categories).values({
    name: 'Web Server',
    slug: 'web-server',
    icon: 'globe',
  }).returning().then(rows => rows[0]);

  const applicationCategory = await db.insert(categories).values({
    name: 'Application',
    slug: 'application',
    icon: 'package',
  }).returning().then(rows => rows[0]);

  // 2. Templates
  console.log('Creating templates...');

  // PostgreSQL Template
  const postgresTemplate = await db.insert(templates).values({
    categoryId: databaseCategory.id,
    name: 'PostgreSQL 15',
    slug: 'postgresql-15',
    logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/29/Postgresql_elephant.svg/240px-Postgresql_elephant.svg.png',
    description: 'Powerful open source database system',
    dockerImage: 'postgres:15',
    port: 5432,
    proxyEnable: false,
  }).returning().then(rows => rows[0]);

  // MySQL Template
  const mysqlTemplate = await db.insert(templates).values({
    categoryId: databaseCategory.id,
    name: 'MySQL 8.0',
    slug: 'mysql-8-0',
    logo: 'https://upload.wikimedia.org/wikipedia/en/thumb/6/62/MySQL.svg/220px-MySQL.svg.png',
    description: 'World\'s most popular open source database',
    dockerImage: 'mysql:8.0',
    port: 3306,
    proxyEnable: false,
  }).returning().then(rows => rows[0]);

  // Redis Template
  const redisTemplate = await db.insert(templates).values({
    categoryId: databaseCategory.id,
    name: 'Redis 7',
    slug: 'redis-7',
    logo: 'https://upload.wikimedia.org/wikipedia/en/thumb/6/6b/Redis_Logo.svg/220px-Redis_Logo.svg.png',
    description: 'In-memory data structure store',
    dockerImage: 'redis:7-alpine',
    port: 6379,
    proxyEnable: false,
  }).returning().then(rows => rows[0]);

  // Nginx Template
  const nginxTemplate = await db.insert(templates).values({
    categoryId: webServerCategory.id,
    name: 'Nginx',
    slug: 'nginx',
    logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c5/Nginx_logo.svg/220px-Nginx_logo.svg.png',
    description: 'High performance web server',
    dockerImage: 'nginx:alpine',
    port: 80,
    proxyEnable: true,
  }).returning().then(rows => rows[0]);

  // Node.js Template
  const nodeTemplate = await db.insert(templates).values({
    categoryId: applicationCategory.id,
    name: 'Node.js 18',
    slug: 'nodejs-18',
    logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d9/Node.js_logo.svg/220px-Node.js_logo.svg.png',
    description: 'JavaScript runtime built on Chrome\'s V8',
    dockerImage: 'node:18-alpine',
    port: 3000,
    proxyEnable: true,
  }).returning().then(rows => rows[0]);

  // Python Template
  const pythonTemplate = await db.insert(templates).values({
    categoryId: applicationCategory.id,
    name: 'Python 3.11',
    slug: 'python-3-11',
    logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c3/Python-logo-notext.svg/220px-Python-logo-notext.svg.png',
    description: 'Python programming language runtime',
    dockerImage: 'python:3.11-slim',
    port: 8000,
    proxyEnable: true,
  }).returning().then(rows => rows[0]);

  // PHP Template
  const phpTemplate = await db.insert(templates).values({
    categoryId: applicationCategory.id,
    name: 'PHP 8.2',
    slug: 'php-8-2',
    logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/27/PHP-logo.svg/220px-PHP-logo.svg.png',
    description: 'Popular server-side scripting language',
    dockerImage: 'php:8.2-apache',
    port: 80,
    proxyEnable: true,
  }).returning().then(rows => rows[0]);

  // 3. Template Variables
  console.log('Creating template variables...');

  // PostgreSQL Variables
  await db.insert(templateVariables).values([
    {
      templateId: postgresTemplate.id,
      key: 'POSTGRES_USER',
      value: 'postgres',
      editable: false,
      order: 1,
    },
    {
      templateId: postgresTemplate.id,
      key: 'POSTGRES_PASSWORD',
      value: null,
      editable: true,
      order: 2,
    },
    {
      templateId: postgresTemplate.id,
      key: 'POSTGRES_DB',
      value: 'mydb',
      editable: true,
      order: 3,
    },
  ]);

  // MySQL Variables
  await db.insert(templateVariables).values([
    {
      templateId: mysqlTemplate.id,
      key: 'MYSQL_ROOT_PASSWORD',
      value: null,
      editable: true,
      order: 1,
    },
    {
      templateId: mysqlTemplate.id,
      key: 'MYSQL_DATABASE',
      value: 'mydb',
      editable: true,
      order: 2,
    },
    {
      templateId: mysqlTemplate.id,
      key: 'MYSQL_USER',
      value: 'mysqluser',
      editable: true,
      order: 3,
    },
    {
      templateId: mysqlTemplate.id,
      key: 'MYSQL_PASSWORD',
      value: null,
      editable: true,
      order: 4,
    },
  ]);

  // Redis Variables
  await db.insert(templateVariables).values([
    {
      templateId: redisTemplate.id,
      key: 'REDIS_PASSWORD',
      value: null,
      editable: true,
      order: 1,
    },
  ]);

  // Node.js Variables
  await db.insert(templateVariables).values([
    {
      templateId: nodeTemplate.id,
      key: 'NODE_ENV',
      value: 'production',
      editable: true,
      order: 1,
    },
    {
      templateId: nodeTemplate.id,
      key: 'PORT',
      value: '3000',
      editable: true,
      order: 2,
    },
  ]);

  // Python Variables
  await db.insert(templateVariables).values([
    {
      templateId: pythonTemplate.id,
      key: 'PYTHON_ENV',
      value: 'production',
      editable: true,
      order: 1,
    },
    {
      templateId: pythonTemplate.id,
      key: 'PORT',
      value: '8000',
      editable: true,
      order: 2,
    },
  ]);

  // PHP Variables
  await db.insert(templateVariables).values([
    {
      templateId: phpTemplate.id,
      key: 'PHP_MEMORY_LIMIT',
      value: '256M',
      editable: true,
      order: 1,
    },
    {
      templateId: phpTemplate.id,
      key: 'PHP_MAX_EXECUTION_TIME',
      value: '30',
      editable: true,
      order: 2,
    },
  ]);

  // 4. Packages
  console.log('Creating packages...');

  const commonPackages = [
    { name: 'Starter', cpu: 0.5, memory: 0.5, disk: 5, price: 100 }, // 0.5 GB = 512MB
    { name: 'Basic', cpu: 1.0, memory: 1.0, disk: 10, price: 200 },
    { name: 'Standard', cpu: 2.0, memory: 2.0, disk: 20, price: 400 },
    { name: 'Pro', cpu: 4.0, memory: 4.0, disk: 40, price: 800 },
    { name: 'Enterprise', cpu: 8.0, memory: 8.0, disk: 80, price: 1600 },
  ];

  const allTemplates = [
    postgresTemplate,
    mysqlTemplate,
    redisTemplate,
    nginxTemplate,
    nodeTemplate,
    pythonTemplate,
    phpTemplate,
  ];

  for (const template of allTemplates) {
    for (const pkg of commonPackages) {
      // Hourly
      await db.insert(packages).values({
        templateId: template.id,
        name: `${pkg.name}`,
        cpu: pkg.cpu,
        memory: pkg.memory,
        disk: pkg.disk,
        cycle: 'hourly',
        price: pkg.price, // Rp per hour
      });

      // Daily
      await db.insert(packages).values({
        templateId: template.id,
        name: `${pkg.name}`,
        cpu: pkg.cpu,
        memory: pkg.memory,
        disk: pkg.disk,
        cycle: 'daily',
        price: pkg.price * 24, // 24 hours = 1 day
      });

      // Monthly
      await db.insert(packages).values({
        templateId: template.id,
        name: `${pkg.name}`,
        cpu: pkg.cpu,
        memory: pkg.memory,
        disk: pkg.disk,
        cycle: 'monthly',
        price: pkg.price * 24 * 30, // 30 days = 1 month
      });
    }
  }

  console.log('✅ Database seeded successfully!');
}

// Run seed if this file is executed directly
if (require.main === module) {
  seed().catch(console.error);
}

export { seed };