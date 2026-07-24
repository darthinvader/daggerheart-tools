#!/usr/bin/env node
/**
 * GM workspace desktop audit — screenshots + layout metrics per page.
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

const OUT = resolve(process.cwd(), 'visual-qa/gm-workspace-audit');
mkdirSync(OUT, { recursive: true });

const PAGES = [
  ['dashboard', '/gm'],
  ['table-tools', '/gm/table-tools'],
  ['battles', '/gm/battles'],
  ['battle-tracker', '/gm/battle-tracker'],
  ['scheduling', '/gm/scheduling'],
  ['soundboard', '/gm/soundboard'],
  ['saved-encounters', '/gm/saved-encounters'],
  ['campaigns', '/gm/campaigns'],
];

const { browser, page } = await launchBrowser({
  viewport: { width: 1440, height: 900 },
});

await login(page);

for (const [name, path] of PAGES) {
  await page.goto(`${BASE}${path}`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1200);
  await page.screenshot({ path: `${OUT}/${name}.png` });

  const metrics = await page.evaluate(() => {
    const body = document.querySelector('.gm-workspace-page__body');
    const grid = document.querySelector('.gm-table-tools-unified-grid');
    const rgl = document.querySelector('.combat-grid-rgl');
    const host = document.querySelector('.combat-grid-host');
    const vw = window.innerWidth;
    const rect = el =>
      el
        ? {
            w: Math.round(el.getBoundingClientRect().width),
            h: Math.round(el.getBoundingClientRect().height),
          }
        : null;
    // rightmost content edge vs viewport
    let maxRight = 0;
    for (const el of document.querySelectorAll('.gm-workspace-page__body *')) {
      const r = el.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) maxRight = Math.max(maxRight, r.right);
    }
    return {
      vw,
      body: rect(body),
      grid: rect(grid),
      rgl: rect(rgl),
      host: rect(host),
      maxContentRight: Math.round(maxRight),
      scrollW: document.documentElement.scrollWidth,
    };
  });
  console.log(name, JSON.stringify(metrics));
  if (
    metrics.scrollW > metrics.vw + 2 ||
    metrics.maxContentRight > metrics.vw + 2
  ) {
    fail(
      `${name} overflow`,
      `scrollW=${metrics.scrollW} maxRight=${metrics.maxContentRight} vw=${metrics.vw}`
    );
  } else {
    pass(`${name} no horizontal overflow`);
  }
  if (name === 'table-tools' && metrics.grid) {
    const bodyW = metrics.body?.w ?? metrics.vw;
    if (metrics.grid.w < bodyW * 0.8) {
      fail(
        'table-tools grid width',
        `grid ${metrics.grid.w}px of body ${bodyW}px`
      );
    } else {
      pass('table-tools grid width fills body');
    }
  }
}

await browser.close();
exitWithResults({ outDir: OUT, label: 'gm workspace checks' });
