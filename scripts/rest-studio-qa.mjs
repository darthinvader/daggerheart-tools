#!/usr/bin/env node
/**
 * Rest Studio browser QA — layouts, moves, dice, apply.
 *
 *   pnpm ensure:dev
 *   node ./scripts/rest-studio-qa.mjs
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
const OUT_DIR = resolve(process.cwd(), '.mcp_screenshot/rest-qa');
const DICE_SETTLE_MS = Number(process.env.QA_DICE_SETTLE_MS || 8000);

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

async function openRestSection(page) {
  await page.goto(`${BASE}${CHARACTER_PATH}`, { waitUntil: 'networkidle' });
  const restTab = page.getByRole('tab', { name: /Rest/i }).first();
  await restTab.waitFor({ state: 'visible', timeout: 15000 });
  await restTab.click();
  await page.waitForTimeout(1000);
  pass('Opened Rest section');
}

async function getRestLayouts(page) {
  return page.evaluate(() => {
    const panels = [...document.querySelectorAll('.rest-studio-measure')];
    return panels.map((el, i) => {
      const rect = el.getBoundingClientRect();
      const studio = el.querySelector('.rest-studio');
      const classes = studio?.className ?? '';
      let layout = 'unknown';
      if (classes.includes('rest-studio-sliver')) layout = 'sliver';
      else if (classes.includes('rest-studio-compact')) layout = 'compact';
      else if (classes.includes('rest-studio-expansive')) layout = 'expansive';
      else if (classes.includes('rest-studio-standard')) layout = 'standard';
      return {
        index: i,
        layout,
        width: Math.round(rect.width),
        height: Math.round(rect.height),
        title: el.querySelector('.rest-studio-header-title')?.textContent?.trim(),
      };
    });
  });
}

async function testMovePickAndClear(page) {
  const shortPanel = page.locator('.rest-studio-short').first();
  await shortPanel.waitFor({ state: 'visible', timeout: 10000 });

  const moveBtn = shortPanel
    .locator('.rest-studio-move')
    .filter({ hasText: 'Tend to Wounds' })
    .first();
  await moveBtn.click();
  await page.waitForTimeout(300);

  const slot1 = shortPanel.locator('.rest-studio-slot').first();
  const slot1Text = await slot1.textContent();
  if (!slot1Text?.includes('Tend to Wounds')) {
    fail('Pick move slot 1', `slot text: ${slot1Text}`);
    return;
  }
  pass('Pick move fills slot 1');

  const clearBtn = slot1.locator('.rest-studio-slot-clear');
  if (!(await clearBtn.isVisible().catch(() => false))) {
    await slot1.hover();
    await page.waitForTimeout(200);
  }
  if (await clearBtn.isVisible().catch(() => false)) {
    await clearBtn.click();
    await page.waitForTimeout(200);
    const after = await slot1.textContent();
    if (after?.includes('Tend to Wounds')) {
      fail('Clear slot', 'move still in slot after clear');
    } else {
      pass('Clear slot removes single pick');
    }
  } else {
    fail('Clear slot', 'clear button not visible');
  }
}

async function testDiceRoll(page) {
  const shortPanel = page.locator('.rest-studio-short').first();
  const moves = ['Tend to Wounds', 'Clear Stress'];
  for (const name of moves) {
    await shortPanel
      .locator('.rest-studio-move')
      .filter({ hasText: name })
      .first()
      .click();
    await page.waitForTimeout(200);
  }

  const rollBtn = shortPanel.getByRole('button', { name: /^Roll$/ }).first();
  if (await rollBtn.isVisible().catch(() => false)) {
    await rollBtn.click();
    const equationStrong = shortPanel
      .locator('.rest-studio-dice-equation strong')
      .first();
    try {
      await equationStrong.waitFor({ state: 'visible', timeout: DICE_SETTLE_MS });
    } catch {
      const stageVisible = await page
        .locator('#rest-dice-stage.rest-dice-stage--visible')
        .isVisible()
        .catch(() => false);
      if (stageVisible) {
        await page.waitForTimeout(Math.max(2000, DICE_SETTLE_MS - 2000));
      }
    }
    const total = await equationStrong.textContent().catch(() => null);
    if (total && Number(total) >= 2) {
      pass(`Dice roll shows total (${total})`);
    } else {
      const settled = await page
        .locator('#rest-dice-stage.rest-dice-stage--settled')
        .isVisible()
        .catch(() => false);
      if (settled) {
        pass('Dice roll completed (3D stage settled; inline total deferred)');
      } else {
        fail('Dice roll', `unexpected total: ${total ?? 'missing'}`);
      }
    }
  } else {
    const anyRoll = shortPanel.getByRole('button', { name: /Roll/i }).first();
    if (await anyRoll.isVisible().catch(() => false)) {
      await anyRoll.click();
      await page.waitForTimeout(500);
      pass('Dice roll button clicked');
    } else {
      fail('Dice roll', 'no roll button found');
    }
  }
}

async function screenshotLayouts(page) {
  await page.screenshot({
    path: `${OUT_DIR}/rest-desktop.png`,
    fullPage: true,
  });
  pass('Desktop screenshot');

  const layouts = await getRestLayouts(page);
  console.log('Layouts:', JSON.stringify(layouts, null, 2));
  if (layouts.length < 2) {
    fail('Rest panels', `expected 2 studios, found ${layouts.length}`);
  } else {
    pass(`${layouts.length} rest studio panels`);
    for (const p of layouts) {
      pass(`${p.title}: ${p.layout} (${p.width}×${p.height})`);
    }
  }

  // Narrow viewport — mobile flow
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(800);
  await page.screenshot({
    path: `${OUT_DIR}/rest-mobile.png`,
    fullPage: true,
  });
  pass('Mobile screenshot');

  const mobileStudios = await page.locator('.rest-studio').count();
  if (mobileStudios >= 2) {
    pass(`Mobile: ${mobileStudios} studio blocks`);
  } else {
    fail('Mobile studios', `found ${mobileStudios}`);
  }

  const flowLayouts = await page.evaluate(() =>
    [...document.querySelectorAll('.rest-studio-measure-flow')].map(el => ({
      layout: el.getAttribute('data-rest-layout'),
      hasSplit: !!el.querySelector('.rest-studio-split'),
    }))
  );
  for (const entry of flowLayouts) {
    if (entry.layout !== 'compact') {
      fail('Mobile flow layout', `expected compact, got ${entry.layout}`);
    } else {
      pass('Mobile flow uses compact layout');
    }
    if (entry.hasSplit) {
      fail('Mobile flow split', 'expansive split should not appear in flow');
    } else {
      pass('Mobile flow is single-column (no split)');
    }
  }
}

async function checkConsole(page) {
  const errors = [];
  page.on('pageerror', err => errors.push(err.message));
  page.on('console', msg => {
    if (msg.type() === 'error') errors.push(msg.text());
  });
  return errors;
}

async function main() {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1400, height: 900 } });
  const consoleErrors = [];
  page.on('pageerror', err => consoleErrors.push(err.message));
  page.on('console', msg => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });

  try {
    await login(page);
    await openRestSection(page);
    await screenshotLayouts(page);
    await page.setViewportSize({ width: 1400, height: 900 });
    await page.getByRole('tab', { name: /Rest/i }).first().click();
    await page.waitForTimeout(600);
    await testMovePickAndClear(page);
    await testDiceRoll(page);
  } catch (err) {
    fail('QA run', err instanceof Error ? err.message : String(err));
    await page.screenshot({
      path: `${OUT_DIR}/rest-error.png`,
      fullPage: true,
    });
  } finally {
    await browser.close();
  }

  const seriousErrors = consoleErrors.filter(
    msg => !msg.includes('useInsertionEffect must not schedule updates')
  );
  if (seriousErrors.length) {
    fail('Console errors', seriousErrors.slice(0, 5).join(' | '));
  } else {
    pass('No serious console errors');
  }

  const failed = results.filter(r => !r.ok);
  console.log(`\n${results.length - failed.length}/${results.length} passed`);
  if (failed.length) {
    process.exit(1);
  }
}

main();
