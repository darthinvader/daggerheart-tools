#!/usr/bin/env node
/**
 * Playwright smoke + combat grid checks across multiple characters.
 *
 * Usage:
 *   pnpm ensure:dev
 *   pnpm qa:character-sheet
 *
 * Optional credentials (never commit real passwords):
 *   QA_EMAIL=you@example.com QA_PASSWORD=secret pnpm qa:character-sheet
 */

import { chromium } from 'playwright';
import { existsSync, mkdirSync, readFileSync } from 'fs';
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
const QA_EMAIL =
  process.env.QA_EMAIL?.trim() ||
  process.env.VITE_DEV_AUTH_EMAIL?.trim() ||
  'dev@daggerheart.local';
const QA_PASSWORD =
  process.env.QA_PASSWORD || process.env.VITE_DEV_AUTH_PASSWORD || 'DevTestPass123!';
const MAX_CHARACTERS = Number(process.env.QA_MAX_CHARACTERS || 4);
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

async function login(page) {
  await page.goto(`${BASE}/login`, { waitUntil: 'networkidle' });
  await page.screenshot({ path: `${OUT_DIR}/01-login.png`, fullPage: true });

  const devBtn = page.getByRole('button', { name: 'Dev quick login' });
  if (await devBtn.isVisible().catch(() => false)) {
    await devBtn.click();
    await page.waitForURL(url => !url.pathname.includes('/login'), {
      timeout: 15000,
    });
    pass('Dev quick login');
    return;
  }

  await page.getByRole('textbox', { name: 'Email' }).fill(QA_EMAIL);
  await page.getByRole('textbox', { name: 'Password' }).fill(QA_PASSWORD);
  await page.getByRole('button', { name: 'Sign In', exact: true }).click();
  try {
    await page.waitForURL(url => !url.pathname.includes('/login'), {
      timeout: 15000,
    });
    pass(`Email/password login (${QA_EMAIL})`);
  } catch {
    fail(
      'Login',
      `Could not sign in as ${QA_EMAIL}. Check QA_EMAIL/QA_PASSWORD or run pnpm dev:auth:seed`
    );
    throw new Error('auth failed');
  }
}

async function openCombatSection(page) {
  if (await page.locator('.combat-grid-host').isVisible().catch(() => false)) {
    return true;
  }

  const combatTab = page.getByRole('tab', { name: /Combat/i }).first();
  if (await combatTab.isVisible().catch(() => false)) {
    await combatTab.click();
    await page.waitForTimeout(600);
    return await page.locator('.combat-grid-host').isVisible().catch(() => false);
  }
  return false;
}

async function assertCombatGrid(page, slug) {
  const grid = page.locator('.combat-grid-host');
  await grid.waitFor({ state: 'visible', timeout: 10000 });
  const panelCount = await page.locator('.combat-grid-panel').count();
  if (panelCount < 4) {
    fail(`${slug}: combat grid panels`, `expected panels, found ${panelCount}`);
    return;
  }
  pass(`${slug}: combat grid renders (${panelCount} panels)`);

  const battleScores = page.locator('[data-panel-id="battle-scores"]');
  if (await battleScores.isVisible().catch(() => false)) {
    const damageScale = battleScores.locator('.damage-scale-track');
    if (await damageScale.isVisible().catch(() => false)) {
      pass(`${slug}: battle scores damage ladder`);
    } else {
      fail(`${slug}: battle scores`, 'damage ladder not visible');
    }
    await battleScores.screenshot({
      path: `${OUT_DIR}/${slug}-battle-scores.png`,
    });
  } else {
    fail(`${slug}: battle scores`, 'panel not visible');
  }
}

