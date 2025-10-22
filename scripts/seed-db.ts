import 'dotenv/config';
import { db } from '../db';
import { seed } from '../db/seed';

async function runSeed() {
  try {
    await seed();
    console.log('🌱 Seed completed successfully!');
  } catch (error) {
    console.error('❌ Seed failed:', error);
    process.exit(1);
  }
}

runSeed();