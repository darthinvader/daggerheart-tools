#!/usr/bin/env node
/** Add adversaries + a character to the QA battle, screenshot roster cards. */
import { mkdirSync } from 'fs';
import { resolve } from 'path';

import { BASE, launchBrowser, login } from './_bootstrap.mjs';

const OUT = resolve(process.cwd(), 'visual-qa/combat-explore');
mkdirSync(OUT, { recursive: true });

const { browser, page } = await launchBrowser({
  viewport: { width: 1440, height: 900 },
});
await login(page);

await page.goto(`${BASE}/gm/battles`, { waitUntil: 'networkidle' });
await page.waitForTimeout(800);
const openLink = page.locator('a[href*="battleId="]').first();
await page.goto(`${BASE}${await openLink.getAttribute('href')}`, {
  waitUntil: 'networkidle',
});
await page.waitForTimeout(1500);

// Add adversary flow
await page.getByRole('button', { name: 'Battle actions' }).click();
await page.getByRole('menuitem', { name: 'Add adversary' }).click();
await page.waitForTimeout(1000);
const dialog = page.locator('[role="dialog"]');
// click + on first three cards
const plusButtons = dialog.locator('button:has(svg.lucide-plus)');
for (let i = 0; i < 3; i++) {
  await plusButtons.nth(0).click();
  await page.waitForTimeout(250);
}
await page.screenshot({ path: `${OUT}/07-add-adversary-selected.png` });
await dialog.getByRole('button', { name: /Add \d+ Adversaries/i }).click();
await page.waitForTimeout(800);

// Add character flow
await page.getByRole('button', { name: 'Battle actions' }).click();
await page.getByRole('menuitem', { name: 'Add character' }).click();
await page.waitForTimeout(600);
await page.getByPlaceholder('Enter character name').fill('QA Hero');
await page
  .locator('[role="dialog"]')
  .getByRole('button', { name: /Add Character/i })
  .click();
await page.waitForTimeout(800);

await page.screenshot({ path: `${OUT}/08-tracker-with-units.png` });

// click a foe card to see inspector
const foeCard = page
  .locator('[data-unit-id], .roster-card, [class*="unit-card"]')
  .first();
await page.screenshot({ path: `${OUT}/09-tracker-final.png`, fullPage: false });
await browser.close();
console.log('done');
