#!/usr/bin/env node
/**
 * Downtime projects panel — responsive + overflow QA.
 *
 *   pnpm ensure:dev
 *   pnpm qa:downtime-projects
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
const OUT_DIR = resolve(process.cwd(), '.mcp_screenshot/downtime-qa');

mkdirSync(OUT_DIR, { recursive: true });

const VIEWPORTS = [
  { name: 'mobile', width: 390, height: 844 },
  { name: 'tablet', width: 768, height: 1024 },
  { name: 'desktop', width: 1280, height: 800 },
  { name: 'narrow-grid', width: 360, height: 640 },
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
  const devBtn = page.getByRole('button', { name: 'Dev quick login' });
  if (await devBtn.isVisible().catch(() => false)) {
    await devBtn.click();
  } else {
    await page.getByRole('textbox', { name: 'Email' }).fill(QA_EMAIL);
    await page.getByRole('textbox', { name: 'Password' }).fill(QA_PASSWORD);
    await page.locator('form').evaluate(f => f.requestSubmit());
  }
  await page.waitForURL(url => !url.pathname.includes('/login'), {
    timeout: 20000,
  });
  pass(`Login (${QA_EMAIL})`);
}

const REST_URL = `${CHARACTER_PATH}?tab=rest&zone=rest-downtime`;

async function openRestSection(page) {
  await page.goto(`${BASE}${REST_URL}`, { waitUntil: 'networkidle' });
  await page
    .getByRole('textbox', { name: 'New project name' })
    .first()
    .waitFor({ state: 'visible', timeout: 25000 });
  pass('Opened Rest section (URL)');
}

function downtimeHub(page) {
  const vp = page.viewportSize();
  if (vp && vp.width < 1024) {
    return page.locator('#rest-downtime .downtime-project-hub');
  }
  return page.locator('[data-panel-id="downtime"] .downtime-project-hub');
}

async function ensureDowntimeVisible(page) {
  const hub = downtimeHub(page);
  const visible = await hub.isVisible().catch(() => false);
  if (visible) return hub;

  const viewport = page.viewportSize();
  const isCompact = viewport && viewport.width < 1024;

  if (isCompact) {
    const zone = page.locator('#rest-downtime');
    await zone.scrollIntoViewIfNeeded();
    await page.waitForTimeout(300);
    return downtimeHub(page);
  }

  const shelvedBtn = page
    .locator('.combat-shelved-strip button, .combat-shelved-chip')
    .filter({ hasText: /Long-term projects|Project countdowns|downtime/i })
    .first();
  if (await shelvedBtn.isVisible().catch(() => false)) {
    await shelvedBtn.click();
    await page.waitForTimeout(400);
  }

  const gridCell = page.locator('[data-panel-id="downtime"]');
  await gridCell.scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);
  return downtimeHub(page);
}

async function assertNoHorizontalOverflow(page, label) {
  const overflow = await page.evaluate(() => {
    const hubs = [...document.querySelectorAll('.downtime-project-hub')].filter(
      el => el.getClientRects().length > 0
    );
    const el = hubs[0];
    if (!el) return { ok: false, reason: 'panel not found' };
    const docOverflow =
      document.documentElement.scrollWidth > window.innerWidth + 1;
    const panelOverflow = el.scrollWidth > el.clientWidth + 1;
    return {
      ok: !docOverflow && !panelOverflow,
      docOverflow,
      panelOverflow,
      scrollW: el.scrollWidth,
      clientW: el.clientWidth,
    };
  });
  if (!overflow.ok) {
    fail(
      `${label}: no horizontal overflow`,
      JSON.stringify(overflow)
    );
    return false;
  }
  pass(`${label}: no horizontal overflow`);
  return true;
}

async function testViewport(page, viewport) {
  await page.setViewportSize({
    width: viewport.width,
    height: viewport.height,
  });
  await openRestSection(page);

  const hub = await ensureDowntimeVisible(page);
  await hub.waitFor({ state: 'visible', timeout: 25000 });

  await hub.screenshot({
    path: resolve(OUT_DIR, `projects-${viewport.name}.png`),
  });
  pass(`${viewport.name}: screenshot saved`);

  await assertNoHorizontalOverflow(page, viewport.name);

  const addName = hub.getByRole('textbox', { name: 'New project name' });
  const projectName = `QA ${viewport.name} ${Date.now()}`;
  await addName.fill(projectName);
  await hub.getByRole('button', { name: 'Add', exact: true }).click();
  await page.waitForTimeout(300);

  const projectRow = hub
    .locator('.downtime-project-item')
    .filter({ hasText: projectName })
    .first();
  if (!(await projectRow.isVisible())) {
    fail(`${viewport.name}: project row after add`, 'row missing');
    return;
  }
  pass(`${viewport.name}: project row visible`);

  await projectRow.getByRole('button', { name: 'Advance one segment' }).click();
  await page.waitForTimeout(300);

  const progress = projectRow.locator('.downtime-project-item-count');
  const text = await progress.textContent();
  if (!text?.includes('1/')) {
    fail(`${viewport.name}: log +1 advances`, `progress="${text}"`);
  } else {
    pass(`${viewport.name}: log +1 advances (${text?.trim()})`);
  }

  await hub.screenshot({
    path: resolve(OUT_DIR, `projects-${viewport.name}-filled.png`),
  });

  await assertNoHorizontalOverflow(page, `${viewport.name} after interact`);

  await projectRow
    .getByRole('button', { name: new RegExp(`Remove ${projectName}`) })
    .click({ force: true });
  await page.waitForTimeout(200);
}

async function testMobileFlowDrawer(page) {
  await page.setViewportSize({ width: 390, height: 844 });
  await openRestSection(page);

  const hub = await ensureDowntimeVisible(page);
  if (await hub.isVisible().catch(() => false)) {
    await hub.screenshot({
      path: resolve(OUT_DIR, 'projects-mobile-flow.png'),
    });
    pass('mobile flow zone screenshot');
    await assertNoHorizontalOverflow(page, 'mobile flow');
  } else {
    fail('mobile flow zone', 'hub not visible');
  }
}

async function main() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();
  const page = await context.newPage();

  try {
    await login(page);

    for (const vp of VIEWPORTS) {
      await testViewport(page, vp);
    }

    await testMobileFlowDrawer(page);
  } finally {
    await browser.close();
  }

  const failed = results.filter(r => !r.ok);
  console.log(`\n${results.length - failed.length}/${results.length} passed`);
  if (failed.length > 0) {
    process.exit(1);
  }
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
