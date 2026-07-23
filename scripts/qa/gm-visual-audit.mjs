#!/usr/bin/env node
/**
 * GM workspace visual audit — headless Playwright, large viewport, saves PNGs.
 *
 * Screenshots: .mcp_screenshot/gm-audit/ (review in Cursor; no external Chrome
 * unless GM_VISUAL_HEADED=1). Default viewport 1920×1080 — override with
 * GM_VISUAL_WIDTH / GM_VISUAL_HEIGHT.
 *
 * External Chrome from `pnpm dev:agent` / cdpilot is for MCP only; this script
 * does not attach to it. Use Cursor browser MCP or these PNGs for visual QA.
 */
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

import {
  BASE,
  fail,
  getResults,
  launchBrowser,
  login,
  pass,
} from './_bootstrap.mjs';

const OUT_DIR = join(process.cwd(), '.mcp_screenshot/gm-audit');
const VIEWPORT = {
  width: Number(process.env.GM_VISUAL_WIDTH) || 1920,
  height: Number(process.env.GM_VISUAL_HEIGHT) || 1080,
};
const HEADED = process.env.GM_VISUAL_HEADED === '1';

mkdirSync(OUT_DIR, { recursive: true });

let shotIndex = 0;

async function capture(page, label) {
  shotIndex += 1;
  const safe = label.replace(/[^a-z0-9-]+/gi, '-').replace(/-+/g, '-');
  const file = join(
    OUT_DIR,
    `${String(shotIndex).padStart(3, '0')}-${safe}.png`
  );
  await page.waitForTimeout(400);
  await page.screenshot({ path: file, fullPage: true });
  pass(`screenshot ${label}`);
  return file;
}

async function goto(page, path, label = path) {
  await page.goto(`${BASE}${path}`, { waitUntil: 'networkidle' });
  await capture(page, label);
}

async function clickNav(page, name, label) {
  const link = page.getByRole('link', { name, exact: false }).first();
  if (await link.isVisible().catch(() => false)) {
    await link.click();
    await page.waitForLoadState('networkidle');
    await capture(page, label);
    return true;
  }
  fail(`nav ${label}`, `link "${name}" not visible`);
  return false;
}

