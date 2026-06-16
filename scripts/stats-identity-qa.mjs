#!/usr/bin/env node
/**
 * Stats + Identity studio interaction smoke (production-like server).
 *
 *   pnpm start   # or pnpm preview:build
 *   node ./scripts/stats-identity-qa.mjs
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

const OUT = resolve(process.cwd(), '.mcp_screenshot/stats-identity-qa');
mkdirSync(OUT, { recursive: true });

async function openSection(page, label) {
  const tab = page.getByRole('tab', { name: label }).first();
  await tab.waitFor({ state: 'visible', timeout: 10000 });
  await tab.click();
  await page.waitForTimeout(900);
}

const { browser, page } = await launchBrowser({
  viewport: { width: 1440, height: 900 },
});

try {
  await login(page, { mode: 'form' });
  await page.goto(`${BASE}${DEFAULT_CHARACTER_PATH}?tab=build-stats`, {
    waitUntil: 'networkidle',
  });
  await page.waitForTimeout(1200);

  const statsPanels = await page.locator('.combat-grid-panel').count();
  if (statsPanels < 6) {
    fail('stats panel count', `expected ≥6, got ${statsPanels}`);
  } else {
    pass(`stats grid: ${statsPanels} panels`);
  }

  const studioHeaders = await page
    .locator('.stats-studio-header-title')
    .count();
  if (studioHeaders < 3) {
    fail('stats studio headers', `expected ≥3 visible, got ${studioHeaders}`);
  } else {
    pass(`stats studio headers visible (${studioHeaders})`);
  }

  const autoChips = page.locator('.stats-auto-chip').first();
  if (await autoChips.isVisible().catch(() => false)) {
    pass('vitals auto toggles render');
  } else {
    fail('vitals auto toggles', 'stats-auto-chip not found');
  }

  const stepper = page
    .locator('[data-panel-id="vitals"] .combat-inline-stepper')
    .first();
  if (await stepper.isVisible().catch(() => false)) {
    const valueEl = stepper.locator('.combat-inline-stepper-value');
    const before = await valueEl.textContent();
    const decrease = stepper.locator('button[aria-label="Decrease"]');
    const increase = stepper.locator('button[aria-label="Increase"]');
    if (await decrease.isEnabled().catch(() => false)) {
      await decrease.click();
    } else if (await increase.isEnabled().catch(() => false)) {
      await increase.click();
    } else {
      fail('vitals stepper', 'both buttons disabled');
    }
    await page.waitForTimeout(300);
    const after = await valueEl.textContent();
    if (before === after) {
      fail('vitals stepper', 'value did not change');
    } else {
      pass(`vitals stepper (${before} → ${after})`);
    }
  } else {
    fail('vitals stepper', 'combat-inline-stepper not found in vitals');
  }

  await page
    .locator('[data-panel-id="traits"]')
    .scrollIntoViewIfNeeded()
    .catch(() => {});
  await page.waitForTimeout(400);
  const srdDetail = page
    .locator('.combat-chip-detail', { hasText: 'SRD spread' })
    .first();
  const srdReset = page
    .locator('.combat-chip-label', { hasText: 'Reset SRD' })
    .first();
  if (
    (await srdDetail.isVisible().catch(() => false)) ||
    (await srdReset.isVisible().catch(() => false))
  ) {
    pass('traits SRD controls');
  } else {
    fail(
      'traits SRD chip',
      'Reset SRD / SRD spread chip not visible (level > 1 hides them?)'
    );
  }

  await page.screenshot({ path: `${OUT}/build-stats.png`, fullPage: true });

  await openSection(page, /Identity/i);
  const identityPanels = await page.locator('.combat-grid-panel').count();
  if (identityPanels < 2) {
    fail('identity panels', `expected ≥2, got ${identityPanels}`);
  } else {
    pass(`identity grid: ${identityPanels} panels`);
  }

  const identityHeaders = await page
    .locator('.identity-studio-header-title')
    .count();
  if (identityHeaders < 1) {
    fail('identity studio headers', 'none visible');
  } else {
    pass(`identity studio headers (${identityHeaders})`);
  }

  const nameInput = page.locator('#name').first();
  if (await nameInput.isVisible().catch(() => false)) {
    await nameInput.fill('QA Stats Hero');
    await page.waitForTimeout(600);
    pass('identity live-save name field');
  } else {
    fail('identity profile', '#name input missing');
  }

  await page.screenshot({ path: `${OUT}/identity.png`, fullPage: true });
} catch (err) {
  fail('Unexpected', err instanceof Error ? err.message : String(err));
  await page
    .screenshot({ path: `${OUT}/error.png`, fullPage: true })
    .catch(() => {});
} finally {
  await browser.close();
}

exitWithResults({ outDir: OUT });
