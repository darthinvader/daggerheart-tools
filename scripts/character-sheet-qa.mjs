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

import { mkdirSync } from 'fs';
import { resolve } from 'path';

import {
  BASE,
  exitWithResults,
  fail,
  getResults,
  launchBrowser,
  login,
  pass,
} from './qa/_bootstrap.mjs';

const MAX_CHARACTERS = Number(process.env.QA_MAX_CHARACTERS || 4);
const OUT_DIR = resolve(process.cwd(), '.mcp_screenshot/character-qa');

mkdirSync(OUT_DIR, { recursive: true });

async function openCombatSection(page) {
  if (
    await page
      .locator('.combat-grid-host')
      .isVisible()
      .catch(() => false)
  ) {
    return true;
  }

  const combatTab = page.getByRole('tab', { name: /Combat/i }).first();
  if (await combatTab.isVisible().catch(() => false)) {
    await combatTab.click();
    await page.waitForTimeout(600);
    return await page
      .locator('.combat-grid-host')
      .isVisible()
      .catch(() => false);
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
  const hasCustomizer = await page.evaluate(
    () =>
      !!document.querySelector('button[aria-label="Customize character sheet"]')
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

  const vitals = page.locator('[data-panel-id="vitals"]');
  const box = await vitals.boundingBox().catch(() => null);
  if (!box || box.width < 80) {
    fail(
      `${slug}: combat grid`,
      `vitals panel too narrow (${box?.width ?? 0}px)`
    );
  } else {
    pass(`${slug}: combat grid vitals width ${Math.round(box.width)}px`);
  }

  await page.screenshot({
    path: `${OUT_DIR}/${slug}-combat-grid.png`,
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

const { browser, page } = await launchBrowser();

try {
  await login(page, {
    mode: 'dev-or-signin',
    screenshotPath: `${OUT_DIR}/01-login.png`,
  });

  await page.goto(`${BASE}/character`, { waitUntil: 'networkidle' });
  await page.screenshot({
    path: `${OUT_DIR}/02-character-list.png`,
    fullPage: true,
  });
  pass('Character list loads');

  const links = page.locator(
    'a[href*="/character/"]:not([href*="/character/new"])'
  );
  const count = await links.count();
  let hrefs = [];
  if (count === 0) {
    const newBtn = page.getByRole('link', { name: /new character/i }).first();
    if (await newBtn.isVisible().catch(() => false)) {
      await newBtn.click();
      await page.waitForURL(/\/character\/new/);
      const modeSelect = page.getByRole('heading', {
        name: /Create New Character/i,
      });
      if (await modeSelect.isVisible().catch(() => false)) {
        pass('New character mode-select opens (no existing characters)');
      } else {
        fail('Characters', 'Mode-select page did not render');
      }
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
      await page.screenshot({
        path: `${OUT_DIR}/mobile-sheet.png`,
        fullPage: true,
      });
      pass('Mobile viewport sheet');
    }
  }
} catch (err) {
  if (!getResults().some(r => !r.ok)) {
    fail('Unexpected error', err instanceof Error ? err.message : String(err));
  }
  await page
    .screenshot({ path: `${OUT_DIR}/error.png`, fullPage: true })
    .catch(() => {});
} finally {
  await browser.close();
}

exitWithResults({ outDir: OUT_DIR });
