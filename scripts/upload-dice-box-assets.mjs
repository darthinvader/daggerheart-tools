#!/usr/bin/env node
/**
 * Upload @3d-dice/dice-box-threejs package assets → Supabase Storage (game-assets bucket).
 *
 * Prerequisites:
 *   1. Apply migration 003_policies.sql (or MCP apply_migration) — creates the bucket
 *   2. One of:
 *      - `supabase login` then run with --linked
 *      - SUPABASE_ACCESS_TOKEN in .env (dashboard → Account → Access Tokens)
 *      - SUPABASE_SERVICE_ROLE_KEY in .env (bypasses RLS for uploads)
 *
 * Usage:
 *   node scripts/upload-dice-box-assets.mjs
 *   node scripts/upload-dice-box-assets.mjs --dry-run
 */

import { createClient } from '@supabase/supabase-js';
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const PKG_ASSET_ROOT = join(
  ROOT,
  'node_modules/@3d-dice/dice-box-threejs/public'
);
const BUCKET = 'game-assets';
const PREFIX = 'dice-box-threejs';

function resolveAssetRoot() {
  if (existsSync(PKG_ASSET_ROOT)) return PKG_ASSET_ROOT;
  console.error(
    'Missing node_modules/@3d-dice/dice-box-threejs/public — run pnpm install first.'
  );
  process.exit(1);
}

const MIME = {
  '.mp3': 'audio/mpeg',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
};

function loadEnv() {
  const envPath = join(ROOT, '.env');
  if (!existsSync(envPath)) return;
  for (const line of readFileSync(envPath, 'utf8').split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let value = trimmed.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (!process.env[key]) process.env[key] = value;
  }
}

function walkFiles(dir) {
  const out = [];
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) {
      out.push(...walkFiles(full));
    } else {
      out.push(full);
    }
  }
  return out;
}

function contentType(filePath) {
  const ext = filePath.slice(filePath.lastIndexOf('.')).toLowerCase();
  return MIME[ext] ?? 'application/octet-stream';
}

async function main() {
  loadEnv();
  const dryRun = process.argv.includes('--dry-run');

  const url = process.env.VITE_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const anonKey = process.env.VITE_SUPABASE_ANON_KEY;

  if (!url) {
    console.error('Missing VITE_SUPABASE_URL in .env');
    process.exit(1);
  }

  const key = serviceKey || anonKey;
  if (!key) {
    console.error(
      'Missing VITE_SUPABASE_ANON_KEY or SUPABASE_SERVICE_ROLE_KEY in .env'
    );
    process.exit(1);
  }

  if (!serviceKey) {
    console.warn(
      'Using anon key — uploads require authenticated session or service role.'
    );
    console.warn('Add SUPABASE_SERVICE_ROLE_KEY to .env for one-shot uploads.');
  }

  const assetRoot = resolveAssetRoot();
  const files = walkFiles(assetRoot);
  console.log(
    `Found ${files.length} files under @3d-dice/dice-box-threejs/public/`
  );

  if (dryRun) {
    for (const file of files.slice(0, 5)) {
      console.log('  ', relative(assetRoot, file));
    }
    if (files.length > 5) console.log(`  ... and ${files.length - 5} more`);
    console.log('\nDry run — no uploads.');
    return;
  }

  const supabase = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  let ok = 0;
  let fail = 0;

  for (const file of files) {
    const rel = relative(assetRoot, file).replace(/\\/g, '/');
    const storagePath = `${PREFIX}/${rel}`;
    const body = readFileSync(file);
    const { error } = await supabase.storage
      .from(BUCKET)
      .upload(storagePath, body, {
        contentType: contentType(file),
        upsert: true,
        cacheControl: '31536000',
      });

    if (error) {
      console.error(`FAIL ${storagePath}:`, error.message);
      fail += 1;
    } else {
      ok += 1;
      if (ok % 20 === 0) console.log(`  uploaded ${ok}/${files.length}...`);
    }
  }

  const projectRef = url.match(/https:\/\/([^.]+)\.supabase\.co/)?.[1];
  const publicBase =
    projectRef &&
    `https://${projectRef}.supabase.co/storage/v1/object/public/${BUCKET}/${PREFIX}/`;

  console.log(`\nDone: ${ok} ok, ${fail} failed`);
  if (publicBase && fail === 0) {
    console.log('\nSet in .env for production:');
    console.log(`NEXT_PUBLIC_DICE_BOX_ASSET_PATH=${publicBase}`);
  }

  process.exit(fail > 0 ? 1 : 0);
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
