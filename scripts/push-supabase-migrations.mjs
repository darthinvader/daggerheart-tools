#!/usr/bin/env node
/**
 * Apply pending SQL migrations to the linked Supabase project.
 *
 * Requires:
 *   supabase login   (or SUPABASE_ACCESS_TOKEN in env)
 *   supabase link    (already done — see supabase/.temp/linked-project.json)
 */
import { spawnSync } from 'node:child_process';
import { loadDotEnv } from './load-dotenv.mjs';

loadDotEnv();

function run(command, args) {
  const result = spawnSync(command, args, {
    stdio: 'inherit',
    env: process.env,
  });
  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}

if (!process.env.SUPABASE_ACCESS_TOKEN) {
  console.error(
    [
      'Missing SUPABASE_ACCESS_TOKEN.',
      '',
      '  supabase login stores tokens in the OS keyring; agent shells and some CLI',
      '  subcommands still need an explicit token.',
      '',
      '  1. Create one: https://supabase.com/dashboard/account/tokens',
      '  2. Add to .env: SUPABASE_ACCESS_TOKEN=sbp_...',
      '  3. Re-run: pnpm supabase:push',
      '',
      '  Or apply SQL manually from supabase/migrations/ (000_reset → 003_policies, in order)',
    ].join('\n')
  );
  process.exit(1);
}

if (process.env.SUPABASE_DB_PASSWORD) {
  console.log(
    'Using SUPABASE_DB_PASSWORD for postgres role (pooler workaround).'
  );
}

console.log('▶ Listing migration status (local vs remote)...');
run('supabase', ['migration', 'list', '--linked']);

console.log('\n▶ Pushing pending migrations to linked project...');
run('supabase', ['db', 'push', '--linked']);

console.log('\n✅ Supabase migrations pushed.');
