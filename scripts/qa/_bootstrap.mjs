#!/usr/bin/env node
/**
 * Shared Playwright QA bootstrap — env, auth, browser, pass/fail reporting.
 */

import { chromium } from 'playwright';

import { loadDotEnv } from '../load-dotenv.mjs';

loadDotEnv();

export const BASE = process.env.QA_BASE_URL || 'http://localhost:5173';
const QA_EMAIL =
  process.env.QA_EMAIL?.trim() ||
  process.env.VITE_DEV_AUTH_EMAIL?.trim() ||
  'qa@daggerheart.local';
const QA_PASSWORD =
  process.env.QA_PASSWORD ||
  process.env.VITE_DEV_AUTH_PASSWORD ||
  'QaTestPass123!';
export const DEFAULT_CHARACTER_PATH =
  process.env.QA_CHARACTER_PATH ||
  '/character/d760d427-f6c1-4d8f-bd8d-ac429d018678';

/**
 * Known-noise console filter: favicon, aborted preloads, realtime ws hiccups,
 * third-party embeds, and the TanStack Router dev-only useInsertionEffect
 * warning (stripped in prod). Compose per-script extras:
 * `new RegExp(`${BENIGN_NOISE.source}|extra1|extra2`, 'i')`.
 */
export const BENIGN_NOISE =
  /favicon|net::ERR_ABORTED|WebSocket|realtime|youtube|ytimg|Third-party cookie|useInsertionEffect must not schedule updates/i;

const results = [];

export function pass(name) {
  results.push({ name, ok: true });
  console.log(`✓ ${name}`);
}

export function fail(name, detail) {
  results.push({ name, ok: false, detail });
  console.error(`✗ ${name}: ${detail}`);
}

export function getResults() {
  return results;
}

/**
 * Attach console/pageerror/network collectors; returns the bucket they fill.
 * Detach with page.removeAllListeners('console'|'pageerror'|'response').
 * @param {import('playwright').Page} page
 */
export function collectErrors(page) {
  const bucket = { errors: [], failedRequests: [] };
  page.on('console', msg => {
    if (msg.type() === 'error') bucket.errors.push(msg.text());
  });
  page.on('pageerror', err => bucket.errors.push(String(err)));
  page.on('response', res => {
    if (res.status() >= 400) {
      bucket.failedRequests.push(`${res.status()} ${res.url()}`);
    }
  });
  return bucket;
}

/**
 * @param {import('playwright').Page} page
 * @param {{ mode?: 'auto' | 'form' | 'dev-or-signin', screenshotPath?: string, loginTimeout?: number }} [options]
 */
export async function login(page, options = {}) {
  const { mode = 'auto', screenshotPath, loginTimeout = 20000 } = options;

  await page.goto(`${BASE}/login`, { waitUntil: 'networkidle' });
  if (screenshotPath) {
    await page.screenshot({ path: screenshotPath, fullPage: true });
  }

  if (mode === 'form') {
    await page.getByRole('textbox', { name: 'Email' }).fill(QA_EMAIL);
    await page.getByRole('textbox', { name: 'Password' }).fill(QA_PASSWORD);
    await page.locator('form').evaluate(f => f.requestSubmit());
    await page.waitForURL(url => !url.pathname.includes('/login'), {
      timeout: loginTimeout,
    });
    pass(`Login (${QA_EMAIL})`);
    return;
  }

  const devBtn = page.getByRole('button', { name: 'Dev quick login' });
  if (await devBtn.isVisible().catch(() => false)) {
    await devBtn.click();
    await page.waitForURL(url => !url.pathname.includes('/login'), {
      timeout: loginTimeout,
    });
    pass(mode === 'dev-or-signin' ? 'Dev quick login' : `Login (${QA_EMAIL})`);
    return;
  }

  if (mode === 'dev-or-signin') {
    await page.getByRole('textbox', { name: 'Email' }).fill(QA_EMAIL);
    await page.getByRole('textbox', { name: 'Password' }).fill(QA_PASSWORD);
    await page.getByRole('button', { name: 'Sign In', exact: true }).click();
    try {
      await page.waitForURL(url => !url.pathname.includes('/login'), {
        timeout: loginTimeout,
      });
      pass(`Email/password login (${QA_EMAIL})`);
    } catch {
      fail(
        'Login',
        `Could not sign in as ${QA_EMAIL}. Check QA_EMAIL/QA_PASSWORD or run pnpm dev:auth:seed`
      );
      throw new Error('auth failed');
    }
    return;
  }

  await page.getByRole('textbox', { name: 'Email' }).fill(QA_EMAIL);
  await page.getByRole('textbox', { name: 'Password' }).fill(QA_PASSWORD);
  await page.locator('form').evaluate(f => f.requestSubmit());
  await page.waitForURL(url => !url.pathname.includes('/login'), {
    timeout: loginTimeout,
  });
  pass(`Login (${QA_EMAIL})`);
}

