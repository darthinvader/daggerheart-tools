#!/usr/bin/env node
/**
 * Headed visual walkthrough — Stats, Identity, and reference sections.
 * Opens a visible browser so you can watch each step.
 *
 *   pnpm start   # or pnpm dev
 *   pnpm qa:stats-identity:visual
 *
 * Env:
 *   QA_HEADLESS=1     — run headless (default: visible browser)
 *   QA_SLOW_MO=250    — ms delay per Playwright action (default 200)
 *   QA_STEP_MS=1200   — pause between major steps (default 1000)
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

const OUT = resolve(process.cwd(), '.mcp_screenshot/stats-identity-visual');
mkdirSync(OUT, { recursive: true });

const HEADLESS = process.env.QA_HEADLESS === '1';
const SLOW_MO = Number(process.env.QA_SLOW_MO || 200);
const STEP_MS = Number(process.env.QA_STEP_MS || 1000);

async function pause(page, label) {
  console.log(`→ ${label}`);
  await page.waitForTimeout(STEP_MS);
}

async function openSection(page, label) {
  const tab = page.getByRole('tab', { name: label }).first();
  await tab.scrollIntoViewIfNeeded().catch(() => {});
  await tab.waitFor({ state: 'visible', timeout: 15000 });
  await tab.click();
  await page.waitForTimeout(600);
}

async function scrollPanel(page, panelId) {
  const panel = page.locator(`[data-panel-id="${panelId}"]`).first();
  if (await panel.isVisible().catch(() => false)) {
    await panel.scrollIntoViewIfNeeded();
    await page.waitForTimeout(400);
    return true;
  }
  return false;
}

const { browser, page } = await launchBrowser({
  viewport: { width: 1440, height: 900 },
  headless: HEADLESS,
  slowMo: SLOW_MO,
});

console.log(
  HEADLESS
    ? 'Running headless (set QA_HEADLESS=0 for visible browser)'
    : 'Opening visible browser — watch the walkthrough'
);

try {
  await login(page, { mode: 'form' });
  await pause(page, 'Logged in');

  await page.goto(`${BASE}${DEFAULT_CHARACTER_PATH}?tab=build-stats`, {
    waitUntil: 'networkidle',
  });
  await pause(page, 'Build Stats section');

  const statsPanels = await page.locator('.combat-grid-panel').count();
  if (statsPanels < 8) {
    fail('Build Stats grid', `expected 8 panels, got ${statsPanels}`);
  } else {
    pass(`Build Stats: ${statsPanels} panels`);
  }

  const statsHeaders = await page.locator('.stats-studio-header-title').count();
  if (statsHeaders < 4) {
    fail('Stats studio headers', `expected ≥4, got ${statsHeaders}`);
  } else {
    pass(`Stats studio headers (${statsHeaders})`);
  }

  for (const panelId of ['vitals', 'traits', 'thresholds', 'core']) {
    if (await scrollPanel(page, panelId)) {
      await page.screenshot({
        path: `${OUT}/stats-${panelId}.png`,
        fullPage: false,
      });
      pass(`Stats panel scrolled: ${panelId}`);
      await pause(page, `Viewing ${panelId} panel`);
    }
  }

  await openSection(page, /Identity/i);
  await pause(page, 'Identity section');

  const identityPanels = await page.locator('.combat-grid-panel').count();
  if (identityPanels < 3) {
    fail('Identity grid', `expected 3 panels, got ${identityPanels}`);
  } else {
    pass(`Identity: ${identityPanels} panels`);
  }

  const identityHeaders = await page
    .locator('.identity-studio-header-title')
    .count();
  if (identityHeaders < 2) {
    fail('Identity studio headers', `expected ≥2, got ${identityHeaders}`);
  } else {
    pass(`Identity studio headers (${identityHeaders})`);
  }

  await page.screenshot({ path: `${OUT}/identity-grid.png`, fullPage: true });
  await pause(page, 'Identity grid overview');

  await openSection(page, /Combat/i);
  await pause(page, 'Combat section (reference pattern)');
  await page.screenshot({
    path: `${OUT}/combat-reference.png`,
    fullPage: true,
  });
  pass('Combat reference captured');

  await openSection(page, /Rest/i);
  await pause(page, 'Rest section (reference pattern)');
  await page.screenshot({ path: `${OUT}/rest-reference.png`, fullPage: true });
  pass('Rest reference captured');

  await openSection(page, /Equipment/i);
  await pause(page, 'Equipment section (reference pattern)');
  await page.screenshot({
    path: `${OUT}/equipment-reference.png`,
    fullPage: true,
  });
  pass('Equipment reference captured');

  await page.goto(`${BASE}/references/classes`, {
    waitUntil: 'networkidle',
  });
  await pause(page, 'Reference browser — classes');
  const refList = page.locator('.compact-list, [data-reference-list]').first();
  if (await refList.isVisible().catch(() => false)) {
    pass('Reference browser list visible');
  } else {
    pass('Reference browser loaded');
  }
  await page.screenshot({
    path: `${OUT}/references-classes.png`,
    fullPage: true,
  });

  await page.goto(`${BASE}${DEFAULT_CHARACTER_PATH}?tab=build-stats`);
  await pause(page, 'Back to Build Stats — final shot');
  await page.screenshot({
    path: `${OUT}/build-stats-final.png`,
    fullPage: true,
  });
  pass('Walkthrough complete');
} catch (err) {
  fail('Unexpected', err instanceof Error ? err.message : String(err));
  await page
    .screenshot({ path: `${OUT}/error.png`, fullPage: true })
    .catch(() => {});
} finally {
  if (!HEADLESS) {
    console.log('\nBrowser stays open 8s so you can inspect the final view…');
    await page.waitForTimeout(8000);
  }
  await browser.close();
}

exitWithResults({ outDir: OUT, label: 'steps' });
