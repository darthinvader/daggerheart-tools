#!/usr/bin/env node
/**
 * Apply SQL to linked Supabase project via Management API (no DB password).
 * Use when `supabase db push` fails on "Initialising login role".
 */
import fs from 'node:fs';
import path from 'node:path';
import { loadDotEnv } from './load-dotenv.mjs';

loadDotEnv();

const token = process.env.SUPABASE_ACCESS_TOKEN;
if (!token) {
  console.error('Missing SUPABASE_ACCESS_TOKEN in .env');
  process.exit(1);
}

const refPath = path.join(process.cwd(), 'supabase/.temp/project-ref');
const projectRef = fs.existsSync(refPath)
  ? fs.readFileSync(refPath, 'utf8').trim()
  : process.env.SUPABASE_PROJECT_REF;

if (!projectRef) {
  console.error('No linked project ref (supabase link first).');
  process.exit(1);
}

const sqlFile = process.argv[2];
if (!sqlFile) {
  console.error('Usage: node scripts/supabase-management-query.mjs <file.sql>');
  process.exit(1);
}

const query = fs.readFileSync(sqlFile, 'utf8');
const url = `https://api.supabase.com/v1/projects/${projectRef}/database/query`;

const res = await fetch(url, {
  method: 'POST',
  headers: {
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({ query }),
});

const text = await res.text();
if (!res.ok) {
  console.error(`Management API ${res.status}: ${text}`);
  process.exit(1);
}

console.log('✅ SQL applied via Management API.');
if (text.trim()) console.log(text);
