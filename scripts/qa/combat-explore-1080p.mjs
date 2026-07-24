#!/usr/bin/env node
/** 1920x1080 desktop check of the battle dialogs (sizing review). */
import { mkdirSync } from 'fs';
import { resolve } from 'path';

import { BASE, launchBrowser, login } from './_bootstrap.mjs';

const OUT = resolve(process.cwd(), 'visual-qa/combat-explore-1080p');
mkdirSync(OUT, { recursive: true });

const { browser, page } = await launchBrowser({
  viewport: { width: 1920, height: 1080 },
});
await login(page);

await page.goto(`${BASE}/gm/battles`, { waitUntil: 'networkidle' });
await page.waitForTimeout(1000);

const openLink = page.locator('a[href*="battleId="]').first();
if (await openLink.isVisible().catch(() => false)) {
  const href = await openLink.getAttribute('href');
  await page.goto(`${BASE}${href}`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1500);
}
console.log('battle url:', page.url());

// Battle builder
const builderBtn = page
  .getByRole('button', { name: /Battle Builder/i })
  .first();
if (await builderBtn.isVisible().catch(() => false)) {
  await builderBtn.click();
} else {
  await page.getByRole('button', { name: 'Battle actions' }).click();
  await page.getByRole('menuitem', { name: 'Battle builder' }).click();
}
await page.waitForTimeout(1000);
await page.screenshot({ path: `${OUT}/03-battle-builder.png` });
await page.keyboard.press('Escape');
await page.waitForTimeout(400);

// Add adversary (quick mode)
await page.getByRole('button', { name: 'Battle actions' }).click();
await page.getByRole('menuitem', { name: 'Add adversary' }).click();
await page.waitForTimeout(800);
await page.screenshot({ path: `${OUT}/04-add-adversary.png` });
await page.keyboard.press('Escape');
await page.waitForTimeout(400);

// Add character
await page.getByRole('button', { name: 'Battle actions' }).click();
await page.getByRole('menuitem', { name: 'Add character' }).click();
await page.waitForTimeout(800);
await page.screenshot({ path: `${OUT}/05-add-character.png` });
await page.keyboard.press('Escape');
await page.waitForTimeout(400);

await browser.close();
console.log('done');
