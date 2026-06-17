#!/usr/bin/env node
/**
 * Domain cards — one browser session, mock auth (no login), branching visual QA.
 *
 *   pnpm ensure:dev
 *   pnpm qa:domain-cards:visual
 *
 * Env:
 *   QA_HEADLESS=1       — headless (default: visible)
 *   QA_SLOW_MO=120       — Playwright slowMo
 *   QA_CONTINUE=1       — keep running after a failed branch
 */

import { mkdirSync, writeFileSync } from 'fs';
import { resolve } from 'path';

import {
  exitWithResults,
  fail,
  launchBrowser,
  pass,
} from './qa/_bootstrap.mjs';
import {
  gotoMockSheetTab,
  MOCK_CHAR_ID,
  setupMockSheetAuth,
} from './qa/mock-sheet-auth.mjs';

const OUT = resolve(process.cwd(), '.mcp_screenshot/domain-cards-visual');
mkdirSync(OUT, { recursive: true });

const HEADLESS = process.env.QA_HEADLESS === '1';
const SLOW_MO = Number(process.env.QA_SLOW_MO || 120);
const CONTINUE = process.env.QA_CONTINUE === '1';

const report = {
  startedAt: new Date().toISOString(),
  screenshots: [],
  notes: [],
};

function note(text) {
  report.notes.push(text);
  console.log(`• ${text}`);
}

function slug(name) {
  return name
    .replace(/[^a-z0-9]+/gi, '-')
    .replace(/^-|-$/g, '')
    .toLowerCase();
}

async function snap(page, name) {
  const file = `${OUT}/${name}.png`;
  await page.screenshot({ path: file, fullPage: false });
  report.screenshots.push(file);
  return file;
}

async function snapFull(page, name) {
  const file = `${OUT}/${name}.png`;
  await page.screenshot({ path: file, fullPage: true });
  report.screenshots.push(file);
  return file;
}

/**
 * Run a QA branch; returns false when the step fails (optionally aborts).
 * @param {string} name
 * @param {(page: import('playwright').Page) => Promise<void>} fn
 * @param {import('playwright').Page} page
 */
async function branch(name, fn, page) {
  try {
    await fn(page);
    pass(name);
    return true;
  } catch (err) {
    const detail = err instanceof Error ? err.message : String(err);
    fail(name, detail);
    await snap(page, `fail-${slug(name)}`).catch(() => {});
    if (!CONTINUE) throw err;
    note(`Continuing after failure: ${name}`);
    return false;
  }
}

async function countActiveCards(page) {
  return page
    .locator('.domain-active-panel .domain-loadout-card')
    .count()
    .catch(() => 0);
}

async function getActiveBadgeText(page) {
  const stepperBadge = page.locator('.domain-loadout-slots-count').first();
  if (await stepperBadge.isVisible().catch(() => false)) {
    return (await stepperBadge.textContent())?.trim() ?? '';
  }
  const badge = page
    .locator('.domain-loadout-read')
    .getByText(/\d+\/\d+/)
    .first();
  if (await badge.isVisible().catch(() => false)) {
    return (await badge.textContent())?.trim() ?? '';
  }
  const stats = page
    .locator('.sheet-loadout-meta, .domain-loadout-read')
    .first();
  return (await stats.textContent())?.trim() ?? '';
}

const ACTIVE_PICKER = '.domain-active-panel .heritage-pick-shell';

/** Tap catalog tile → read full card → confirm via choose bar. */
async function choosePickerCard(page, panelSelector, index) {
  const pickerCards = page.locator(`${panelSelector} .heritage-pick-tile`);
  await pickerCards.nth(index).click();
  await page.waitForTimeout(350);
  const detailBody = page
    .locator(`${panelSelector} .heritage-pick-detail-body`)
    .first();
  if (!(await detailBody.isVisible().catch(() => false))) {
    throw new Error('expected picker detail view after tile tap');
  }
  const blurb = page.locator(`${panelSelector} .stats-heritage-blurb`).first();
  if (!(await blurb.isVisible().catch(() => false))) {
    throw new Error('expected full card description in picker detail');
  }
  const panelRoot = panelSelector.replace(/\s+\.heritage-pick-shell$/, '');
  const chooseBar = page
    .locator(`${panelRoot} .heritage-pick-choose-bar`)
    .first();
  await chooseBar.waitFor({ state: 'visible', timeout: 5000 });
  if (await chooseBar.isDisabled()) {
    const back = page.locator(`${panelRoot} .gear-bazaar-focus-back`).first();
    if (await back.isVisible().catch(() => false)) {
      await back.click();
      await page.waitForTimeout(200);
    }
    return false;
  }
  await chooseBar.click();
  await page.waitForTimeout(250);
  return true;
}

const { browser, page } = await launchBrowser({
  viewport: { width: 1440, height: 900 },
  headless: HEADLESS,
  slowMo: SLOW_MO,
});

