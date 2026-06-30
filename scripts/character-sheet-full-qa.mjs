#!/usr/bin/env node
/**
 * Full character sheet QA — one browser session, one login, all sections + notes subsections.
 *
 *   pnpm ensure:dev
 *   pnpm qa:character-sheet:full
 */

import { mkdirSync } from 'fs';
import { resolve } from 'path';

import { reportChecks } from './qa/batch-audit.mjs';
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
const OUT_DIR = resolve(process.cwd(), '.mcp_screenshot/full-qa');

mkdirSync(OUT_DIR, { recursive: true });

/** @type {{ id: string, label: RegExp, minPanels: number, signature: string }[]} */
const SECTIONS = [
  {
    id: 'combat',
    label: /Combat/i,
    minPanels: 4,
    signature: '[data-panel-id="vitals"]',
  },
  {
    id: 'rest',
    label: /Rest/i,
    minPanels: 3,
    signature: '.rest-studio',
  },
  {
    id: 'equipment',
    label: /Equipment/i,
    minPanels: 4,
    signature: '[data-panel-id="gold"]',
  },
  {
    id: 'build-stats',
    label: /Stats/i,
    minPanels: 5,
    signature: '[data-panel-id="traits"]',
  },
  {
    id: 'identity',
    label: /Identity/i,
    minPanels: 3,
    signature: '.identity-studio-profile',
  },
  {
    id: 'features',
    label: /Features/i,
    minPanels: 4,
    signature: '[data-panel-id="class"]',
  },
  {
    id: 'domain',
    label: /Domain Cards/i,
    minPanels: 2,
    signature: '.domain-studio',
  },
  {
    id: 'level',
    label: /Level/i,
    minPanels: 2,
    signature: '.level-studio',
  },
  {
    id: 'actions',
    label: /Actions/i,
    minPanels: 1,
    signature: '.actions-studio',
  },
  {
    id: 'notes',
    label: /Notes/i,
    minPanels: 3,
    signature: '.notes-studio-sessions',
  },
];

/**
 * @param {import('playwright').Page} page
 * @param {{ id: string, label: RegExp, signature: string }} section
 */
async function selectDesktopSection(page, section) {
  const tab = page.getByRole('tab', { name: section.label }).first();
  await tab.waitFor({ state: 'visible', timeout: 12000 });
  await tab.click();
  const root = page.locator(`.sheet-section-grid-${section.id}`);
  await root.waitFor({ state: 'visible', timeout: 12000 });
  await root.locator(section.signature).first().waitFor({
    state: 'visible',
    timeout: 12000,
  });
  await page.waitForTimeout(200);
}

/**
 * @param {import('playwright').Page} page
 * @param {{ minPanels: number, signature: string, id: string }} section
 */
async function auditSectionGrid(page, section) {
  const result = await page.evaluate(
    ({ minPanels, signature, id }) => {
      const checks = [];
      const add = (checkId, ok, detail = '') => {
        checks.push({ id: checkId, ok, detail });
      };

      const root = document.querySelector(`.sheet-section-grid-${id}`);
      add('section root', !!root);

      const panels = root
        ? [...root.querySelectorAll('.combat-grid-panel')]
        : [];
      add(
        `panels≥${minPanels}`,
        panels.length >= minPanels,
        `${panels.length} found`
      );

      const emptyPanels = panels.filter(p => {
        const body = p.querySelector('.combat-grid-panel-body');
        return !body?.textContent?.trim();
      }).length;
      add('panel bodies', emptyPanels === 0, `${emptyPanels} empty`);

      if (signature) {
        add(`signature ${signature}`, !!root?.querySelector(signature));
      }

      if (id === 'notes') {
        add('sessions studio', !!root?.querySelector('.notes-studio-sessions'));
        add('journal studio', !!root?.querySelector('.notes-studio-journal'));
        add('campaign studio', !!root?.querySelector('.notes-studio-campaign'));
        add(
          'split layouts',
          (root?.querySelectorAll('.notes-studio-split').length ?? 0) >= 2,
          `${root?.querySelectorAll('.notes-studio-split').length ?? 0} splits`
        );
        add('journal New', !!root?.querySelector('.notes-studio-new-note'));
        add('session New', !!root?.querySelector('.notes-studio-new-session'));
        add(
          'minimal headers',
          !root?.querySelector('.notes-studio .build-studio-header-blurb')
        );
        add(
          'campaign textarea',
          !!root?.querySelector(
            '.notes-studio-campaign textarea[aria-label="Campaign notes"]'
          )
        );
      }

      return checks;
    },
    {
      minPanels: section.minPanels,
      signature: section.signature,
      id: section.id,
    }
  );

  reportChecks(result, pass, fail, section.id);
}

/**
 * @param {import('playwright').Page} page
 */
