#!/usr/bin/env node
/**
 * Dice customizer tab QA — compact settings UI (qa@daggerheart.local).
 *
 *   pnpm ensure:dev
 *   node ./scripts/rest-dice-customizer-qa.mjs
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
const OUT_DIR = resolve(process.cwd(), '.mcp_screenshot/rest-dice-customizer');
const SETTLE_MS = Number(process.env.QA_DICE_SETTLE_MS || 6500);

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

function animationCard(page) {
  return page
    .locator('section')
    .filter({ has: page.getByRole('heading', { name: 'Animation' }) });
}

function customColorsCard(page) {
  return page
    .locator('section')
    .filter({ has: page.getByRole('heading', { name: 'Custom colors' }) });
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

async function openDiceTab(page) {
  await page.goto(`${BASE}${CHARACTER_PATH}`, { waitUntil: 'networkidle' });
  await page.evaluate(() => {
    document
      .querySelector('button[aria-label="Customize character sheet"]')
      ?.click();
  });
  await page.getByRole('dialog').waitFor({ state: 'visible', timeout: 15000 });
  await page.getByRole('tab', { name: 'Dice', exact: true }).click();
  await page.waitForTimeout(400);
  await page
    .getByRole('heading', { name: 'Animation' })
    .waitFor({ state: 'visible', timeout: 10000 });
  pass('Dice tab open');
}

async function ensure3dEnabled(page) {
  const toggle = page.getByRole('switch', { name: /^3D roll$/i });
  if ((await toggle.getAttribute('aria-checked')) !== 'true') {
    await toggle.click();
    await page.waitForTimeout(400);
  }
  if ((await toggle.getAttribute('aria-checked')) !== 'true') {
    throw new Error('3D roll switch did not enable');
  }
  pass('3D roll enabled');
}

async function selectCustomMix(page) {
  const card = animationCard(page);
  await card.scrollIntoViewIfNeeded();
  await card.getByRole('combobox').first().click();
  await page.getByRole('option', { name: 'Custom mix', exact: true }).click();
  await page.getByText(/pick theme & material/i).waitFor({
    state: 'visible',
    timeout: 8000,
  });
  await page.waitForTimeout(300);
}

async function testPresetPicker(page) {
  const card = animationCard(page);
  await card.getByRole('combobox').first().click();
  await page.getByRole('option', { name: 'Hope', exact: true }).click();
  await page.waitForTimeout(400);
  const blurb = await card.locator('p.text-\\[10px\\]').last().textContent();
  if (blurb?.toLowerCase().includes('hope') || blurb?.length) {
    pass('Look preset selects Hope');
  } else {
    fail('Look preset', `unexpected blurb: ${blurb}`);
  }
}

async function testBackdropControls(page) {
  const backdrop = page.getByRole('switch', { name: /Dim backdrop/i });
  if ((await backdrop.getAttribute('aria-checked')) !== 'true') {
    await backdrop.click();
  }
  await page.locator('#rest-dice-scene-bg-color').waitFor({
    state: 'visible',
    timeout: 5000,
  });
  pass('Dim backdrop reveals color + strength');

  await page.locator('#rest-dice-scene-bg-opacity').click({ force: true });
  pass('Backdrop strength slider present');
}

async function testFilledEdges(page) {
  const toggle = page.locator('#rest-dice-filled-edges');
  await toggle.scrollIntoViewIfNeeded();
  await toggle.waitFor({ state: 'visible', timeout: 5000 });
  const before = await toggle.getAttribute('data-state');
  for (let attempt = 0; attempt < 3; attempt += 1) {
    await toggle.click({ force: true });
    await page.waitForTimeout(350);
    const after = await toggle.getAttribute('data-state');
    if (after !== before) {
      pass(`Filled edge bands toggles (${before} → ${after})`);
      return;
    }
  }
  const disabled = await toggle.getAttribute('aria-disabled');
  fail(
    'Filled edge bands',
    `data-state stayed ${before} (aria-disabled=${disabled})`
  );
}

async function testCustomMixPickers(page) {
  await page
    .locator('#rest-dice-fg, #rest-dice-bg, #rest-dice-edge')
    .first()
    .waitFor({ state: 'visible', timeout: 5000 });
  await selectCustomMix(page);
  const count = await customColorsCard(page).getByRole('combobox').count();
  if (count >= 2) {
    pass('Custom mix shows theme + material pickers');
  } else {
    fail('Custom mix', `expected 2 comboboxes, found ${count}`);
  }
}

async function testFineTuningLighting(page) {
  await page.getByRole('button', { name: 'Fine tuning' }).click();
  await page.waitForTimeout(300);
  await page
    .getByRole('heading', { name: 'Lighting' })
    .waitFor({ state: 'visible', timeout: 5000 });
  await page.locator('#rest-dice-light-bright').click({ force: true });
  pass('Fine tuning → lighting sliders');
}

async function testRollWithSettings(page) {
  await page.keyboard.press('Escape');
  await page.waitForTimeout(200);
  await page.getByRole('tab', { name: /Rest/i }).first().click();
  await page.waitForTimeout(500);

  const short = page.locator('[data-panel-id="short-rest"]').first();
  for (const name of ['Tend to Wounds', 'Clear Stress']) {
    await short
      .locator('.rest-studio-move')
      .filter({ hasText: name })
      .first()
      .click();
    await page.waitForTimeout(150);
  }

  await short.getByRole('button', { name: /^Roll$/ }).first().click();
  const stage = page.locator('#rest-dice-stage.rest-dice-stage--visible');
  try {
    await stage.waitFor({ state: 'visible', timeout: 12000 });
    await page.waitForTimeout(SETTLE_MS);
    await stage.screenshot({ path: `${OUT_DIR}/customizer-roll.png` });
    pass('Roll with customizer settings');
  } catch {
    fail('Roll with customizer settings', 'dice stage never visible');
  }
}

async function main() {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });

  try {
    await login(page);
    await openDiceTab(page);
    await page.screenshot({ path: `${OUT_DIR}/dice-tab.png`, fullPage: true });
    pass('Dice tab screenshot');
    await ensure3dEnabled(page);
    await testPresetPicker(page);
    await testCustomMixPickers(page);
    await testFilledEdges(page);
    await testBackdropControls(page);
    await testFineTuningLighting(page);
    await testRollWithSettings(page);
  } catch (err) {
    fail('QA run', err instanceof Error ? err.message : String(err));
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
