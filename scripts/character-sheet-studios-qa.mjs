#!/usr/bin/env node
/**
 * Build-studio subsection QA — level, actions, companion, beastform.
 * One browser session, one login. Optional filter: STUDIO_QA_SECTION=level|actions|companion|beastform
 *
 *   pnpm ensure:dev
 *   pnpm qa:character-sheet:studios
 *   STUDIO_QA_SECTION=level pnpm qa:character-sheet:studios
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
const OUT_DIR = resolve(process.cwd(), '.mcp_screenshot/studios-qa');
const FILTER = process.env.STUDIO_QA_SECTION?.trim();

mkdirSync(OUT_DIR, { recursive: true });

/** @type {{ id: string, label: RegExp, minPanels: number, needsOptional?: boolean, auditId: string }[]} */
const STUDIO_SECTIONS = [
  {
    id: 'level',
    label: /Level/i,
    minPanels: 2,
    auditId: 'level',
  },
  {
    id: 'actions',
    label: /Actions/i,
    minPanels: 1,
    auditId: 'actions',
  },
  {
    id: 'companion',
    label: /Companion/i,
    minPanels: 3,
    needsOptional: true,
    auditId: 'companion',
  },
  {
    id: 'beastform',
    label: /Beastform/i,
    minPanels: 2,
    needsOptional: true,
    auditId: 'beastform',
  },
];

const SECTIONS = FILTER
  ? STUDIO_SECTIONS.filter(s => s.id === FILTER)
  : STUDIO_SECTIONS;

if (SECTIONS.length === 0) {
  console.error(`Unknown STUDIO_QA_SECTION="${FILTER}"`);
  process.exit(1);
}

/**
 * @param {import('playwright').Page} page
 */
async function enableOptionalSheetSections(page) {
  await selectSection(page, {
    id: 'features',
    label: /Features/i,
    minPanels: 4,
    auditId: 'features',
  });

  for (const id of ['features-companion', 'features-beastform']) {
    const toggle = page.locator(`#${id}`);
    if (await toggle.isVisible().catch(() => false)) {
      const checked = await toggle.getAttribute('aria-checked');
      if (checked !== 'true') {
        await toggle.click();
        await page.waitForTimeout(200);
      }
    }
  }
  pass('optional sections enabled (companion + beastform toggles)');
}

/**
 * @param {import('playwright').Page} page
 * @param {{ id: string, label: RegExp }} section
 */
async function selectSection(page, section) {
  const tab = page.getByRole('tab', { name: section.label }).first();
  await tab.waitFor({ state: 'visible', timeout: 12000 });
  await tab.click();
  const root = page.locator(`.sheet-section-grid-${section.id}`);
  await root.waitFor({ state: 'visible', timeout: 12000 });
  await page.waitForTimeout(250);
}

/**
 * @param {import('playwright').Page} page
 * @param {{ id: string, minPanels: number, auditId: string }} section
 */
async function auditStudioSection(page, section) {
  const result = await page.evaluate(({ minPanels, id, auditId }) => {
    const checks = [];
    const add = (checkId, ok, detail = '') => {
      checks.push({ id: checkId, ok, detail });
    };

    const root = document.querySelector(`.sheet-section-grid-${id}`);
    add('section root', !!root);

    const panels = root ? [...root.querySelectorAll('.combat-grid-panel')] : [];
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

    const noBlurbs = !root?.querySelector(
      `.${auditId}-studio .build-studio-header-blurb`
    );
    add('minimal headers', !!noBlurbs);

    if (auditId === 'level') {
      add('overview studio', !!root?.querySelector('.level-studio-overview'));
      add('history studio', !!root?.querySelector('.level-studio-history'));
      add('overview level-up', !!root?.querySelector('.level-studio-level-up'));
      add(
        'history no level-up',
        !root?.querySelector('.level-studio-history .level-studio-level-up')
      );
      add('picker grid', !!root?.querySelector('.level-studio-picker-grid'));
    }

    if (auditId === 'actions') {
      add(
        'actions studio',
        !!root?.querySelector('.actions-studio-table-actions')
      );
      add(
        'add shortcut',
        !!root?.querySelector('.actions-studio-add-shortcut')
      );
    }

    if (auditId === 'companion') {
      add('profile', !!root?.querySelector('.companion-studio-profile'));
      add('stress', !!root?.querySelector('.companion-studio-stress'));
      add('training', !!root?.querySelector('.companion-studio-training'));
      add(
        'add companion btn',
        [...(root?.querySelectorAll('button') ?? [])].some(b =>
          /add companion/i.test(b.textContent ?? '')
        )
      );
    }

    if (auditId === 'beastform') {
      add('controls', !!root?.querySelector('.beastform-studio-controls'));
      add(
        'active form',
        !!root?.querySelector('.beastform-studio-active-form')
      );
      const bodies = root
        ? [...root.querySelectorAll('.combat-grid-panel-body')]
        : [];
      add(
        'non-null bodies',
        bodies.every(b => (b.textContent?.trim().length ?? 0) > 0)
      );
    }

    return checks;
  }, section);

  reportChecks(result, pass, fail, section.id);

  await page.screenshot({
    path: `${OUT_DIR}/desktop-${section.id}.png`,
    fullPage: true,
  });
}

