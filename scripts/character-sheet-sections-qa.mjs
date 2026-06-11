#!/usr/bin/env node
/**
 * Full character sheet section QA — every desktop grid section + sidebar collapse.
 *
 *   pnpm ensure:dev
 *   pnpm qa:character-sheet:sections
 *
 * Credentials (Supabase dev user):
 *   QA_EMAIL=qa@daggerheart.local QA_PASSWORD='QaTestPass123!'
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
  'qa@daggerheart.local';
const QA_PASSWORD =
  process.env.QA_PASSWORD ||
  process.env.VITE_DEV_AUTH_PASSWORD ||
  'QaTestPass123!';
const CHARACTER_PATH =
  process.env.QA_CHARACTER_PATH ||
  '/character/d760d427-f6c1-4d8f-bd8d-ac429d018678';
const OUT_DIR = resolve(process.cwd(), '.mcp_screenshot/section-qa');

mkdirSync(OUT_DIR, { recursive: true });

const SECTIONS = [
  { id: 'combat', label: /Combat/i, minPanels: 4 },
  { id: 'rest', label: /Rest/i, minPanels: 1 },
  { id: 'equipment', label: /Equipment/i, minPanels: 2 },
  { id: 'build-stats', label: /Stats/i, minPanels: 5 },
  { id: 'features', label: /Features/i, minPanels: 3 },
  { id: 'domain', label: /Domain Cards/i, minPanels: 1 },
  { id: 'level', label: /Level/i, minPanels: 2 },
  { id: 'actions', label: /Actions/i, minPanels: 1 },
  { id: 'notes', label: /Notes/i, minPanels: 2 },
  { id: 'countdowns', label: /Countdowns/i, minPanels: 1 },
];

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
  await page.getByRole('textbox', { name: 'Email' }).fill(QA_EMAIL);
  await page.getByRole('textbox', { name: 'Password' }).fill(QA_PASSWORD);
  await page.locator('form').evaluate(f => f.requestSubmit());
  await page.waitForURL(url => !url.pathname.includes('/login'), {
    timeout: 20000,
  });
  pass(`Login (${QA_EMAIL})`);
}

async function openSection(page, section) {
  const tab = page.getByRole('tab', { name: section.label }).first();
  await tab.waitFor({ state: 'visible', timeout: 10000 });
  await tab.click();
  await page.waitForTimeout(800);
}

async function assertSectionGrid(page, section) {
  const slug = section.id;
  const grid = page.locator('.combat-grid-host');
  const gridVisible = await grid.isVisible().catch(() => false);
  if (!gridVisible) {
    fail(`${slug}: grid host`, 'combat-grid-host not visible');
    await page.screenshot({
      path: `${OUT_DIR}/${slug}-missing-grid.png`,
      fullPage: true,
    });
    return;
  }

  const panelCount = await page.locator('.combat-grid-panel').count();
  if (panelCount < section.minPanels) {
    fail(
      `${slug}: panels`,
      `expected ≥${section.minPanels}, found ${panelCount}`
    );
  } else {
    pass(`${slug}: ${panelCount} panels`);
  }

  const emptyPanels = await page.evaluate(() => {
    const panels = [...document.querySelectorAll('.combat-grid-panel')];
    return panels.filter(p => {
      const body = p.querySelector('.combat-grid-panel-body');
      return !body || body.textContent?.trim().length === 0;
    }).length;
  });
  if (emptyPanels > 0) {
    fail(`${slug}: empty panel bodies`, `${emptyPanels} empty`);
  }

  await page.screenshot({
    path: `${OUT_DIR}/${slug}.png`,
    fullPage: true,
  });
}

async function testSidebarCollapse(page) {
  await openSection(page, { id: 'combat', label: /Combat/i });
  const collapseBtn = page.getByRole('button', {
    name: /hide sheet sections/i,
  });
  if (!(await collapseBtn.isVisible().catch(() => false))) {
    fail('sidebar collapse', 'collapse button missing');
    return;
  }

  const gridBefore = await page.locator('.character-sheet-content').boundingBox();
  await collapseBtn.click();
  await page.waitForFunction(() =>
    document
      .querySelector('.character-sheet-split')
      ?.classList.contains('character-sheet-split--collapsed')
  );
  const gridAfter = await page.locator('.character-sheet-content').boundingBox();

  if (!gridBefore || !gridAfter) {
    fail('sidebar collapse', 'could not measure grid');
    return;
  }

  if (gridAfter.width <= gridBefore.width) {
    fail(
      'sidebar collapse width',
      `grid did not expand (${Math.round(gridBefore.width)} → ${Math.round(gridAfter.width)}px)`
    );
  } else {
    pass(
      `sidebar collapse expands grid (${Math.round(gridBefore.width)} → ${Math.round(gridAfter.width)}px)`
    );
  }

  await page.screenshot({
    path: `${OUT_DIR}/sidebar-collapsed.png`,
    fullPage: true,
  });

  await page.locator('[aria-label="Show sheet sections"]').click();
  await page.waitForFunction(
    () =>
      !document
        .querySelector('.character-sheet-split')
        ?.classList.contains('character-sheet-split--collapsed')
  );
}

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1400, height: 900 } });

try {
  await login(page);
  await page.goto(`${BASE}${CHARACTER_PATH}?tab=combat`, {
    waitUntil: 'networkidle',
  });
  await page.waitForTimeout(1500);
  pass('Character sheet loads');

  for (const section of SECTIONS) {
    await openSection(page, section);
    await assertSectionGrid(page, section);
  }

  await testSidebarCollapse(page);
} catch (err) {
  fail('Unexpected', err instanceof Error ? err.message : String(err));
  await page.screenshot({ path: `${OUT_DIR}/error.png`, fullPage: true }).catch(() => {});
} finally {
  await browser.close();
}

const failed = results.filter(r => !r.ok);
console.log(`\nScreenshots: ${OUT_DIR}`);
console.log(`${results.length - failed.length}/${results.length} checks passed`);
process.exit(failed.length ? 1 : 0);
