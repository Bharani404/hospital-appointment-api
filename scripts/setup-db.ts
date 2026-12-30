import 'dotenv/config';
import { Client } from 'pg';
import { readFile } from 'node:fs/promises';

const raw = process.env['DATABASE_URL'];
if (!raw) throw new Error('DATABASE_URL is required');
const url = new URL(raw);
if (!['localhost', '127.0.0.1', '[::1]'].includes(url.hostname) || url.pathname !== '/hospital_api') {
  throw new Error('Use a local PostgreSQL URL for the hospital_api database.');
}
const maintenanceUrl = new URL(url);
maintenanceUrl.pathname = '/postgres';
const admin = new Client({ connectionString: maintenanceUrl.toString() });
await admin.connect();
try {
  const existing = await admin.query('SELECT 1 FROM pg_database WHERE datname = $1', ['hospital_api']);
  if (existing.rowCount === 0) await admin.query('CREATE DATABASE hospital_api');
} finally {
  await admin.end();
}
const db = new Client({ connectionString: url.toString() });
await db.connect();
try {
  const tables = await db.query<{ tablename: string }>(
    "SELECT tablename FROM pg_tables WHERE schemaname = 'public' AND tablename = ANY($1)",
    [['patients', 'doctors', 'appointments']],
  );
  if (tables.rows.length === 0) {
    const ddl = await readFile(new URL('../prisma/ddl.sql', import.meta.url), 'utf8');
    await db.query('BEGIN');
    try {
      await db.query(ddl);
      await db.query('COMMIT');
    } catch (error) {
      await db.query('ROLLBACK');
      throw error;
    }
    console.log('Created hospital_api tables.');
  } else if (tables.rows.length === 3) {
    console.log('All three tables already exist. No DDL was applied.');
  } else {
    throw new Error('Only some hospital tables exist. Review the database before applying DDL.');
  }
} finally {
  await db.end();
}