/**
 * @param {import('playwright').Page} page
 * @param {string} sectionId
 */
async function auditMobileFlow(page, sectionId) {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`${BASE}${CHARACTER_PATH}?tab=${sectionId}`, {
    waitUntil: 'domcontentloaded',
  });
  await page.waitForSelector('.character-sheet-content', { timeout: 20000 });
  await page.waitForSelector('.sheet-flow-surface-build', { timeout: 15000 });
  await page.waitForTimeout(400);

  const checks = await page.evaluate(id => {
    const add = (checkId, ok, detail = '') => ({ id: checkId, ok, detail });
    return [
      add(
        'flow surface',
        !!document.querySelector('.sheet-flow-surface-build')
      ),
      add(
        'studio header',
        !!document.querySelector(`.${id}-studio .build-studio-header-title`)
      ),
    ];
  }, sectionId);

  reportChecks(checks, pass, fail, `${sectionId}-mobile`);
  await page.screenshot({
    path: `${OUT_DIR}/mobile-${sectionId}.png`,
    fullPage: true,
  });

  await page.setViewportSize({ width: 1400, height: 900 });
}

/**
 * @param {import('playwright').Page} page
 */
async function exerciseActions(page) {
  const actionsSection = STUDIO_SECTIONS.find(s => s.id === 'actions');
  if (!actionsSection) return;
  await selectSection(page, actionsSection);
  await page.locator('.actions-studio-add-shortcut').click();
  await page.waitForTimeout(300);
  await page
    .locator('.actions-studio-shortcut input')
    .first()
    .waitFor({ state: 'visible', timeout: 5000 });
  pass('actions · Add opens editor');

  const remove = page
    .locator('.actions-studio-shortcut button[aria-label^="Remove"]')
    .last();
  if (await remove.isVisible().catch(() => false)) {
    await remove.click();
    await page.waitForTimeout(400);
  }
}

/**
 * @param {import('playwright').Page} page
 */
async function exerciseLevel(page) {
  const levelSection = STUDIO_SECTIONS.find(s => s.id === 'level');
  if (!levelSection) return;
  await selectSection(page, levelSection);
  const levelUp = page.locator('.level-studio-overview .level-studio-level-up');
  if (await levelUp.isVisible().catch(() => false)) {
    pass('level · overview Level Up visible');
  } else {
    fail('level · overview Level Up visible', 'button missing');
  }
  if (
    (await page
      .locator('.level-studio-history .level-studio-level-up')
      .count()) === 0
  ) {
    pass('level · history omits Level Up');
  } else {
    fail('level · history omits Level Up', 'duplicate trailing action');
  }
}

const needsOptional = SECTIONS.some(s => s.needsOptional);
const { browser, page } = await launchBrowser({ width: 1400, height: 900 });

try {
  await login(page, { mode: 'form' });
  await page.goto(`${BASE}${CHARACTER_PATH}?tab=level`, {
    waitUntil: 'domcontentloaded',
  });
  await page.waitForSelector('.character-sheet-content', { timeout: 20000 });
  pass('character sheet loads');

  if (needsOptional) {
    await enableOptionalSheetSections(page);
  }

  for (const section of SECTIONS) {
    await selectSection(page, section);
    await auditStudioSection(page, section);
  }

  for (const section of SECTIONS) {
    await auditMobileFlow(page, section.id);
  }

  if (!FILTER || FILTER === 'actions') {
    await exerciseActions(page);
  }
  if (!FILTER || FILTER === 'level') {
    await exerciseLevel(page);
  }
} catch (err) {
  fail('unexpected', err instanceof Error ? err.message : String(err));
  await page
    .screenshot({ path: `${OUT_DIR}/error.png`, fullPage: true })
    .catch(() => {});
} finally {
  await browser.close();
}

exitWithResults({ outDir: OUT_DIR, label: 'studio checks' });
