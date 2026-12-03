// Applies db/schema.sql to DATABASE_URL. Run: npm run db:migrate
import { readFileSync } from 'node:fs'
import { Pool } from '@neondatabase/serverless'

const url = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL
if (!url) {
  console.error('DATABASE_URL is not set')
  process.exit(1)
}

const pool = new Pool({ connectionString: url })
await pool.query(readFileSync(new URL('../db/schema.sql', import.meta.url), 'utf8'))
await pool.end()
console.log('Schema applied')