async function setFineGrid(page, slug) {
  const settingsBtn = page
    .locator('button[aria-label="Customize character sheet"]')
    .or(page.getByRole('button', { name: /customize character sheet|^Sheet$/i }))
    .first();

  const hasCustomizer = await page.evaluate(
    () =>
      !!document.querySelector(
        'button[aria-label="Customize character sheet"]'
      )
  );
  if (!hasCustomizer) {
    pass(`${slug}: fine grid skipped (read-only sheet)`);
    return;
  }

  await page.evaluate(() => {
    document
      .querySelector('button[aria-label="Customize character sheet"]')
      ?.click();
  });
  const dialog = page.getByRole('dialog', { name: /sheet customizer/i });
  const dialogVisible = await dialog
    .waitFor({ state: 'visible', timeout: 8000 })
    .then(() => true)
    .catch(() => false);

  if (!dialogVisible) {
    fail(`${slug}: fine grid`, 'customizer dialog did not open');
    return;
  }

  const combatTabInDialog = dialog.getByRole('tab', { name: /^Combat$/i });
  if (await combatTabInDialog.isVisible().catch(() => false)) {
    await combatTabInDialog.click();
    await page.waitForTimeout(300);
  }

  const fineBtn = dialog.getByRole('button', { name: /24.*2y.*fine/i });
  if (!(await fineBtn.isVisible().catch(() => false))) {
    fail(`${slug}: fine grid`, '24×2y button not found');
    await page.keyboard.press('Escape').catch(() => {});
    return;
  }

  const vitalsBefore = await page.locator('[data-panel-id="vitals"]').boundingBox();
  await fineBtn.click();
  await page.waitForTimeout(700);

  const vitals = page.locator('[data-panel-id="vitals"]');
  const box = await vitals.boundingBox().catch(() => null);
  if (!box || box.width < 80) {
    fail(`${slug}: fine grid width`, `vitals panel too narrow (${box?.width ?? 0}px)`);
  } else {
    pass(`${slug}: fine grid vitals width ${Math.round(box.width)}px`);
  }

  if (vitalsBefore && box && Math.abs(box.width - vitalsBefore.width) < 2) {
    pass(`${slug}: fine grid keeps panel footprint (${Math.round(box.width)}px)`);
  }

  await page.screenshot({
    path: `${OUT_DIR}/${slug}-combat-fine-grid.png`,
    fullPage: true,
  });

  await page.keyboard.press('Escape').catch(() => {});
  await page.waitForTimeout(300);
}

async function exerciseCharacter(page, href, index) {
  const slug = `char-${index + 1}`;
  await page.goto(`${BASE}${href}`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1200);
  await page.screenshot({
    path: `${OUT_DIR}/${slug}-sheet.png`,
    fullPage: true,
  });

  const opened = await openCombatSection(page);
  if (!opened) {
    fail(`${slug}: combat section`, 'Combat tab not found');
    return;
  }

  await page.screenshot({
    path: `${OUT_DIR}/${slug}-combat-coarse.png`,
    fullPage: true,
  });
  pass(`${slug}: combat section opened`);

  await assertCombatGrid(page, slug);
  await setFineGrid(page, slug);
}

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1400, height: 900 } });

try {
  await login(page);

  await page.goto(`${BASE}/character`, { waitUntil: 'networkidle' });
  await page.screenshot({ path: `${OUT_DIR}/02-character-list.png`, fullPage: true });
  pass('Character list loads');

  const links = page.locator('a[href*="/character/"]:not([href*="/character/new"])');
  const count = await links.count();
  let hrefs = [];
  if (count === 0) {
    const newBtn = page.getByRole('link', { name: /new character/i }).first();
    if (await newBtn.isVisible().catch(() => false)) {
      await newBtn.click();
      await page.waitForURL(/\/character\/new/);
      pass('New character wizard opens (no existing characters)');
    } else {
      fail('Characters', 'No character links found');
    }
  } else {
    pass(`Found ${count} character(s)`);
    const limit = Math.min(count, MAX_CHARACTERS);
    for (let i = 0; i < limit; i += 1) {
      const href = await links.nth(i).getAttribute('href');
      if (href) hrefs.push(href);
    }
    for (let i = 0; i < hrefs.length; i += 1) {
      await exerciseCharacter(page, hrefs[i], i);
    }
  }

  await page.setViewportSize({ width: 390, height: 844 });
  if (hrefs?.length > 0) {
    const href = hrefs[0];
    if (href) {
      await page.goto(`${BASE}${href}`, { waitUntil: 'networkidle' });
      await page.waitForTimeout(800);
      await page.screenshot({ path: `${OUT_DIR}/mobile-sheet.png`, fullPage: true });
      pass('Mobile viewport sheet');
    }
  }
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
