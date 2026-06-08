#!/usr/bin/env node
/**
 * Quick Playwright smoke test for character flows (dev server + optional dev auth).
 *
 * Usage:
 *   pnpm ensure:dev
 *   pnpm dev:auth:seed   # once, with service role in .env
 *   pnpm qa:character-sheet
 */

import { chromium } from 'playwright';
import { readFileSync, existsSync, mkdirSync } from 'fs';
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
    const value = trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, '');
    if (!process.env[key]) process.env[key] = value;
  }
}

loadEnv();

const BASE = process.env.QA_BASE_URL || 'http://localhost:5173';
const DEV_EMAIL =
  process.env.VITE_DEV_AUTH_EMAIL?.trim() || 'dev@daggerheart.local';
const DEV_PASSWORD = process.env.VITE_DEV_AUTH_PASSWORD || 'DevTestPass123!';
const OUT_DIR = resolve(process.cwd(), '.mcp_screenshot/character-qa');

mkdirSync(OUT_DIR, { recursive: true });

const results = [];

function pass(name) {
  results.push({ name, ok: true });
  console.log(`✓ ${name}`);
}

function fail(name, detail) {
  results.push({ name, ok: false, detail });
  console.error(`✗ ${name}: ${detail}`);
}

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });

try {
  await page.goto(`${BASE}/login`, { waitUntil: 'networkidle' });
  await page.screenshot({ path: `${OUT_DIR}/01-login.png`, fullPage: true });

  const devBtn = page.getByRole('button', { name: 'Dev quick login' });
  if (await devBtn.isVisible().catch(() => false)) {
    await devBtn.click();
    await page.waitForURL(url => !url.pathname.includes('/login'), {
      timeout: 15000,
    });
    pass('Dev quick login');
  } else {
    await page.getByRole('textbox', { name: 'Email' }).fill(DEV_EMAIL);
    await page.getByRole('textbox', { name: 'Password' }).fill(DEV_PASSWORD);
    await page.getByRole('button', { name: 'Sign In', exact: true }).click();
    try {
      await page.waitForURL(url => !url.pathname.includes('/login'), {
        timeout: 10000,
      });
      pass('Email/password login');
    } catch {
      fail(
        'Login',
        'Set VITE_DEV_AUTH_* in .env and run pnpm dev:auth:seed, then restart dev server'
      );
      throw new Error('auth failed');
    }
  }

  await page.goto(`${BASE}/character`, { waitUntil: 'networkidle' });
  await page.screenshot({ path: `${OUT_DIR}/02-character-list.png`, fullPage: true });
  pass('Character list loads');

  const newBtn = page.getByRole('link', { name: /new character/i }).first();
  if (await newBtn.isVisible().catch(() => false)) {
    await newBtn.click();
    await page.waitForURL(/\/character\/new/);
    await page.screenshot({ path: `${OUT_DIR}/03-new-character.png`, fullPage: true });
    pass('New character wizard opens');
  } else {
    const card = page.locator('a[href*="/character/"]').first();
    if (await card.isVisible().catch(() => false)) {
      await card.click();
      await page.waitForURL(/\/character\/.+/);
      pass('Open existing character');
    } else {
      fail('Character sheet', 'No characters and no new button found');
    }
  }

  if (page.url().includes('/character/new')) {
    const wizardHeading = page.getByRole('heading', {
      name: /Choose Your Class|New Character Setup/i,
    });
    if (await wizardHeading.isVisible().catch(() => false)) {
      await page.screenshot({
        path: `${OUT_DIR}/04-wizard.png`,
        fullPage: true,
      });
      pass('Creation wizard visible');
    }
  }

  if (page.url().includes('/character/') && !page.url().includes('/new')) {
    await page.waitForTimeout(1500);
    await page.screenshot({ path: `${OUT_DIR}/04-sheet.png`, fullPage: true });

    const onboarding = page.getByRole('heading', { name: /New Character Setup/i });
    if (await onboarding.isVisible().catch(() => false)) {
      await page.screenshot({
        path: `${OUT_DIR}/04-onboarding-wizard.png`,
        fullPage: true,
      });
      pass('Onboarding wizard auto-opened');
    }

    for (const section of ['Stats', 'Combat', 'Character', 'Gear', 'Session']) {
      const tab = page.getByRole('tab', { name: new RegExp(`^${section}$`, 'i') }).first();
      if (await tab.isVisible().catch(() => false)) {
        await tab.click();
        await page.waitForTimeout(500);
        await page.screenshot({
          path: `${OUT_DIR}/05-section-${section.toLowerCase()}.png`,
          fullPage: true,
        });
        pass(`Section: ${section}`);
      } else {
        fail(`Section: ${section}`, 'Sidebar tab not found');
      }
    }

    const jumpLink = page
      .getByRole('button', { name: /Core|Status|Equipment|Heritage|Log/i })
      .first();
    if (await jumpLink.isVisible().catch(() => false)) {
      await jumpLink.click();
      await page.waitForTimeout(300);
      pass('Flow rail jump nav');
    }
  }

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(page.url(), { waitUntil: 'networkidle' });
  await page.waitForTimeout(800);
  await page.screenshot({ path: `${OUT_DIR}/06-mobile-sheet.png`, fullPage: true });
  pass('Mobile viewport sheet');
} catch (err) {
  if (!results.some(r => !r.ok)) {
    fail('Unexpected error', err instanceof Error ? err.message : String(err));
  }
  await page.screenshot({ path: `${OUT_DIR}/error.png`, fullPage: true }).catch(() => {});
} finally {
  await browser.close();
}

const failed = results.filter(r => !r.ok);
console.log(`\nScreenshots: ${OUT_DIR}`);
console.log(`${results.length - failed.length}/${results.length} checks passed`);
process.exit(failed.length ? 1 : 0);
