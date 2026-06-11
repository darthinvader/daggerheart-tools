#!/usr/bin/env node
/**
 * Visual QA for rest dice presets + materials (qa@daggerheart.local).
 *
 *   pnpm ensure:dev
 *   node ./scripts/rest-dice-looks-qa.mjs
 *
 * Screenshots land in .mcp_screenshot/rest-dice-looks/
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
const OUT_DIR = resolve(process.cwd(), '.mcp_screenshot/rest-dice-looks');
const SETTLE_MS = Number(process.env.QA_DICE_SETTLE_MS || 6500);
const PRESET_LIMIT = Number(process.env.QA_DICE_PRESET_LIMIT || 0);
const MATERIAL_LIMIT = Number(process.env.QA_DICE_MATERIAL_LIMIT || 0);

mkdirSync(OUT_DIR, { recursive: true });

const STUDIO_PRESETS = [
  { id: 'larian-gold', label: 'Golden Engraved' },
  { id: 'obsidian-gold', label: 'Obsidian & Gold' },
  { id: 'hope', label: 'Hope' },
  { id: 'fear', label: 'Fear' },
  { id: 'astral-sea', label: 'Astral Sea' },
  { id: 'frost-crystal', label: 'Frost Crystal' },
  { id: 'ember', label: 'Ember' },
  { id: 'radiant-ivory', label: 'Radiant Ivory' },
  { id: 'arcane-marble', label: 'Arcane Marble' },
  { id: 'stained-glass', label: 'Stained Glass' },
  { id: 'dragon-forge', label: 'Dragon Forge' },
  { id: 'blood-ruby', label: 'Blood Ruby' },
  { id: 'classic-ivory', label: 'Classic Ivory' },
  { id: 'glitter-party', label: 'Glitter Party' },
  { id: 'prism-pop', label: 'Rainbow Prism' },
  { id: 'disco-stars', label: 'Disco Stars' },
];

const MATERIALS = [
  { id: 'plastic', label: 'Plastic' },
  { id: 'metal', label: 'Metal' },
  { id: 'wood', label: 'Wood' },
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

function slug(text) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, '-');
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

async function openDiceCustomizer(page) {
  await page.goto(`${BASE}${CHARACTER_PATH}`, { waitUntil: 'networkidle' });
  const sheetBtn = page.locator('button[aria-label="Customize character sheet"]');
  await sheetBtn.waitFor({ state: 'visible', timeout: 15000 });
  await page.evaluate(() => {
    document
      .querySelector('button[aria-label="Customize character sheet"]')
      ?.click();
  });
  await page
    .getByRole('dialog')
    .waitFor({ state: 'visible', timeout: 15000 });
  await page.getByRole('tab', { name: 'Dice', exact: true }).click();
  await page.waitForTimeout(400);

  const toggle = page.getByRole('switch', { name: /^3D roll$/i });
  if ((await toggle.getAttribute('aria-checked')) !== 'true') {
    await toggle.click();
    await page.waitForTimeout(400);
  }
  pass('Dice customizer open');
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

async function selectStudioPreset(page, label) {
  const trigger = animationCard(page).getByRole('combobox').first();
  await trigger.click();
  await page.getByRole('option', { name: label, exact: true }).click();
  await page.waitForTimeout(600);
}

async function selectCustomMix(page) {
  const trigger = animationCard(page).getByRole('combobox').first();
  await trigger.click();
  await page.getByRole('option', { name: 'Custom mix', exact: true }).click();
  await page.waitForTimeout(600);
}

/** Custom mix exposes theme + material pickers. */
async function enterCustomMaterialMode(page) {
  await selectCustomMix(page);
  await customColorsCard(page)
    .getByRole('combobox')
    .nth(1)
    .waitFor({ state: 'visible', timeout: 8000 });
}

async function selectMaterial(page, label) {
  const materialTrigger = customColorsCard(page).getByRole('combobox').nth(1);
  await materialTrigger.click();
  await page.getByRole('option', { name: label, exact: true }).click();
  await page.waitForTimeout(600);
}

async function prepareRestRoll(page) {
  await page.keyboard.press('Escape').catch(() => undefined);
  await page.waitForTimeout(200);
  await page.getByRole('tab', { name: /Rest/i }).first().click();
  await page.waitForTimeout(500);

  const short = page.locator('[data-panel-id="short-rest"]').first();
  await short.waitFor({ state: 'visible', timeout: 15000 });

  for (const name of ['Tend to Wounds', 'Clear Stress']) {
    await short
      .locator('.rest-studio-move')
      .filter({ hasText: name })
      .first()
      .click();
    await page.waitForTimeout(150);
  }
}

async function rollAndCapture(page, fileBase) {
  const short = page.locator('[data-panel-id="short-rest"]').first();
  const rollBtn = short.getByRole('button', { name: /^Roll$/ }).first();
  await rollBtn.scrollIntoViewIfNeeded();
  await rollBtn.click({ force: true });

  const stage = page.locator('#rest-dice-stage.rest-dice-stage--visible');
  try {
    await stage.waitFor({ state: 'visible', timeout: 12000 });
  } catch {
    fail(fileBase, 'dice stage never became visible');
    return false;
  }

  await page.waitForTimeout(SETTLE_MS);

  const metrics = await page.evaluate(() => {
    const stageEl = document.getElementById('rest-dice-stage');
    const canvas = stageEl?.querySelector('canvas');
    const rect = canvas?.getBoundingClientRect();
    return {
      settled: stageEl?.classList.contains('rest-dice-stage--settled') ?? false,
      canvasW: rect ? Math.round(rect.width) : 0,
      canvasH: rect ? Math.round(rect.height) : 0,
    };
  });

  if (metrics.canvasW < 100 || metrics.canvasH < 100) {
    fail(fileBase, `canvas too small (${metrics.canvasW}×${metrics.canvasH})`);
    return false;
  }

  await stage.screenshot({ path: `${OUT_DIR}/${fileBase}.png` });
  pass(`${fileBase} (${metrics.canvasW}×${metrics.canvasH}${metrics.settled ? ', settled' : ''})`);
  return true;
}

async function main() {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1400, height: 900 } });

  try {
    await login(page);
    await openDiceCustomizer(page);

    const presets = PRESET_LIMIT > 0 ? STUDIO_PRESETS.slice(0, PRESET_LIMIT) : STUDIO_PRESETS;
    for (const preset of presets) {
      await openDiceCustomizer(page);
      await selectStudioPreset(page, preset.label);
      await prepareRestRoll(page);
      await rollAndCapture(page, `preset-${slug(preset.id)}`);
      await page.waitForTimeout(400);
    }

    const materials = MATERIAL_LIMIT > 0 ? MATERIALS.slice(0, MATERIAL_LIMIT) : MATERIALS;
    for (const material of materials) {
      await openDiceCustomizer(page);
      await selectStudioPreset(page, 'Classic Ivory');
      await enterCustomMaterialMode(page);
      await selectMaterial(page, material.label);
      await prepareRestRoll(page);
      await rollAndCapture(page, `material-${slug(material.id)}`);
      await page.waitForTimeout(400);
    }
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
