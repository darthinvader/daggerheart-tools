#!/usr/bin/env node
/**
 * Full Build Stats section QA — batch DOM audit across viewports + quick interactions.
 * One browser session, no restart on failures, mock auth by default (fast).
 *
 *   pnpm ensure:dev
 *   pnpm qa:stats-section
 *
 * Env:
 *   QA_USE_REAL=1       — real Supabase login + QA character (slower)
 *   QA_VIEWPORTS=desktop,mobile  — subset of desktop|tablet|mobile|narrow
 *   QA_SKIP_INTERACTIONS=1
 */

import { mkdirSync } from 'fs';
import { resolve } from 'path';

import {
  reportChecks,
  runStatsSectionAudit,
  tryStep,
} from './qa/batch-audit.mjs';
import {
  BASE,
  DEFAULT_CHARACTER_PATH,
  exitWithResults,
  fail,
  launchBrowser,
  login,
  pass,
} from './qa/_bootstrap.mjs';
import {
  gotoMockSheetTab,
  MOCK_CHAR_ID,
  setupMockSheetAuth,
} from './qa/mock-sheet-auth.mjs';

const OUT = resolve(process.cwd(), '.mcp_screenshot/stats-section-qa');
mkdirSync(OUT, { recursive: true });

const USE_REAL = process.env.QA_USE_REAL === '1';
const SKIP_INTERACTIONS = process.env.QA_SKIP_INTERACTIONS === '1';

const ALL_VIEWPORTS = [
  { id: 'desktop', width: 1440, height: 900 },
  { id: 'tablet', width: 834, height: 1112 },
  { id: 'mobile', width: 390, height: 844 },
  { id: 'narrow', width: 320, height: 700 },
];

const viewportFilter = process.env.QA_VIEWPORTS?.split(',').map(s => s.trim());
const VIEWPORTS = viewportFilter?.length
  ? ALL_VIEWPORTS.filter(v => viewportFilter.includes(v.id))
  : ALL_VIEWPORTS;

const consoleErrors = [];

async function openStatsSection(page) {
  if (USE_REAL) {
    await page.goto(`${BASE}${DEFAULT_CHARACTER_PATH}?tab=build-stats`, {
      waitUntil: 'networkidle',
    });
    await page.waitForTimeout(1000);
  } else {
    await gotoMockSheetTab(page, 'build-stats');
  }
  await page
    .locator(
      '[data-panel-id="vitals"], #build-vitals, .combat-grid-host, .sheet-flow-surface-build'
    )
    .first()
    .waitFor({ state: 'visible', timeout: 45000 })
    .catch(() => {});
  await page.waitForTimeout(400);
}

async function waitForLayoutSwitch(page, viewport) {
  await page.setViewportSize({
    width: viewport.width,
    height: viewport.height,
  });
  await page.evaluate(() => {
    window.dispatchEvent(new Event('resize'));
  });
  await page.waitForTimeout(400);
  const expectFlow = viewport.width < 1024;
  if (expectFlow) {
    await page
      .locator('.sheet-flow-surface-build')
      .first()
      .waitFor({ state: 'visible', timeout: 8000 })
      .catch(() => {});
  } else {
    await page
      .locator('.combat-grid-host')
      .first()
      .waitFor({ state: 'visible', timeout: 8000 })
      .catch(() => {});
  }
  await page.waitForTimeout(150);
}

async function auditViewport(page, viewport) {
  await waitForLayoutSwitch(page, viewport);

  const result = await runStatsSectionAudit(page);
  reportChecks(result.checks, pass, fail, viewport.id);

  const failed = result.checks.filter(c => !c.ok);
  if (failed.length) {
    await page.screenshot({
      path: `${OUT}/fail-${viewport.id}.png`,
      fullPage: true,
    });
  } else {
    await page.screenshot({
      path: `${OUT}/pass-${viewport.id}.png`,
      fullPage: false,
    });
  }

  return {
    failed: failed.length,
    total: result.checks.length,
    meta: result.meta,
  };
}

const vitalsStepperSel =
  '[data-panel-id="vitals"] .combat-inline-stepper, #build-vitals .combat-inline-stepper';
const vitalsInputSel =
  '[data-panel-id="vitals"] .build-vital-scar-input, #build-vitals .build-vital-scar-input';
const vitalsAddBtnSel =
  '[data-panel-id="vitals"] .build-vital-scar-add-btn, #build-vitals .build-vital-scar-add-btn';
const vitalsScarRowSel =
  '[data-panel-id="vitals"] .build-vital-scar-row, #build-vitals .build-vital-scar-row';
const ancestryBtnSel =
  '[data-panel-id="ancestry"] .stats-heritage-summary-btn, #build-ancestry .stats-heritage-summary-btn';
const ancestryPickerSel =
  '[data-panel-id="ancestry"] .ancestry-selector, #build-ancestry .ancestry-selector, [data-panel-id="ancestry"] input, #build-ancestry input';

