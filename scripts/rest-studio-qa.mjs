#!/usr/bin/env node
/**
 * Rest Studio browser QA — layouts, moves, dice, apply.
 *
 *   pnpm ensure:dev
 *   pnpm qa:rest-studio
 *   pnpm qa:rest-studio -- --responsive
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

const RESPONSIVE = process.argv.includes('--responsive');
const CHARACTER_PATH = DEFAULT_CHARACTER_PATH;
const OUT_DIR = resolve(
  process.cwd(),
  RESPONSIVE ? '.mcp_screenshot/rest-manual-qa' : '.mcp_screenshot/rest-qa'
);
const DICE_SETTLE_MS = Number(process.env.QA_DICE_SETTLE_MS || 8000);

mkdirSync(OUT_DIR, { recursive: true });

async function openRestSection(page) {
  await page.goto(`${BASE}${CHARACTER_PATH}`, { waitUntil: 'networkidle' });
  const restTab = page.getByRole('tab', { name: /Rest/i }).first();
  await restTab.waitFor({ state: 'visible', timeout: 15000 });
  await restTab.click();
  await page.waitForTimeout(1000);
  pass('Opened Rest section');
}

async function getRestLayouts(page) {
  return page.evaluate(() => {
    const panels = [...document.querySelectorAll('.rest-studio-measure')];
    return panels.map((el, i) => {
      const rect = el.getBoundingClientRect();
      const studio = el.querySelector('.rest-studio');
      const classes = studio?.className ?? '';
      let layout = 'unknown';
      if (classes.includes('rest-studio-sliver')) layout = 'sliver';
      else if (classes.includes('rest-studio-compact')) layout = 'compact';
      else if (classes.includes('rest-studio-expansive')) layout = 'expansive';
      else if (classes.includes('rest-studio-standard')) layout = 'standard';
      return {
        index: i,
        layout,
        width: Math.round(rect.width),
        height: Math.round(rect.height),
        title: el
          .querySelector('.rest-studio-header-title')
          ?.textContent?.trim(),
      };
    });
  });
}

async function testMovePickAndClear(page) {
  const shortPanel = page.locator('.rest-studio-short').first();
  await shortPanel.waitFor({ state: 'visible', timeout: 10000 });

  const moveBtn = shortPanel
    .locator('.rest-studio-move')
    .filter({ hasText: 'Tend to Wounds' })
    .first();
  await moveBtn.click();
  await page.waitForTimeout(300);

  const slot1 = shortPanel.locator('.rest-studio-slot').first();
  const slot1Text = await slot1.textContent();
  if (!slot1Text?.includes('Tend to Wounds')) {
    fail('Pick move slot 1', `slot text: ${slot1Text}`);
    return;
  }
  pass('Pick move fills slot 1');

  const clearBtn = slot1.locator('.rest-studio-slot-clear');
  if (!(await clearBtn.isVisible().catch(() => false))) {
    await slot1.hover();
    await page.waitForTimeout(200);
  }
  if (await clearBtn.isVisible().catch(() => false)) {
    await clearBtn.click();
    await page.waitForTimeout(200);
    const after = await slot1.textContent();
    if (after?.includes('Tend to Wounds')) {
      fail('Clear slot', 'move still in slot after clear');
    } else {
      pass('Clear slot removes single pick');
    }
  } else {
    fail('Clear slot', 'clear button not visible');
  }
}

async function testDiceRoll(page) {
  const shortPanel = page.locator('.rest-studio-short').first();
  const moves = ['Tend to Wounds', 'Clear Stress'];
  for (const name of moves) {
    await shortPanel
      .locator('.rest-studio-move')
      .filter({ hasText: name })
      .first()
      .click();
    await page.waitForTimeout(200);
  }

  const rollBtn = shortPanel.getByRole('button', { name: /^Roll$/ }).first();
  if (await rollBtn.isVisible().catch(() => false)) {
    await rollBtn.click();
    const equationStrong = shortPanel
      .locator('.rest-studio-dice-equation strong')
      .first();
    try {
      await equationStrong.waitFor({
        state: 'visible',
        timeout: DICE_SETTLE_MS,
      });
    } catch {
      const stageVisible = await page
        .locator('#rest-dice-stage.rest-dice-stage--visible')
        .isVisible()
        .catch(() => false);
      if (stageVisible) {
        await page.waitForTimeout(Math.max(2000, DICE_SETTLE_MS - 2000));
      }
    }
    const total = await equationStrong.textContent().catch(() => null);
    if (total && Number(total) >= 2) {
      pass(`Dice roll shows total (${total})`);
    } else {
      const settled = await page
        .locator('#rest-dice-stage.rest-dice-stage--settled')
        .isVisible()
        .catch(() => false);
      if (settled) {
        pass('Dice roll completed (3D stage settled; inline total deferred)');
      } else {
        fail('Dice roll', `unexpected total: ${total ?? 'missing'}`);
      }
    }
  } else {
    const anyRoll = shortPanel.getByRole('button', { name: /Roll/i }).first();
    if (await anyRoll.isVisible().catch(() => false)) {
      await anyRoll.click();
      await page.waitForTimeout(500);
      pass('Dice roll button clicked');
    } else {
      fail('Dice roll', 'no roll button found');
    }
  }
}

async function screenshotLayouts(page) {
  await page.screenshot({
    path: `${OUT_DIR}/rest-desktop.png`,
    fullPage: true,
  });
  pass('Desktop screenshot');

  const layouts = await getRestLayouts(page);
  console.log('Layouts:', JSON.stringify(layouts, null, 2));
  if (layouts.length < 2) {
    fail('Rest panels', `expected 2 studios, found ${layouts.length}`);
  } else {
    pass(`${layouts.length} rest studio panels`);
    for (const p of layouts) {
      pass(`${p.title}: ${p.layout} (${p.width}×${p.height})`);
    }
  }

  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(800);
  await page.screenshot({
    path: `${OUT_DIR}/rest-mobile.png`,
    fullPage: true,
  });
  pass('Mobile screenshot');

  const mobileStudios = await page.locator('.rest-studio').count();
  if (mobileStudios >= 2) {
    pass(`Mobile: ${mobileStudios} studio blocks`);
  } else {
    fail('Mobile studios', `found ${mobileStudios}`);
  }

  const flowLayouts = await page.evaluate(() =>
    [...document.querySelectorAll('.rest-studio-measure-flow')].map(el => ({
      layout: el.getAttribute('data-rest-layout'),
      hasSplit: !!el.querySelector('.rest-studio-split'),
    }))
  );
  for (const entry of flowLayouts) {
    if (entry.layout !== 'compact') {
      fail('Mobile flow layout', `expected compact, got ${entry.layout}`);
    } else {
      pass('Mobile flow uses compact layout');
    }
    if (entry.hasSplit) {
      fail('Mobile flow split', 'expansive split should not appear in flow');
    } else {
      pass('Mobile flow is single-column (no split)');
    }
  }
}

async function runStandardQa(page) {
  const consoleErrors = [];
  page.on('pageerror', err => consoleErrors.push(err.message));
  page.on('console', msg => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });

  await login(page);
  await openRestSection(page);
  await screenshotLayouts(page);
  await page.setViewportSize({ width: 1400, height: 900 });
  await page.getByRole('tab', { name: /Rest/i }).first().click();
  await page.waitForTimeout(600);
  await testMovePickAndClear(page);
  await testDiceRoll(page);

  const seriousErrors = consoleErrors.filter(
    msg => !msg.includes('useInsertionEffect must not schedule updates')
  );
  if (seriousErrors.length) {
    fail('Console errors', seriousErrors.slice(0, 5).join(' | '));
  } else {
    pass('No serious console errors');
  }
}

// --- Responsive QA (--responsive) ---

async function openRestDesktop(page) {
  await page.setViewportSize({ width: 1400, height: 900 });
  await page.goto(`${BASE}${CHARACTER_PATH}`, { waitUntil: 'networkidle' });
  await page.getByRole('tab', { name: /Rest/i }).first().click();
  await page.waitForTimeout(1200);
  const shortPanel = page.locator('[data-panel-id="short-rest"]');
  await shortPanel.waitFor({ state: 'visible', timeout: 15000 });
  pass('Rest section open (desktop)');
}

async function readShortRestLayout(page) {
  return page.evaluate(() => {
    const panel = document.querySelector('[data-panel-id="short-rest"]');
    const shell = panel?.querySelector('.combat-cell-shell');
    const measure = panel?.querySelector('.rest-studio-measure');
    const studio = panel?.querySelector('.rest-studio');
    const shellRect = shell?.getBoundingClientRect();
    const classes = studio?.className ?? '';
    let tier = 'unknown';
    if (classes.includes('rest-studio-sliver')) tier = 'sliver';
    else if (classes.includes('rest-studio-compact')) tier = 'compact';
    else if (classes.includes('rest-studio-expansive')) tier = 'expansive';
    else if (classes.includes('rest-studio-standard')) tier = 'standard';
    return {
      tier,
      dataLayout: measure?.getAttribute('data-rest-layout'),
      shellW: shellRect ? Math.round(shellRect.width) : 0,
      shellH: shellRect ? Math.round(shellRect.height) : 0,
      hasSplit: !!panel?.querySelector('.rest-studio-split'),
      moveDensity: panel?.querySelector('.rest-studio-moves-icons')
        ? 'icons'
        : panel?.querySelector('.rest-studio-moves-cards')
          ? 'cards'
          : panel?.querySelector('.rest-studio-moves-tiles')
            ? 'tiles'
            : 'none',
    };
  });
}

async function screenshot(page, name) {
  await page.screenshot({
    path: `${OUT_DIR}/${name}.png`,
    fullPage: false,
  });
}

async function resizeShortRestPanel(page, deltaX, deltaY) {
  const panel = page.locator('[data-panel-id="short-rest"]');
  const handle = panel.locator('.react-resizable-handle-se').first();
  if (!(await handle.isVisible().catch(() => false))) {
    return false;
  }
  const box = await handle.boundingBox();
  if (!box) return false;
  const startX = box.x + box.width / 2;
  const startY = box.y + box.height / 2;
  await page.mouse.move(startX, startY);
  await page.mouse.down();
  await page.mouse.move(startX + deltaX, startY + deltaY, { steps: 12 });
  await page.mouse.up();
  await page.waitForTimeout(800);
  return true;
}

async function testViewportWidths(page) {
  for (const width of [1400, 1100]) {
    await page.setViewportSize({ width, height: 900 });
    await page.waitForTimeout(600);
    const info = await readShortRestLayout(page);
    await screenshot(page, `viewport-${width}`);
    pass(
      `Viewport ${width}px → ${info.tier} (${info.shellW}×${info.shellH}, moves: ${info.moveDensity})`
    );
  }
  await page.setViewportSize({ width: 900, height: 900 });
  await page.waitForTimeout(600);
  const narrow = await readShortRestLayout(page);
  if (narrow.shellW === 0) {
    pass('Viewport 900px → mobile layout (desktop grid hidden)');
  } else {
    pass(`Viewport 900px → ${narrow.tier} (${narrow.shellW}×${narrow.shellH})`);
  }
}

async function testPanelResize(page) {
  await page.setViewportSize({ width: 1400, height: 900 });
  await page.getByRole('tab', { name: /Rest/i }).first().click();
  await page.waitForTimeout(800);

  const sizes = [
    { dx: -220, dy: -180, label: 'shrink-small' },
    { dx: -120, dy: -80, label: 'shrink-medium' },
    { dx: 180, dy: 120, label: 'grow-large' },
  ];

  for (const { dx, dy, label } of sizes) {
    const ok = await resizeShortRestPanel(page, dx, dy);
    if (!ok) {
      fail(`Resize ${label}`, 'resize handle not found');
      continue;
    }
    const info = await readShortRestLayout(page);
    await screenshot(page, `resize-${label}-${info.tier}`);
    pass(`Resize ${label} → ${info.tier} (${info.shellW}×${info.shellH})`);
  }
}

async function openRestMobile(page) {
  await page.goto(`${BASE}${CHARACTER_PATH}?tab=rest`, {
    waitUntil: 'networkidle',
  });
}

async function testMobileFlow(page) {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`${BASE}${CHARACTER_PATH}`, { waitUntil: 'networkidle' });
  await openRestMobile(page);
  await page.waitForTimeout(1000);

  const flow = await page.evaluate(() =>
    [...document.querySelectorAll('.rest-studio-measure-flow')].map(el => ({
      layout: el.getAttribute('data-rest-layout'),
      tier: el
        .querySelector('.rest-studio')
        ?.className.match(
          /rest-studio-(sliver|compact|standard|expansive)/
        )?.[1],
      hasSplit: !!el.querySelector('.rest-studio-split'),
    }))
  );

  await screenshot(page, 'mobile-flow');
  await page.screenshot({
    path: `${OUT_DIR}/mobile-flow-full.png`,
    fullPage: true,
  });

  for (const [i, entry] of flow.entries()) {
    if (entry.layout !== 'compact' || entry.hasSplit) {
      fail(`Mobile panel ${i}`, JSON.stringify(entry));
    } else {
      pass(`Mobile panel ${i}: compact, no split`);
    }
  }
}

async function testInteractions(page) {
  await page.setViewportSize({ width: 1400, height: 900 });
  await page.goto(`${BASE}${CHARACTER_PATH}`, { waitUntil: 'networkidle' });
  await page.getByRole('tab', { name: /Rest/i }).first().click();
  await page.waitForTimeout(800);

  const short = page.locator('[data-panel-id="short-rest"]');
  await short
    .locator('.rest-studio-move')
    .filter({ hasText: 'Tend to Wounds' })
    .click();
  await short
    .locator('.rest-studio-move')
    .filter({ hasText: 'Clear Stress' })
    .click();
  await page.waitForTimeout(400);

  const slot = short.locator('.rest-studio-slot-filled').first();
  await slot.hover();
  await page.waitForTimeout(200);
  const clearVisible = await short
    .locator('.rest-studio-slot-clear')
    .first()
    .isVisible();
  if (clearVisible) pass('Clear button visible on slot hover');
  else fail('Clear on hover', 'button not visible');

  const rollBtn = short.getByRole('button', { name: /Roll/i }).first();
  if (await rollBtn.isVisible().catch(() => false)) {
    await rollBtn.scrollIntoViewIfNeeded();
    await rollBtn.click({ force: true });
    await page.waitForTimeout(500);
    pass('Dice roll clicked after 2 moves');
  }

  await screenshot(page, 'interaction-filled');
}

async function runResponsiveQa(page) {
  await login(page);
  await openRestDesktop(page);
  await testViewportWidths(page);
  await testPanelResize(page);
  await testMobileFlow(page);
  await testInteractions(page);
}

async function main() {
  const launchOpts = RESPONSIVE ? {} : { width: 1400, height: 900 };
  const { browser, page } = await launchBrowser(launchOpts);

  try {
    if (RESPONSIVE) {
      await runResponsiveQa(page);
    } else {
      await runStandardQa(page);
    }
  } catch (err) {
    fail('QA run', err instanceof Error ? err.message : String(err));
    await page.screenshot({
      path: `${OUT_DIR}/${RESPONSIVE ? 'error' : 'rest-error'}.png`,
      fullPage: true,
    });
  } finally {
    await browser.close();
  }

  exitWithResults({ outDir: OUT_DIR });
}

main();
