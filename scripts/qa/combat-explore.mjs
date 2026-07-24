#!/usr/bin/env node
/** Explore current battle tracker UI: tracker, roster, and the three dialogs. */
import { mkdirSync } from 'fs';
import { resolve } from 'path';

import { BASE, launchBrowser, login } from './_bootstrap.mjs';

const OUT = resolve(process.cwd(), 'visual-qa/combat-explore');
mkdirSync(OUT, { recursive: true });

const { browser, page } = await launchBrowser({
  viewport: { width: 1440, height: 900 },
});
await login(page);

// Open the battles list and then the first battle.
await page.goto(`${BASE}/gm/battles`, { waitUntil: 'networkidle' });
await page.waitForTimeout(1000);
await page.screenshot({ path: `${OUT}/01-battles-list.png` });

const openLink = page.locator('a[href*="battleId="]').first();
if (await openLink.isVisible().catch(() => false)) {
  const href = await openLink.getAttribute('href');
  await page.goto(`${BASE}${href}`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1500);
} else {
  // create one
  await page.getByPlaceholder('New battle name…').fill('QA Explore Battle');
  await page.getByRole('button', { name: 'Create' }).click();
  await page.waitForTimeout(1500);
}
console.log('battle url:', page.url());
await page.screenshot({ path: `${OUT}/02-tracker-empty.png` });

// Battle builder via header button or actions menu
const fightBuilderBtn = page
  .getByRole('button', { name: /Battle Builder/i })
  .first();
if (await fightBuilderBtn.isVisible().catch(() => false)) {
  await fightBuilderBtn.click();
} else {
  await page.getByRole('button', { name: 'Battle actions' }).click();
  await page.getByRole('menuitem', { name: 'Battle builder' }).click();
}
await page.waitForTimeout(1000);
await page.screenshot({ path: `${OUT}/03-battle-builder.png` });
await page.keyboard.press('Escape');
await page.waitForTimeout(400);

// Add adversary dialog
await page.getByRole('button', { name: 'Battle actions' }).click();
await page.getByRole('menuitem', { name: 'Add adversary' }).click();
await page.waitForTimeout(800);
await page.screenshot({ path: `${OUT}/04-add-adversary.png` });

// Try adding two adversaries to see roster cards
const addButtons = page.locator('[role="dialog"] button:has-text("Add")');
const n = await addButtons.count();
for (let i = 0; i < Math.min(2, n); i++) {
  await addButtons
    .nth(0)
    .click()
    .catch(() => {});
  await page.waitForTimeout(300);
}
await page.keyboard.press('Escape');
await page.waitForTimeout(500);

// Add character dialog
await page.getByRole('button', { name: 'Battle actions' }).click();
await page.getByRole('menuitem', { name: 'Add character' }).click();
await page.waitForTimeout(800);
await page.screenshot({ path: `${OUT}/05-add-character.png` });
await page.keyboard.press('Escape');
await page.waitForTimeout(500);

await page.screenshot({ path: `${OUT}/06-tracker-with-units.png` });
await browser.close();
console.log('done');