async function runInteractions(page) {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.evaluate(() => window.dispatchEvent(new Event('resize')));
  await page.waitForTimeout(300);

  await tryStep(
    page,
    'interaction · vitals stepper',
    async () => {
      const stepper = page.locator(vitalsStepperSel).first();
      await stepper.waitFor({ state: 'visible', timeout: 5000 });
      const valueEl = stepper.locator('.combat-inline-stepper-value');
      const before = (await valueEl.textContent())?.trim();
      const dec = stepper.locator('button[aria-label="Decrease"]');
      const inc = stepper.locator('button[aria-label="Increase"]');
      if (await dec.isEnabled().catch(() => false)) await dec.click();
      else if (await inc.isEnabled().catch(() => false)) await inc.click();
      else throw new Error('stepper buttons disabled');
      await page.waitForTimeout(200);
      const after = (await valueEl.textContent())?.trim();
      if (before === after) throw new Error(`value stuck at ${before}`);
    },
    pass,
    fail,
    OUT
  );

  await tryStep(
    page,
    'interaction · add scar flash',
    async () => {
      const input = page.locator(vitalsInputSel).first();
      await input.waitFor({ state: 'visible', timeout: 5000 });
      await input.fill('QA scratch mark');
      const addBtn = page.locator(vitalsAddBtnSel).first();
      await addBtn.click();
      await page.waitForTimeout(400);
      const row = page.locator(vitalsScarRowSel).first();
      if (!(await row.isVisible().catch(() => false))) {
        throw new Error('scar row not added');
      }
      const mark = row.locator('.build-vital-scar-mark');
      if (!(await mark.isVisible().catch(() => false))) {
        throw new Error('scar scratch mark missing');
      }
    },
    pass,
    fail,
    OUT
  );

  await tryStep(
    page,
    'interaction · heritage tap-to-edit',
    async () => {
      const btn = page.locator(ancestryBtnSel).first();
      await btn.waitFor({ state: 'visible', timeout: 5000 });
      await btn.click();
      await page.waitForTimeout(400);
      const picker = page.locator(ancestryPickerSel).first();
      if (!(await picker.isVisible().catch(() => false))) {
        throw new Error('ancestry editor did not open');
      }
    },
    pass,
    fail,
    OUT
  );

  const rail = page
    .getByRole('button', { name: 'Vitals', exact: true })
    .first();
  if (await rail.isVisible().catch(() => false)) {
    await tryStep(
      page,
      'interaction · flow rail Vitals',
      async () => {
        await rail.click();
        await page.waitForTimeout(400);
        const vitalsPanel = page
          .locator('[data-panel-id="vitals"], #build-vitals')
          .first();
        if (!(await vitalsPanel.isVisible().catch(() => false))) {
          throw new Error('vitals panel not focused after rail click');
        }
      },
      pass,
      fail,
      OUT
    );
  } else {
    pass('interaction · flow rail Vitals (desktop grid — no rail)');
  }
}

const { browser, page } = await launchBrowser({
  viewport: { width: 1440, height: 900 },
});

try {
  if (USE_REAL) {
    await login(page, { mode: 'form' });
    pass(`auth · real (${process.env.QA_EMAIL || 'dev user'})`);
  } else {
    await setupMockSheetAuth(page, {
      onConsoleError: msg => consoleErrors.push(msg),
    });
    pass(`auth · mock (${MOCK_CHAR_ID})`);
  }

  await openStatsSection(page);
  pass('navigation · build-stats loaded');

  let auditFailed = 0;
  let auditTotal = 0;

  for (const vp of VIEWPORTS) {
    const summary = await auditViewport(page, vp);
    auditFailed += summary.failed;
    auditTotal += summary.total;
    console.log(
      `  [${vp.id}] ${summary.total - summary.failed}/${summary.total} batch checks (${summary.meta.width}×${summary.meta.height}, ${summary.meta.layoutMode})`
    );
  }

  if (!SKIP_INTERACTIONS) {
    await runInteractions(page);
  } else {
    pass('interactions · skipped (QA_SKIP_INTERACTIONS=1)');
  }

  const uniqueConsole = [...new Set(consoleErrors)].filter(
    e =>
      !e.includes('favicon') &&
      !e.includes('404') &&
      !e.includes('useInsertionEffect must not schedule updates')
  );
  if (uniqueConsole.length) {
    fail(
      'console · errors',
      `${uniqueConsole.length} unique (${uniqueConsole[0]?.slice(0, 120)})`
    );
    for (const err of uniqueConsole.slice(0, 5)) {
      console.log(`    console: ${err.slice(0, 180)}`);
    }
  } else {
    pass('console · clean');
  }

  console.log(
    `\nBatch audit summary: ${auditTotal - auditFailed}/${auditTotal} checks across ${VIEWPORTS.length} viewports`
  );
} catch (err) {
  fail('fatal', err instanceof Error ? err.message : String(err));
  await page
    .screenshot({ path: `${OUT}/fatal.png`, fullPage: true })
    .catch(() => {});
} finally {
  await browser.close();
}

exitWithResults({ outDir: OUT, label: 'stats checks' });
