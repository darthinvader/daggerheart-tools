#!/usr/bin/env node
/**
 * Visual QA for the restyled homebrew section at 1920x1080.
 * Usage: node scripts/qa/homebrew-qa.mjs
 *
 * Covers: dashboard sidebar tabs, community tab (merged /homebrew/browse),
 * inline view panel, and the inline type editors on /homebrew/new.
 */
import { mkdirSync } from 'fs';
import { resolve } from 'path';

import {
  BASE,
  exitWithResults,
  fail,
  launchBrowser,
  login,
  pass,
} from './_bootstrap.mjs';

const OUT = resolve('visual-qa/homebrew-restyle');
mkdirSync(OUT, { recursive: true });

const { browser, page } = await launchBrowser({
  viewport: { width: 1920, height: 1080 },
});

async function shot(name) {
  await page.screenshot({ path: resolve(OUT, `${name}.png`) });
  pass(`screenshot: ${name}`);
}

/** Inline panels have no Escape handling — leave via their Back button. */
async function closePanel(testId) {
  const panel = page.getByTestId(testId);
  await panel.getByRole('button', { name: /^back/i }).first().click();
  await panel.waitFor({ state: 'hidden', timeout: 4000 }).catch(() => {});
}

try {
  await login(page, { mode: 'dev-or-signin' });

  // 1. Dashboard
  await page.goto(`${BASE}/homebrew/`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(800);
  await shot('01-dashboard');

  // 2. Collections tab
  const collectionsTab = page.getByRole('button', {
    name: /^collections/i,
  });
  if (await collectionsTab.isVisible().catch(() => false)) {
    await collectionsTab.click();
    await page.waitForTimeout(500);
    await shot('02-collections');
  } else {
    fail('collections tab', 'not visible');
  }

  // 3. Recycle bin tab
  const binTab = page.getByRole('button', { name: /^recycle/i });
  if (await binTab.isVisible().catch(() => false)) {
    await binTab.click();
    await page.waitForTimeout(500);
    await shot('03-recycle-bin');
  }

  // 3b. Shared-with-me tab
  const sharedTab = page.getByRole('button', { name: /^shared/i });
  if (await sharedTab.isVisible().catch(() => false)) {
    await sharedTab.click();
    await page.waitForTimeout(500);
    await shot('03b-shared-tab');
  } else {
    fail('shared tab', 'not visible');
  }

  // 4. Official tab on dashboard
  const officialTab = page.getByRole('button', { name: /^official/i });
  if (await officialTab.isVisible().catch(() => false)) {
    await officialTab.click();
    await page.waitForTimeout(1200);
    await shot('04-official-tab');
  }

  // 5. /homebrew/browse redirects into the community tab
  await page.goto(`${BASE}/homebrew/browse`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);
  if (page.url().includes('tab=community')) {
    pass('browse redirect → ?tab=community');
  } else {
    fail('browse redirect', `unexpected url: ${page.url()}`);
  }
  await shot('05-community');

  // 5b. Open a community card in the inline view panel.
  // The list defaults to the adversary category, which may be empty —
  // walk the category chips until one renders a card actions menu.
  const communityPanel = page.locator(
    '[data-slot="tabs-content"][data-state="active"]'
  );
  const CATEGORY_CHIPS = [
    'Adversaries',
    'Environments',
    'Classes',
    'Subclasses',
    'Ancestries',
    'Communities',
    'Domain Cards',
    'Equipment',
    'Items',
  ];
  let cardMenu = null;
  for (const chipName of CATEGORY_CHIPS) {
    const chip = communityPanel
      .getByRole('button', { name: new RegExp(`^${chipName}\\b`) })
      .first();
    if (!(await chip.isVisible().catch(() => false))) continue;
    await chip.click();
    await page.waitForTimeout(400);
    const menu = communityPanel.locator('button[aria-haspopup="menu"]').first();
    if (await menu.isVisible().catch(() => false)) {
      cardMenu = menu;
      break;
    }
  }
  if (cardMenu) {
    await cardMenu.click();
    const viewItem = page.getByRole('menuitem', { name: /^view$/i });
    if (await viewItem.isVisible().catch(() => false)) {
      await viewItem.click();
      const viewPanel = page.getByTestId('homebrew-view-panel');
      if (await viewPanel.isVisible({ timeout: 8000 }).catch(() => false)) {
        await page.waitForTimeout(600);
        await shot('05c-view-panel');
        await closePanel('homebrew-view-panel');
      } else {
        fail('view panel', 'did not open from community card');
      }
    } else {
      fail('view panel', 'View menu item not found');
    }
  } else {
    fail('view panel', 'no public items found in any category');
  }

  // 6. New page (type picker with guidance hints)
  await page.goto(`${BASE}/homebrew/new`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(800);
  await shot('06-new-picker');

  // 7. Open the adversary editor inline from the picker
  const editorPanel = page.getByTestId('homebrew-editor-panel');
  const adversaryCard = page
    .getByRole('button', { name: /^Adversary\b/ })
    .first();
  if (await adversaryCard.isVisible().catch(() => false)) {
    await adversaryCard.click();
    await editorPanel.waitFor({ state: 'visible', timeout: 8000 });
    await page.waitForTimeout(600);
    await shot('07-adversary-editor');

    // 8. Switch tier to 2 to surface the SRD baseline + lint output.
    // Combobox order in the editor: visibility, then Tier, then Role.
    const tierTrigger = editorPanel.getByRole('combobox').nth(1);
    if (await tierTrigger.isVisible().catch(() => false)) {
      await tierTrigger.click();
      await page.waitForTimeout(300);
      const tier2 = page.getByRole('option', { name: /tier 2/i }).first();
      if (await tier2.isVisible().catch(() => false)) {
        await tier2.click();
        await page.waitForTimeout(400);
      }
    }
    await shot('08-adversary-editor-tier2');
    await closePanel('homebrew-editor-panel');
  } else {
    fail('adversary editor', 'picker card not found');
  }

  // 9. Domain card editor
  const domainCard = page
    .getByRole('button', { name: /^Domain Card\b/ })
    .first();
  if (await domainCard.isVisible().catch(() => false)) {
    await domainCard.click();
    await editorPanel.waitFor({ state: 'visible', timeout: 8000 });
    await page.waitForTimeout(600);
    await shot('09-domain-card-editor');
    await closePanel('homebrew-editor-panel');
  }

  // 10. Ancestry editor (top/bottom feature guidance)
  const ancestryCard = page
    .getByRole('button', { name: /^Ancestry\b/ })
    .first();
  if (await ancestryCard.isVisible().catch(() => false)) {
    await ancestryCard.click();
    await editorPanel.waitFor({ state: 'visible', timeout: 8000 });
    await page.waitForTimeout(600);
    await shot('10-ancestry-editor');
    await closePanel('homebrew-editor-panel');
  }
} catch (err) {
  fail('homebrew QA run', err?.message ?? String(err));
  await shot('99-error-state').catch(() => {});
} finally {
  await browser.close();
}

exitWithResults({ outDir: OUT });
