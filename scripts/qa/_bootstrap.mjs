#!/usr/bin/env node
/**
 * Shared Playwright QA bootstrap — env, auth, browser, pass/fail reporting.
 */

import { chromium } from 'playwright';
import { existsSync, readFileSync } from 'fs';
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