async function exerciseNotesInteractions(page) {
  await page.locator('.notes-studio-new-note').click();
  const title = page.locator('#note-title');
  await title.waitFor({ state: 'visible', timeout: 8000 });
  const titleVal = await title.inputValue();
  if (titleVal.includes('New')) {
    pass('notes · journal New opens editor');
  } else {
    fail('notes · journal New opens editor', `title="${titleVal}"`);
  }

  const titleBox = await title.boundingBox();
  if (titleBox && titleBox.width >= 48) {
    pass('notes · journal title input width');
  } else {
    fail(
      'notes · journal title input width',
      `too narrow (${titleBox?.width ?? 0}px)`
    );
  }

  await page.locator('.notes-studio-new-session').click();
  await page
    .locator('#session-title')
    .waitFor({ state: 'visible', timeout: 8000 });
  pass('notes · session New opens editor');

  const campaign = page.locator(
    '.notes-studio-campaign textarea[aria-label="Campaign notes"]'
  );
  await campaign.scrollIntoViewIfNeeded();
  await campaign.click({ clickCount: 3 });
  await campaign.fill('QA hook line');
  await page.waitForTimeout(200);
  const campaignVal = await campaign.inputValue();
  if (campaignVal.includes('QA hook')) {
    pass('notes · campaign textarea edits');
  } else {
    fail(
      'notes · campaign textarea edits',
      `value="${campaignVal.slice(0, 40)}"`
    );
  }
}

/**
 * @param {import('playwright').Page} page
 */
async function auditNotesMobile(page) {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`${BASE}${CHARACTER_PATH}?tab=notes`, {
    waitUntil: 'domcontentloaded',
  });
  await page.waitForSelector('.sheet-flow-surface-build', { timeout: 15000 });
  await page.waitForTimeout(400);

  const checks = await page.evaluate(() => {
    const add = (id, ok, detail = '') => ({ id, ok, detail });
    return [
      add(
        'flow surface',
        !!document.querySelector('.sheet-flow-surface-build')
      ),
      add('session zone', !!document.querySelector('.notes-studio-sessions')),
      add('journal zone', !!document.querySelector('.notes-studio-journal')),
      add('campaign zone', !!document.querySelector('.notes-studio-campaign')),
      add(
        'mobile journal New',
        !!document.querySelector('.notes-studio-new-note')
      ),
    ];
  });

  reportChecks(checks, pass, fail, 'notes-mobile');
  await page.screenshot({
    path: `${OUT_DIR}/mobile-notes.png`,
    fullPage: true,
  });

  await page.setViewportSize({ width: 1400, height: 900 });
  await page.goto(`${BASE}${CHARACTER_PATH}?tab=notes`, {
    waitUntil: 'domcontentloaded',
  });
  await page.waitForSelector('.sheet-section-grid-notes', { timeout: 15000 });
}

/**
 * @param {import('playwright').Page} page
 */
async function testSidebarCollapse(page) {
  await selectDesktopSection(
    page,
    SECTIONS.find(s => s.id === 'combat') ?? SECTIONS[0]
  );
  const collapseBtn = page.getByRole('button', {
    name: /hide sheet sections/i,
  });
  if (!(await collapseBtn.isVisible().catch(() => false))) {
    fail('sidebar · collapse button', 'missing');
    return;
  }

  const before = await page.locator('.character-sheet-content').boundingBox();
  await collapseBtn.click();
  await page.waitForFunction(() =>
    document
      .querySelector('.character-sheet-split')
      ?.classList.contains('character-sheet-split--collapsed')
  );
  const after = await page.locator('.character-sheet-content').boundingBox();

  if (before && after && after.width > before.width) {
    pass(
      `sidebar · collapse expands grid (${Math.round(before.width)}→${Math.round(after.width)}px)`
    );
  } else {
    fail(
      'sidebar · collapse expands grid',
      `${Math.round(before?.width ?? 0)}→${Math.round(after?.width ?? 0)}px`
    );
  }

  await page.locator('[aria-label="Show sheet sections"]').click();
}

const { browser, page } = await launchBrowser({ width: 1400, height: 900 });

try {
  await login(page, { mode: 'form' });
  await page.goto(`${BASE}${CHARACTER_PATH}?tab=combat`, {
    waitUntil: 'domcontentloaded',
  });
  await page.waitForSelector('.character-sheet-content', { timeout: 20000 });
  pass('character sheet loads');

  for (const section of SECTIONS) {
    await selectDesktopSection(page, section);
    await auditSectionGrid(page, section);
    await page.screenshot({
      path: `${OUT_DIR}/desktop-${section.id}.png`,
      fullPage: true,
    });
  }

  const notesSection = SECTIONS.find(s => s.id === 'notes');
  if (notesSection) await selectDesktopSection(page, notesSection);
  await exerciseNotesInteractions(page);
  await page.screenshot({
    path: `${OUT_DIR}/desktop-notes-interactions.png`,
    fullPage: true,
  });

  await auditNotesMobile(page);
  await testSidebarCollapse(page);
} catch (err) {
  fail('unexpected', err instanceof Error ? err.message : String(err));
  await page
    .screenshot({ path: `${OUT_DIR}/error.png`, fullPage: true })
    .catch(() => {});
} finally {
  await browser.close();
}

exitWithResults({ outDir: OUT_DIR, label: 'checks' });