/**
 * Form login as an arbitrary account (multi-user QA); clears stale session first.
 * @param {import('playwright').Page} page
 * @param {string} email
 * @param {string} password
 */
export async function loginAs(page, email, password) {
  await page.goto(`${BASE}/login`, { waitUntil: 'networkidle' });
  await page.evaluate(() => window.localStorage.clear());
  await page.goto(`${BASE}/login`, { waitUntil: 'networkidle' });
  await page.getByRole('textbox', { name: 'Email' }).fill(email);
  await page.getByRole('textbox', { name: 'Password' }).fill(password);
  await page.locator('form').evaluate(f => f.requestSubmit());
  await page.waitForURL(url => !url.pathname.includes('/login'), {
    timeout: 20000,
  });
}

/**
 * Freshly-seeded QA demo IDs — they rotate on every `pnpm qa:seed`, so look
 * them up by seed name instead of hardcoding. Signs in as the seeded GM.
 */
export async function getSeededIds({
  email = 'qa-gm@daggerheart-qa.invalid',
  password = 'QaSeed!2026gm',
} = {}) {
  const { createClient } = await import('@supabase/supabase-js');
  const c = createClient(
    process.env.VITE_SUPABASE_URL,
    process.env.VITE_SUPABASE_ANON_KEY
  );
  const { error: authError } = await c.auth.signInWithPassword({
    email,
    password,
  });
  if (authError) {
    throw new Error(`getSeededIds sign-in failed: ${authError.message}`);
  }
  const [{ data: camps }, { data: chars }, { data: polls }] = await Promise.all(
    [
      c
        .from('campaigns')
        .select('id, invite_code')
        .eq('name', 'Witherwild — QA Demo Campaign')
        .limit(1),
      c
        .from('characters')
        .select('id')
        .eq('identity->>name', 'Bramble Thornewhisper')
        .limit(1),
      c.from('scheduling_polls').select('share_code').limit(1),
    ]
  );
  await c.auth.signOut();
  return {
    campaignId: camps?.[0]?.id ?? null,
    inviteCode: camps?.[0]?.invite_code ?? null,
    characterId: chars?.[0]?.id ?? null,
    shareCode: polls?.[0]?.share_code ?? null,
  };
}

/**
 * @param {{ width?: number, height?: number, headless?: boolean, slowMo?: number, viewport?: { width: number, height: number } }} [options]
 */
export async function launchBrowser(options = {}) {
  const {
    width = 1400,
    height = 900,
    // Headless by default — set QA_HEADED=1 or GM_VISUAL_HEADED=1 to open system Chrome.
    headless = !(
      process.env.QA_HEADED === '1' || process.env.GM_VISUAL_HEADED === '1'
    ),
    slowMo = 0,
    viewport,
  } = options;
  const browser = await chromium.launch({ headless, slowMo });
  const page = await browser.newPage({
    viewport: viewport ?? { width, height },
  });
  return { browser, page };
}

/**
 * @param {{ outDir?: string, label?: string }} [options]
 */
export function exitWithResults(options = {}) {
  const { outDir, label = 'checks' } = options;
  const failed = results.filter(r => !r.ok);
  if (outDir) console.log(`\nScreenshots: ${outDir}`);
  console.log(
    `${results.length - failed.length}/${results.length} ${label} passed`
  );
  process.exit(failed.length ? 1 : 0);
}
