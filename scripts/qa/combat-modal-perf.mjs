#!/usr/bin/env node
/** Measure Add Adversaries modal open latency + DOM weight. */
import { BASE, launchBrowser, login } from './_bootstrap.mjs';

const { browser, page } = await launchBrowser({
  viewport: { width: 1920, height: 1080 },
});
await login(page);

await page.goto(`${BASE}/gm/battles`, { waitUntil: 'networkidle' });
await page.waitForTimeout(800);
const href = await page
  .locator('a[href*="battleId="]')
  .first()
  .getAttribute('href');
await page.goto(`${BASE}${href}`, { waitUntil: 'networkidle' });
await page.waitForTimeout(1200);

// First open is cold (data + dialog mount); later opens are warm.
for (let i = 0; i < 4; i++) {
  await page.getByRole('button', { name: 'Battle actions' }).click();
  await page.getByRole('menuitem', { name: 'Add adversary' }).click();
  const t0 = performance.now();
  await page
    .locator('[role="dialog"] .adversary-select-card')
    .first()
    .waitFor({ state: 'visible' });
  const tCards = performance.now() - t0;
  const stats = await page.evaluate(() => {
    const dialog = document.querySelector('[role="dialog"]');
    return {
      domNodes: dialog.querySelectorAll('*').length,
      cards: dialog.querySelectorAll('.adversary-select-card').length,
    };
  });
  console.log(
    `${i === 0 ? 'cold' : 'warm'} open: ${Math.round(tCards)}ms to first card · ${stats.cards} cards · ${stats.domNodes} DOM nodes`
  );
  await page.keyboard.press('Escape');
  await page.waitForTimeout(500);
}
await browser.close();