console.log(
  HEADLESS
    ? 'Domain cards QA (headless, mock auth — no login)'
    : 'Domain cards QA — visible browser, mock auth only'
);

try {
  await setupMockSheetAuth(page);
  pass('Mock auth wired');

  await branch(
    'Open domain section',
    async p => {
      await gotoMockSheetTab(p, 'domain');
      await p
        .getByRole('tab', { name: /Domain/i })
        .first()
        .waitFor({
          state: 'visible',
          timeout: 20000,
        });
      await snapFull(p, '01-domain-section');
    },
    page
  );

  await branch(
    'View mode — studio chrome',
    async p => {
      const headers = await p.locator('.domain-studio-header-title').count();
      if (headers < 1) {
        throw new Error(`expected domain studio header, got ${headers}`);
      }
      const readShell = p.locator('.stats-heritage-summary-btn').first();
      if (!(await readShell.isVisible().catch(() => false))) {
        throw new Error('read shell (.stats-heritage-summary-btn) not visible');
      }
      const editBtn = p.getByRole('button', { name: /Edit loadout/i }).first();
      if (!(await editBtn.isVisible().catch(() => false))) {
        throw new Error('Edit loadout button not in header');
      }
      note(`View baseline badge/stats: ${await getActiveBadgeText(p)}`);
      await snap(p, '02-view-read-mode');
    },
    page
  );

  let cardsBefore = 0;
  await branch(
    'Enter edit mode',
    async p => {
      cardsBefore = await p
        .locator('.domain-loadout-read [class*="domain-card"]')
        .count()
        .catch(() => 0);
      await p
        .getByRole('button', { name: /Edit loadout/i })
        .first()
        .click();
      await p.waitForTimeout(600);
      const frame = p
        .locator('.gear-bazaar-focus-frame, .heritage-pick-shell')
        .first();
      if (!(await frame.isVisible().catch(() => false))) {
        throw new Error('inline edit frame not visible after Edit loadout');
      }
      const editRoot = p
        .locator('.domain-active-panel .heritage-pick-shell')
        .first();
      const customTab = editRoot.getByRole('button', { name: /^Custom$/i });
      const homebrewTab = editRoot.getByRole('button', { name: /^Homebrew$/i });
      if (await customTab.isVisible().catch(() => false)) {
        throw new Error('Custom tab should be hidden in vanilla edit');
      }
      if (await homebrewTab.isVisible().catch(() => false)) {
        throw new Error('Homebrew tab should be hidden in vanilla edit');
      }
      const filters = editRoot.locator('.domain-loadout-picker-filters');
      if (!(await filters.isVisible().catch(() => false))) {
        throw new Error('picker filters not visible in edit mode');
      }
      if (
        !(await editRoot
          .getByText(/^Class$/i)
          .isVisible()
          .catch(() => false))
      ) {
        throw new Error('class domain filter label missing');
      }
      if (
        !(await editRoot
          .getByText(/^Level$/i)
          .isVisible()
          .catch(() => false))
      ) {
        throw new Error('level filter chips missing');
      }
      const maxStepper = editRoot.locator('.domain-loadout-slots-bar').first();
      if (!(await maxStepper.isVisible().catch(() => false))) {
        throw new Error('active slot max stepper missing in edit picker');
      }
      await snap(p, '03-edit-empty');
    },
    page
  );

  let addedCount = 0;
  await branch(
    'Add a few domain cards',
    async p => {
      const pickerCards = p.locator(`${ACTIVE_PICKER} .heritage-pick-tile`);
      await pickerCards.first().waitFor({ state: 'visible', timeout: 15000 });
      const total = await pickerCards.count();
      if (total < 3) throw new Error(`expected ≥3 picker cards, got ${total}`);

      for (let i = 0; i < Math.min(3, total); i++) {
        const added = await choosePickerCard(p, ACTIVE_PICKER, i);
        if (added) addedCount++;
      }
      note(`Added ${addedCount} cards via detail choose bar`);
      await snap(p, '04-edit-few-cards');
    },
    page
  );

  await branch(
    'Save edit → view updates',
    async p => {
      await p
        .getByRole('button', { name: /^Save$/i })
        .first()
        .click();
      await p.waitForTimeout(800);
      const readShell = p.locator('.stats-heritage-summary-btn').first();
      if (!(await readShell.isVisible().catch(() => false))) {
        throw new Error('expected read view after save');
      }
      const editFrame = p.locator('.gear-bazaar-focus-frame').first();
      if (await editFrame.isVisible().catch(() => false)) {
        throw new Error('edit frame still visible after save');
      }
      const activeRows = await p
        .locator('.domain-active-panel .domain-loadout-card')
        .count();
      if (addedCount > 0 && activeRows === 0) {
        throw new Error(
          `view should show ${addedCount} active card rows after save (got ${activeRows})`
        );
      }
      const toolbarCount = await getActiveBadgeText(p);
      note(`View after save — slots: ${toolbarCount}`);
      await snap(p, '05-view-after-few');
    },
    page
  );

  await branch(
    'Add many cards in second edit pass',
    async p => {
      await p
        .getByRole('button', { name: /Edit loadout/i })
        .first()
        .click();
      await p.waitForTimeout(500);
      const pickerCards = p.locator(`${ACTIVE_PICKER} .heritage-pick-tile`);
      const total = await pickerCards.count();
      let clicks = 0;
      for (let i = 0; i < total && clicks < 8; i++) {
        const card = pickerCards.nth(i);
        const pressed = await card.getAttribute('aria-pressed');
        if (pressed === 'true') continue;
        const added = await choosePickerCard(p, ACTIVE_PICKER, i);
        if (!added) break;
        clicks++;
      }
      note(`Second pass added ${clicks} additional cards via detail view`);
      await snap(p, '06-edit-many-cards');
      await p
        .getByRole('button', { name: /^Save$/i })
        .first()
        .click();
      await p.waitForTimeout(800);
      await snap(p, '07-view-after-many');
    },
    page
  );

  await branch(
    'Cancel discards draft',
    async p => {
      await p
        .getByRole('button', { name: /Edit loadout/i })
        .first()
        .click();
      await p.waitForTimeout(400);
      const pickerCards = p.locator(`${ACTIVE_PICKER} .heritage-pick-tile`);
      const totalCards = await pickerCards.count();
      for (let i = 0; i < totalCards; i++) {
        const card = pickerCards.nth(i);
        if ((await card.getAttribute('aria-pressed')) !== 'true') {
          await choosePickerCard(p, ACTIVE_PICKER, i);
          break;
        }
      }
      await p
        .getByRole('button', { name: /^Cancel$/i })
        .first()
        .click();
      await p.waitForTimeout(600);
      if (
        await p
          .locator('.gear-bazaar-focus-frame')
          .first()
          .isVisible()
          .catch(() => false)
      ) {
        throw new Error('edit frame should close on cancel');
      }
      await snap(p, '08-view-after-cancel');
    },
    page
  );

  await branch(
    'Vault edit mode opens picker',
    async p => {
      const editVault = p.getByRole('button', { name: /Edit vault/i }).first();
      if (!(await editVault.isVisible().catch(() => false))) {
        throw new Error('Edit vault button not visible');
      }
      await editVault.click();
      await p.waitForTimeout(500);
      const frame = p
        .locator('.domain-vault-panel .heritage-pick-shell')
        .first();
      if (!(await frame.isVisible().catch(() => false))) {
        throw new Error('vault edit picker not visible');
      }
      await snap(p, '09-vault-edit-mode');
      await p
        .getByRole('button', { name: /^Cancel$/i })
        .first()
        .click();
      await p.waitForTimeout(400);
    },
    page
  );

  await branch(
    'Card detail shows full description',
    async p => {
      const firstRow = p
        .locator('.domain-active-panel .domain-loadout-row')
        .first();
      if (!(await firstRow.isVisible().catch(() => false))) {
        throw new Error('expected at least one domain card row in read view');
      }
      await firstRow.click();
      await p.waitForTimeout(300);
      const detail = p
        .locator('.domain-active-panel .stats-heritage-blurb')
        .first();
      if (!(await detail.isVisible().catch(() => false))) {
        throw new Error(
          'expected expanded card description (.stats-heritage-blurb)'
        );
      }
      const text = (await detail.textContent())?.trim() ?? '';
      if (text.length < 20) {
        throw new Error(`card description too short: ${text.slice(0, 40)}`);
      }
      await snap(p, '10-card-detail-read');
    },
    page
  );

  await branch(
    'Vault panel read view',
    async p => {
      const vaultPanel = p.locator('.domain-vault-panel').first();
      if (await vaultPanel.isVisible().catch(() => false)) {
        await vaultPanel.scrollIntoViewIfNeeded();
        await snap(p, '11-vault-panel-read');
      } else {
        note('Vault panel not in grid layout — skipping vault screenshot');
      }
    },
    page
  );

  await branch(
    'Read shell shows edit affordance',
    async p => {
      const hint = p
        .locator('.domain-active-panel .stats-heritage-summary-hint')
        .first();
      if (!(await hint.isVisible().catch(() => false))) {
        throw new Error('read shell should show Edit hint');
      }
      await snap(p, '12-read-shell-affordance');
    },
    page
  );

  await snapFull(page, '13-final-domain-section');
  pass('Domain cards visual walkthrough complete');
} catch (err) {
  fail('Run aborted', err instanceof Error ? err.message : String(err));
  await snap(page, 'error-final').catch(() => {});
} finally {
  writeFileSync(
    `${OUT}/report.json`,
    JSON.stringify({ ...report, finishedAt: new Date().toISOString() }, null, 2)
  );
  if (!HEADLESS) {
    console.log('\nBrowser open 6s for manual inspection…');
    await page.waitForTimeout(6000);
  }
  await browser.close();
}

exitWithResults({ outDir: OUT, label: 'branches' });
