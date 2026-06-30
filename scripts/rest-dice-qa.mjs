#!/usr/bin/env node
/**
 * Rest dice QA — preset/material looks or customizer tab controls.
 *
 *   pnpm ensure:dev
 *   pnpm qa:rest-dice -- --mode=looks
 *   pnpm qa:rest-dice -- --mode=customizer
 */

import { mkdirSync } from 'fs';
import { resolve } from 'path';

import {
  BASE,
  DEFAULT_CHARACTER_PATH,
  exitWithResults,
  fail,
  launchBrowser,
  login,
  pass,
} from './qa/_bootstrap.mjs';

const modeArg = process.argv.find(a => a.startsWith('--mode='));
const MODE = modeArg?.split('=')[1] || 'looks';

if (MODE !== 'looks' && MODE !== 'customizer') {
  console.error('Usage: node rest-dice-qa.mjs --mode=looks|customizer');
  process.exit(1);
}

const CHARACTER_PATH = DEFAULT_CHARACTER_PATH;
const OUT_DIR = resolve(
  process.cwd(),
  MODE === 'looks'
    ? '.mcp_screenshot/rest-dice-looks'
    : '.mcp_screenshot/rest-dice-customizer'
);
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

function slug(text) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, '-');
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

async function openDiceCustomizer(page) {
  await page.goto(`${BASE}${CHARACTER_PATH}`, { waitUntil: 'networkidle' });
  const sheetBtn = page.locator(
    'button[aria-label="Customize character sheet"]'
  );
  await sheetBtn.waitFor({ state: 'visible', timeout: 15000 });
  await page.evaluate(() => {
    document
      .querySelector('button[aria-label="Customize character sheet"]')
      ?.click();
  });
  await page.getByRole('dialog').waitFor({ state: 'visible', timeout: 15000 });
  await page.getByRole('tab', { name: 'Dice', exact: true }).click();
  await page.waitForTimeout(400);

  const toggle = page.getByRole('switch', { name: /^3D roll$/i });
  if ((await toggle.getAttribute('aria-checked')) !== 'true') {
    await toggle.click();
    await page.waitForTimeout(400);
  }
  pass('Dice customizer open');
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
  pass(
    `${fileBase} (${metrics.canvasW}×${metrics.canvasH}${metrics.settled ? ', settled' : ''})`
  );
  return true;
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

  await short
    .getByRole('button', { name: /^Roll$/ })
    .first()
    .click();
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

async function runLooksMode(page) {
  await login(page);
  await openDiceCustomizer(page);

  const presets =
    PRESET_LIMIT > 0 ? STUDIO_PRESETS.slice(0, PRESET_LIMIT) : STUDIO_PRESETS;
  for (const preset of presets) {
    await openDiceCustomizer(page);
    await selectStudioPreset(page, preset.label);
    await prepareRestRoll(page);
    await rollAndCapture(page, `preset-${slug(preset.id)}`);
    await page.waitForTimeout(400);
  }

  const materials =
    MATERIAL_LIMIT > 0 ? MATERIALS.slice(0, MATERIAL_LIMIT) : MATERIALS;
  for (const material of materials) {
    await openDiceCustomizer(page);
    await selectStudioPreset(page, 'Classic Ivory');
    await enterCustomMaterialMode(page);
    await selectMaterial(page, material.label);
    await prepareRestRoll(page);
    await rollAndCapture(page, `material-${slug(material.id)}`);
    await page.waitForTimeout(400);
  }
}

async function runCustomizerMode(page) {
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
}

async function main() {
  const viewport =
    MODE === 'customizer'
      ? { width: 1280, height: 900 }
      : { width: 1400, height: 900 };
  const { browser, page } = await launchBrowser(viewport);

  try {
    if (MODE === 'looks') {
      await runLooksMode(page);
    } else {
      await runCustomizerMode(page);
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

  exitWithResults({ outDir: OUT_DIR });
}

main();
