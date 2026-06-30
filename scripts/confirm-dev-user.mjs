#!/usr/bin/env node
/**
 * Creates or updates a confirmed dev auth user for local testing.
 *
 * Requires in .env:
 *   VITE_SUPABASE_URL
 *   SUPABASE_SERVICE_ROLE_KEY
 *   VITE_DEV_AUTH_EMAIL (optional, default dev@daggerheart.local)
 *   VITE_DEV_AUTH_PASSWORD (optional, default DevTestPass123!)
 */

import { createClient } from '@supabase/supabase-js';
import { readFileSync, existsSync } from 'fs';
import { resolve } from 'path';

function loadEnv() {
  const envPath = resolve(process.cwd(), '.env');
  if (!existsSync(envPath)) return;
  for (const line of readFileSync(envPath, 'utf8').split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const value = trimmed
      .slice(eq + 1)
      .trim()
      .replace(/^["']|["']$/g, '');
    if (!process.env[key]) process.env[key] = value;
  }
}

loadEnv();

const url = process.env.VITE_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const email =
  process.env.VITE_DEV_AUTH_EMAIL?.trim() || 'dev@daggerheart.local';
const password = process.env.VITE_DEV_AUTH_PASSWORD || 'DevTestPass123!';

if (!url || !serviceKey) {
  console.error(
    'Missing VITE_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env'
  );
  process.exit(1);
}

const admin = createClient(url, serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const { data: listData, error: listError } = await admin.auth.admin.listUsers({
  perPage: 1000,
});

if (listError) {
  console.error('Failed to list users:', listError.message);
  process.exit(1);
}

const existing = listData.users.find(
  u => u.email?.toLowerCase() === email.toLowerCase()
);

if (existing) {
  const { error } = await admin.auth.admin.updateUserById(existing.id, {
    password,
    email_confirm: true,
  });
  if (error) {
    console.error('Failed to update user:', error.message);
    process.exit(1);
  }
  console.log(`Updated dev user (confirmed): ${email}`);
} else {
  const { error } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { name: 'Dev Tester' },
  });
  if (error) {
    console.error('Failed to create user:', error.message);
    process.exit(1);
  }
  console.log(`Created dev user (confirmed): ${email}`);
}

console.log(`Password: ${password}`);
console.log('Add these to .env for one-click dev login in the app:');
console.log(`  VITE_DEV_AUTH_EMAIL=${email}`);
console.log(`  VITE_DEV_AUTH_PASSWORD=${password}`);
