const { Pool } = require('pg');
require('dotenv').config({ path: '.env' });

const NEON_DEFAULT_URL = "postgresql://neondb_owner:npg_Ncy4svZ5GDCd@ep-square-block-b3fy5evz-pooler.c-4.ap-southeast-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require";

const pool = new Pool({
  connectionString: process.env.DATABASE_URL || NEON_DEFAULT_URL,
  ssl: {
    rejectUnauthorized: false
  }
});

async function migrate() {
  console.log("Starting PostgreSQL schema migration...");
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        username VARCHAR(255) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        password_salt VARCHAR(255) NOT NULL,
        role VARCHAR(50) DEFAULT 'user',
        registered_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    
    await pool.query(`
      CREATE TABLE IF NOT EXISTS traffic (
        id VARCHAR(255) PRIMARY KEY,
        username VARCHAR(255) NOT NULL,
        bank VARCHAR(100) NOT NULL,
        amount NUMERIC NOT NULL,
        currency VARCHAR(10) NOT NULL,
        sender_ref VARCHAR(255),
        timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    console.log("Migration successful.");
  } catch (err) {
    console.error("Migration error:", err);
  } finally {
    pool.end();
  }
}

migrate();
