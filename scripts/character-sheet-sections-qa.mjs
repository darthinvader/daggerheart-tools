#!/usr/bin/env node
/**
 * Full character sheet section QA — every desktop grid section + sidebar collapse.
 *
 *   pnpm ensure:dev
 *   pnpm qa:character-sheet:sections
 *
 * Credentials (Supabase dev user):
 *   QA_EMAIL=qa@daggerheart.local QA_PASSWORD='QaTestPass123!'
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

const CHARACTER_PATH = DEFAULT_CHARACTER_PATH;
const OUT_DIR = resolve(process.cwd(), '.mcp_screenshot/section-qa');

mkdirSync(OUT_DIR, { recursive: true });

const SECTIONS = [
  { id: 'combat', label: /Combat/i, minPanels: 4 },
  { id: 'rest', label: /Rest/i, minPanels: 1 },
  { id: 'equipment', label: /Equipment/i, minPanels: 2 },
  { id: 'build-stats', label: /Stats/i, minPanels: 5 },
  { id: 'identity', label: /Identity/i, minPanels: 2 },
  { id: 'features', label: /Features/i, minPanels: 3 },
  { id: 'domain', label: /Domain Cards/i, minPanels: 1 },
  { id: 'level', label: /Level/i, minPanels: 2 },
  { id: 'actions', label: /Actions/i, minPanels: 1 },
  { id: 'notes', label: /Notes/i, minPanels: 3 },
];

async function openSection(page, section) {
  const tab = page.getByRole('tab', { name: section.label }).first();
  await tab.waitFor({ state: 'visible', timeout: 10000 });
  await tab.click();
  const root = page.locator(`.sheet-section-grid-${section.id}`);
  await root.waitFor({ state: 'visible', timeout: 12000 });
  await page.waitForTimeout(400);
}

async function assertSectionGrid(page, section) {
  const slug = section.id;
  const result = await page.evaluate(
    ({ id }) => {
      const root = document.querySelector(`.sheet-section-grid-${id}`);
      if (!root) return { ok: false, panelCount: 0, emptyPanels: 0 };
      const panels = [...root.querySelectorAll('.combat-grid-panel')];
      const emptyPanels = panels.filter(p => {
        const body = p.querySelector('.combat-grid-panel-body');
        return !body?.textContent?.trim();
      }).length;
      return { ok: true, panelCount: panels.length, emptyPanels };
    },
    { id: section.id }
  );

  if (!result.ok) {
    fail(`${slug}: grid`, 'section root missing');
    await page.screenshot({
      path: `${OUT_DIR}/${slug}-missing-grid.png`,
      fullPage: true,
    });
    return;
  }

  if (result.panelCount < section.minPanels) {
    fail(
      `${slug}: panels`,
      `expected ≥${section.minPanels}, found ${result.panelCount}`
    );
  } else {
    pass(`${slug}: ${result.panelCount} panels`);
  }

  if (result.emptyPanels > 0) {
    fail(`${slug}: empty panel bodies`, `${result.emptyPanels} empty`);
  }

  await page.screenshot({
    path: `${OUT_DIR}/${slug}.png`,
    fullPage: true,
  });
}

async function testSidebarCollapse(page) {
  await openSection(page, { id: 'combat', label: /Combat/i });
  const collapseBtn = page.getByRole('button', {
    name: /hide sheet sections/i,
  });
  if (!(await collapseBtn.isVisible().catch(() => false))) {
    fail('sidebar collapse', 'collapse button missing');
    return;
  }

  const gridBefore = await page
    .locator('.character-sheet-content')
    .boundingBox();
  await collapseBtn.click();
  await page.waitForFunction(() =>
    document
      .querySelector('.character-sheet-split')
      ?.classList.contains('character-sheet-split--collapsed')
  );
  const gridAfter = await page
    .locator('.character-sheet-content')
    .boundingBox();

  if (!gridBefore || !gridAfter) {
    fail('sidebar collapse', 'could not measure grid');
    return;
  }

  if (gridAfter.width <= gridBefore.width) {
    fail(
      'sidebar collapse width',
      `grid did not expand (${Math.round(gridBefore.width)} → ${Math.round(gridAfter.width)}px)`
    );
  } else {
    pass(
      `sidebar collapse expands grid (${Math.round(gridBefore.width)} → ${Math.round(gridAfter.width)}px)`
    );
  }

  await page.screenshot({
    path: `${OUT_DIR}/sidebar-collapsed.png`,
    fullPage: true,
  });

  await page.locator('[aria-label="Show sheet sections"]').click();
  await page.waitForFunction(
    () =>
      !document
        .querySelector('.character-sheet-split')
        ?.classList.contains('character-sheet-split--collapsed')
  );
}

const { browser, page } = await launchBrowser();

try {
  await login(page, { mode: 'form' });
  await page.goto(`${BASE}${CHARACTER_PATH}?tab=combat`, {
    waitUntil: 'networkidle',
  });
  await page.waitForTimeout(1500);
  pass('Character sheet loads');

  for (const section of SECTIONS) {
    await openSection(page, section);
    await assertSectionGrid(page, section);
  }

  await testSidebarCollapse(page);
} catch (err) {
  fail('Unexpected', err instanceof Error ? err.message : String(err));
  await page
    .screenshot({ path: `${OUT_DIR}/error.png`, fullPage: true })
    .catch(() => {});
} finally {
  await browser.close();
}

exitWithResults({ outDir: OUT_DIR });