async function main() {
  const { browser, page } = await launchBrowser({
    headless: !HEADED,
    viewport: VIEWPORT,
  });

  try {
    await login(page, { mode: 'dev-or-signin' });

    const staticRoutes = [
      ['/gm', 'gm-dashboard'],
      ['/gm/campaigns', 'gm-campaigns'],
      ['/gm/campaigns/new', 'gm-campaigns-new'],
      ['/gm/table-tools', 'gm-table-tools'],
      ['/gm/battles', 'gm-battles-hub'],
      ['/gm/scheduling', 'gm-scheduling'],
      ['/gm/soundboard', 'gm-soundboard'],
      ['/gm/battle-tracker', 'gm-battle-tracker-redirect'],
      ['/gm/saved-encounters', 'gm-saved-encounters-redirect'],
    ];

    for (const [path, label] of staticRoutes) {
      await goto(page, path, label);
    }

    await goto(page, '/gm/campaigns', 'gm-campaigns-for-studio');
    const campaignLink = page
      .locator('a[href*="/gm/campaigns/"]')
      .filter({ hasNot: page.locator('a[href*="/gm/campaigns/new"]') })
      .first();
    await campaignLink
      .waitFor({ state: 'visible', timeout: 10000 })
      .catch(() => {});
    const campaignHref = await campaignLink
      .getAttribute('href')
      .catch(() => null);

    if (campaignHref && /\/gm\/campaigns\/[^/]+$/.test(campaignHref)) {
      const studioPath = campaignHref.replace(BASE, '');
      const tabs = [
        'overview',
        'world',
        'mechanics',
        'sessions',
        'characters',
        'locations',
        'quests',
        'organizations',
        'session-zero',
        'gm-tools',
        'homebrew',
        'calendar',
        'shop',
        'players',
      ];
      for (const tab of tabs) {
        await goto(page, `${studioPath}?tab=${tab}`, `campaign-studio-${tab}`);
      }

      await goto(page, `${studioPath}/battle`, 'campaign-battle-new');
      await goto(
        page,
        `${studioPath}/battle?new=true`,
        'campaign-battle-new-flag'
      );
      const resumeBattle = page.getByRole('link', { name: /resume/i }).first();
      if (await resumeBattle.isVisible().catch(() => false)) {
        await resumeBattle.click();
        await page.waitForLoadState('networkidle');
        await capture(page, 'campaign-battle-resume');
      }
    } else {
      pass('campaign studio skipped (no campaigns)');
    }

    await goto(page, '/gm/table-tools', 'gm-table-tools-prep');
    const prepTab = page.getByRole('button', { name: /prep/i }).first();
    if (await prepTab.isVisible().catch(() => false)) {
      await prepTab.click();
      await capture(page, 'gm-table-tools-prep-panel');
    }
    const playTab = page.getByRole('button', { name: /^play$/i }).first();
    if (await playTab.isVisible().catch(() => false)) {
      await playTab.click();
      await capture(page, 'gm-table-tools-play-panel');
    }
    const improvTab = page.getByRole('button', { name: /improv/i }).first();
    if (await improvTab.isVisible().catch(() => false)) {
      await improvTab.click();
      await capture(page, 'gm-table-tools-improv-panel');
    }
    const refTab = page.getByRole('button', { name: /reference/i }).first();
    if (await refTab.isVisible().catch(() => false)) {
      await refTab.click();
      await capture(page, 'gm-table-tools-reference-panel');
    }

    await goto(page, '/gm/battles', 'gm-battles-filters');
    for (const filter of ['Standalone', 'Campaign', 'Live', 'All']) {
      const chip = page.getByRole('button', { name: filter, exact: true });
      if (await chip.isVisible().catch(() => false)) {
        await chip.click();
        await capture(page, `gm-battles-filter-${filter.toLowerCase()}`);
      }
    }

    const openBattle = page.getByRole('link', { name: /open/i }).first();
    if (await openBattle.isVisible().catch(() => false)) {
      await openBattle.click();
      await page.waitForLoadState('networkidle');
      await capture(page, 'gm-battle-workspace');
      await goto(page, '/gm/battles', 'gm-battles-return');
    }

    await goto(page, '/gm/scheduling', 'gm-scheduling-create');
    const newPoll = page.getByRole('button', { name: /new poll/i }).first();
    if (await newPoll.isVisible().catch(() => false)) {
      await newPoll.click();
      await capture(page, 'gm-scheduling-create-form');
    }

    await page.setViewportSize({ width: 1280, height: 900 });
    await goto(page, '/gm', 'gm-dashboard-1280');
    await page.setViewportSize(VIEWPORT);

    await clickNav(page, 'Battles', 'sidebar-battles');
    await clickNav(page, 'Table tools', 'sidebar-table-tools');
    await clickNav(page, 'My campaigns', 'sidebar-campaigns');
    await clickNav(page, 'New campaign', 'sidebar-new-campaign');
    await clickNav(page, 'Scheduling', 'sidebar-scheduling');
    await clickNav(page, 'Soundboard', 'sidebar-soundboard');
    await clickNav(page, 'Dashboard', 'sidebar-dashboard');

    await goto(page, '/gm/campaigns', 'gm-campaigns-search');
    const searchInput = page.getByPlaceholder(/search/i).first();
    if (await searchInput.isVisible().catch(() => false)) {
      await searchInput.fill('Wither');
      await capture(page, 'gm-campaigns-search-filled');
      await searchInput.fill('');
    }

    await goto(page, '/gm/soundboard', 'gm-soundboard-full');
    const soundFilter = page.getByRole('button', { name: /ambient/i }).first();
    if (await soundFilter.isVisible().catch(() => false)) {
      await soundFilter.click();
      await capture(page, 'gm-soundboard-ambient-filter');
    }

    await goto(page, '/gm/table-tools', 'gm-table-tools-loot');
    const lootCard = page.getByText(/loot generator/i).first();
    if (await lootCard.isVisible().catch(() => false)) {
      await lootCard.click();
      await capture(page, 'gm-table-tools-loot-open');
    }

    await page.setViewportSize({ width: 2560, height: 1440 });
    await goto(page, '/gm', 'gm-dashboard-2560');
    await goto(page, '/gm/battles', 'gm-battles-2560');
    await page.setViewportSize(VIEWPORT);

    const extraRoutes = [
      ['/references/adversaries', 'refs-adversaries-from-gm-context'],
      ['/rules', 'rules-hub'],
      ['/homebrew', 'homebrew-hub'],
      ['/character', 'character-list'],
    ];
    for (const [path, label] of extraRoutes) {
      await goto(page, path, label);
    }
    await goto(page, '/gm', 'gm-dashboard-final');
  } finally {
    await browser.close();
  }

  const failed = getResults().filter(r => !r.ok);
  console.log(`\nSaved ${shotIndex} screenshots to ${OUT_DIR}`);
  console.log(
    `${getResults().length - failed.length}/${getResults().length} checks passed`
  );
  process.exit(failed.length ? 1 : 0);
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
