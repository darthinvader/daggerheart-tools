#!/usr/bin/env node
/** Measure wizard layout heights to find the flex-chain break. */
import { BASE, launchBrowser, login } from './_bootstrap.mjs';

const { browser, page } = await launchBrowser({
  viewport: { width: 1920, height: 1080 },
});
await login(page);

await page.goto(`${BASE}/gm/battles`, { waitUntil: 'networkidle' });
await page.waitForTimeout(800);
const openLink = page.locator('a[href*="battleId="]').first();
const href = await openLink.getAttribute('href');
await page.goto(`${BASE}${href}`, { waitUntil: 'networkidle' });
await page.waitForTimeout(1200);

await page.getByRole('button', { name: 'Battle actions' }).click();
await page.getByRole('menuitem', { name: 'Add adversary' }).click();
await page.waitForTimeout(800);

const report = await page.evaluate(() => {
  const q = sel => document.querySelector(sel);
  const rect = el =>
    el
      ? {
          h: Math.round(el.getBoundingClientRect().height),
          cls: el.className.slice(0, 80),
        }
      : null;
  const dialog = q('[role="dialog"]');
  const areas = [...dialog.querySelectorAll('[data-slot="scroll-area"]')];
  const scrollRoot = areas[0];
  const viewport = scrollRoot?.querySelector(
    '[data-slot="scroll-area-viewport"]'
  );
  return {
    dialog: rect(dialog),
    middleRow: rect(dialog?.children[1]),
    column: rect(scrollRoot?.parentElement),
    scrollRoot: rect(scrollRoot),
    viewport: rect(viewport),
    viewportFirstChild: rect(viewport?.firstElementChild),
    viewportScrollH: viewport?.scrollHeight,
    viewportClientH: viewport?.clientHeight,
    rootStyle: scrollRoot?.getAttribute('style'),
    viewportStyle: viewport?.getAttribute('style'),
    rootComputed: scrollRoot
      ? {
          display: getComputedStyle(scrollRoot).display,
          height: getComputedStyle(scrollRoot).height,
          flex: getComputedStyle(scrollRoot).flex,
        }
      : null,
    viewportComputed: viewport
      ? {
          height: getComputedStyle(viewport).height,
          display: getComputedStyle(viewport).display,
        }
      : null,
  };
});
console.log(JSON.stringify(report, null, 2));
await browser.close();
