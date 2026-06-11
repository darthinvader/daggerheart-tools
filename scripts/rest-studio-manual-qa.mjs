#!/usr/bin/env node
/**
 * Manual-style responsive QA for Rest Studio — viewport + panel resize.
 *
 *   pnpm ensure:dev
 *   node ./scripts/rest-studio-manual-qa.mjs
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
const OUT_DIR = resolve(process.cwd(), '.mcp_screenshot/rest-manual-qa');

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

async function openRestDesktop(page) {
  await page.setViewportSize({ width: 1400, height: 900 });
  await page.goto(`${BASE}${CHARACTER_PATH}`, { waitUntil: 'networkidle' });
  await page.getByRole('tab', { name: /Rest/i }).first().click();
  await page.waitForTimeout(1200);
  const shortPanel = page.locator('[data-panel-id="short-rest"]');
  await shortPanel.waitFor({ state: 'visible', timeout: 15000 });
  pass('Rest section open (desktop)');
}

async function readShortRestLayout(page) {
  return page.evaluate(() => {
    const panel = document.querySelector('[data-panel-id="short-rest"]');
    const shell = panel?.querySelector('.combat-cell-shell');
    const measure = panel?.querySelector('.rest-studio-measure');
    const studio = panel?.querySelector('.rest-studio');
    const shellRect = shell?.getBoundingClientRect();
    const classes = studio?.className ?? '';
    let tier = 'unknown';
    if (classes.includes('rest-studio-sliver')) tier = 'sliver';
    else if (classes.includes('rest-studio-compact')) tier = 'compact';
    else if (classes.includes('rest-studio-expansive')) tier = 'expansive';
    else if (classes.includes('rest-studio-standard')) tier = 'standard';
    return {
      tier,
      dataLayout: measure?.getAttribute('data-rest-layout'),
      shellW: shellRect ? Math.round(shellRect.width) : 0,
      shellH: shellRect ? Math.round(shellRect.height) : 0,
      hasSplit: !!panel?.querySelector('.rest-studio-split'),
      moveDensity: panel?.querySelector('.rest-studio-moves-icons')
        ? 'icons'
        : panel?.querySelector('.rest-studio-moves-cards')
          ? 'cards'
          : panel?.querySelector('.rest-studio-moves-tiles')
            ? 'tiles'
            : 'none',
    };
  });
}

async function screenshot(page, name) {
  await page.screenshot({
    path: `${OUT_DIR}/${name}.png`,
    fullPage: false,
  });
}

async function resizeShortRestPanel(page, deltaX, deltaY) {
  const panel = page.locator('[data-panel-id="short-rest"]');
  const handle = panel.locator('.react-resizable-handle-se').first();
  if (!(await handle.isVisible().catch(() => false))) {
    return false;
  }
  const box = await handle.boundingBox();
  if (!box) return false;
  const startX = box.x + box.width / 2;
  const startY = box.y + box.height / 2;
  await page.mouse.move(startX, startY);
  await page.mouse.down();
  await page.mouse.move(startX + deltaX, startY + deltaY, { steps: 12 });
  await page.mouse.up();
  await page.waitForTimeout(800);
  return true;
}

async function testViewportWidths(page) {
  for (const width of [1400, 1100]) {
    await page.setViewportSize({ width, height: 900 });
    await page.waitForTimeout(600);
    const info = await readShortRestLayout(page);
    await screenshot(page, `viewport-${width}`);
    pass(`Viewport ${width}px → ${info.tier} (${info.shellW}×${info.shellH}, moves: ${info.moveDensity})`);
  }
  await page.setViewportSize({ width: 900, height: 900 });
  await page.waitForTimeout(600);
  const narrow = await readShortRestLayout(page);
  if (narrow.shellW === 0) {
    pass('Viewport 900px → mobile layout (desktop grid hidden)');
  } else {
    pass(`Viewport 900px → ${narrow.tier} (${narrow.shellW}×${narrow.shellH})`);
  }
}

async function testPanelResize(page) {
  await page.setViewportSize({ width: 1400, height: 900 });
  await page.getByRole('tab', { name: /Rest/i }).first().click();
  await page.waitForTimeout(800);

  const sizes = [
    { dx: -220, dy: -180, label: 'shrink-small' },
    { dx: -120, dy: -80, label: 'shrink-medium' },
    { dx: 180, dy: 120, label: 'grow-large' },
  ];

  for (const { dx, dy, label } of sizes) {
    const ok = await resizeShortRestPanel(page, dx, dy);
    if (!ok) {
      fail(`Resize ${label}`, 'resize handle not found');
      continue;
    }
    const info = await readShortRestLayout(page);
    await screenshot(page, `resize-${label}-${info.tier}`);
    pass(`Resize ${label} → ${info.tier} (${info.shellW}×${info.shellH})`);
  }
}

async function openRestMobile(page) {
  await page.goto(`${BASE}${CHARACTER_PATH}?tab=rest`, {
    waitUntil: 'networkidle',
  });
}

async function testMobileFlow(page) {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`${BASE}${CHARACTER_PATH}`, { waitUntil: 'networkidle' });
  await openRestMobile(page);
  await page.waitForTimeout(1000);

  const flow = await page.evaluate(() =>
    [...document.querySelectorAll('.rest-studio-measure-flow')].map(el => ({
      layout: el.getAttribute('data-rest-layout'),
      tier: el.querySelector('.rest-studio')?.className.match(
        /rest-studio-(sliver|compact|standard|expansive)/
      )?.[1],
      hasSplit: !!el.querySelector('.rest-studio-split'),
    }))
  );

  await screenshot(page, 'mobile-flow');
  await page.screenshot({
    path: `${OUT_DIR}/mobile-flow-full.png`,
    fullPage: true,
  });

  for (const [i, entry] of flow.entries()) {
    if (entry.layout !== 'compact' || entry.hasSplit) {
      fail(`Mobile panel ${i}`, JSON.stringify(entry));
    } else {
      pass(`Mobile panel ${i}: compact, no split`);
    }
  }
}

async function testInteractions(page) {
  await page.setViewportSize({ width: 1400, height: 900 });
  await page.goto(`${BASE}${CHARACTER_PATH}`, { waitUntil: 'networkidle' });
  await page.getByRole('tab', { name: /Rest/i }).first().click();
  await page.waitForTimeout(800);

  const short = page.locator('[data-panel-id="short-rest"]');
  await short
    .locator('.rest-studio-move')
    .filter({ hasText: 'Tend to Wounds' })
    .click();
  await short
    .locator('.rest-studio-move')
    .filter({ hasText: 'Clear Stress' })
    .click();
  await page.waitForTimeout(400);

  const slot = short.locator('.rest-studio-slot-filled').first();
  await slot.hover();
  await page.waitForTimeout(200);
  const clearVisible = await short
    .locator('.rest-studio-slot-clear')
    .first()
    .isVisible();
  if (clearVisible) pass('Clear button visible on slot hover');
  else fail('Clear on hover', 'button not visible');

  const rollBtn = short.getByRole('button', { name: /Roll/i }).first();
  if (await rollBtn.isVisible().catch(() => false)) {
    await rollBtn.scrollIntoViewIfNeeded();
    await rollBtn.click({ force: true });
    await page.waitForTimeout(500);
    pass('Dice roll clicked after 2 moves');
  }

  await screenshot(page, 'interaction-filled');
}

async function main() {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();

  try {
    await login(page);
    await openRestDesktop(page);
    await testViewportWidths(page);
    await testPanelResize(page);
    await testMobileFlow(page);
    await testInteractions(page);
  } catch (err) {
    fail('Manual QA', err instanceof Error ? err.message : String(err));
    await page.screenshot({
      path: `${OUT_DIR}/error.png`,
      fullPage: true,
    });
  } finally {
    await browser.close();
  }

  const failed = results.filter(r => !r.ok);
  console.log(`\n${results.length - failed.length}/${results.length} passed`);
  console.log(`Screenshots: ${OUT_DIR}`);
  if (failed.length) process.exit(1);
}

main();
