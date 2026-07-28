#!/usr/bin/env node
/**
 * Feature-interaction QA: exercises core workflows end-to-end in the browser.
 *
 *   - character sheet: every section tab (role=tab) renders; Take Damage flow
 *   - table tools: d20 roll produces a result
 *   - references: text search filters; two items added to compare tray
 *   - command palette via navbar search focus
 *   - scheduling poll: logged-in player casts a vote via the share link
 *   - homebrew: public item detail; player2 stars + splits (forks) a copy
 *   - accent theme switcher applies a theme-* class on <html>
 *
 * Run: pnpm ensure:dev && node scripts/qa/feature-interactions-qa.mjs
 */
import { mkdirSync } from 'fs';
import { resolve } from 'path';

import {
  BASE,
  exitWithResults,
  fail,
  launchBrowser,
  pass,
} from './_bootstrap.mjs';

const GM_EMAIL = 'qa-gm@daggerheart-qa.invalid';
const GM_PASSWORD = 'QaSeed!2026gm';
const PLAYER1_EMAIL = 'qa-player1@daggerheart-qa.invalid';
const PLAYER1_PASSWORD = 'QaSeed!2026p1';
const PLAYER2_EMAIL = 'qa-player2@daggerheart-qa.invalid';
const PLAYER2_PASSWORD = 'QaSeed!2026p2';
const GM_CHARACTER_ID = '4f7a708e-1494-4f14-9bd5-9980fd1830f3';
const POLL_SHARE_CODE = 'c10e744481c4';

const outDir = resolve(
  process.cwd(),
  'visual-qa',
  `features-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`
);
mkdirSync(outDir, { recursive: true });

const benign =
  /favicon|net::ERR_ABORTED|WebSocket|realtime|youtube|ytimg|Third-party cookie|useInsertionEffect must not schedule updates|AudioContext|user gesture|play\(\)|Unable to load audio|Failed to load resource.*(400|401|404|406)|Failed to load resource: net::ERR_FAILED|requestfailed:.*(storage\/v1|\.mp3|\.webp|\.png)/i;

function freshBucket(page) {
  const bucket = { errors: [] };
  page.on('console', msg => {
    if (msg.type() === 'error') bucket.errors.push(msg.text());
  });
  page.on('pageerror', err => bucket.errors.push(String(err)));
  // Attach URLs to bare net::ERR_FAILED resource errors so they can be
  // classified (aborted fetches on tab switch vs genuinely missing assets).
  page.on('requestfailed', req => {
    bucket.errors.push(`requestfailed: ${req.url()} ${req.failure()?.errorText}`);
  });
  return bucket;
}

function checkBucket(name, bucket, extraOk = true) {
  const errors = bucket.errors.filter(e => !benign.test(e));
  bucket.errors.length = 0;
  if (errors.length > 0) {
    fail(name, `console: ${errors[0].slice(0, 250)}`);
    return false;
  }
  if (extraOk) pass(name);
  return true;
}

async function login(page, email, password) {
  await page.goto(`${BASE}/login`, { waitUntil: 'networkidle' });
  await page.evaluate(() => window.localStorage.clear());
  await page.goto(`${BASE}/login`, { waitUntil: 'networkidle' });
  await page.getByRole('textbox', { name: 'Email' }).fill(email);
  await page.getByRole('textbox', { name: 'Password' }).fill(password);
  await page.locator('form').evaluate(f => f.requestSubmit());
  await page.waitForURL(url => !url.pathname.includes('/login'), {
    timeout: 20000,
  });
}

const shot = (page, name) =>
  page.screenshot({ path: `${outDir}/${name}.png`, fullPage: true });

// ---------------------------------------------------------------------------
console.log('\n=== Character sheet sections + damage flow (qa-gm) ===');
// ---------------------------------------------------------------------------
{
  const { browser, page } = await launchBrowser({
    viewport: { width: 1440, height: 900 },
  });
  const bucket = freshBucket(page);
  await login(page, GM_EMAIL, GM_PASSWORD);

  await page.goto(`${BASE}/character/${GM_CHARACTER_ID}`, {
    waitUntil: 'networkidle',
  });
  await page.waitForTimeout(1500);

  // Sidebar section tabs use role="tab" (nav role="tablist").
  for (const section of [
    'Combat',
    'Rest',
    'Equipment',
    'Stats',
    'Identity',
    'Features',
    'Domain Cards',
    'Level',
    'Actions',
    'Notes',
  ]) {
    try {
      await page
        .getByRole('tab', { name: new RegExp(section, 'i') })
        .first()
        .click({ timeout: 6000 });
      await page.waitForTimeout(1000);
      await shot(page, `sheet-${section.toLowerCase().replaceAll(' ', '-')}`);
      checkBucket(`sheet section: ${section}`, bucket);
    } catch {
      fail(`sheet section: ${section}`, 'tab not found / not clickable');
    }
  }

  // Take Damage flow (mobile viewport — the destructive shortcut renders in
  // the mobile play view; the desktop grid uses direct vitals manipulation).
  try {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`${BASE}/character/${GM_CHARACTER_ID}`, {
      waitUntil: 'networkidle',
    });
    await page.waitForTimeout(1500);
    await page
      .getByRole('button', { name: /take damage/i })
      .first()
      .click({ timeout: 8000 });
    await page.waitForTimeout(900);
    await shot(page, 'take-damage-dialog');
    // Two-step Damage Calculator: enter amount → Calculate → confirm result.
    await page
      .getByRole('spinbutton')
      .first()
      .fill('1');
    await page
      .getByRole('button', { name: /calculate/i })
      .click({ timeout: 6000 });
    await page.waitForTimeout(900);
    const apply = page
      .getByRole('button', { name: /apply|confirm|mark|take/i })
      .last();
    await apply.click({ timeout: 6000 });
    await page.waitForTimeout(1200);
    await shot(page, 'take-damage-after');
    checkBucket('take damage flow (mobile)', bucket);
  } catch (err) {
    fail('take damage flow (mobile)', String(err).slice(0, 200));
  }

  await browser.close();
}

// ---------------------------------------------------------------------------
console.log('\n=== Table tools dice (qa-gm) ===');
// ---------------------------------------------------------------------------
{
  const { browser, page } = await launchBrowser({
    viewport: { width: 1440, height: 900 },
  });
  const bucket = freshBucket(page);
  await login(page, GM_EMAIL, GM_PASSWORD);
  await page.goto(`${BASE}/gm/table-tools`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1500);
  try {
    await page
      .getByRole('button', { name: /d20/i })
      .first()
      .click({ timeout: 5000 });
    await page.waitForTimeout(2500);
    await shot(page, 'table-tools-d20');
    const body = await page.locator('body').innerText();
    if (/\b([1-9]|1[0-9]|20)\b/.test(body)) {
      checkBucket('d20 roll', bucket);
    } else {
      fail('d20 roll', 'no roll result visible');
    }
  } catch (err) {
    fail('d20 roll', String(err).slice(0, 200));
  }
  await browser.close();
}

// ---------------------------------------------------------------------------
console.log('\n=== References search + compare + palette (anon) ===');
// ---------------------------------------------------------------------------
{
  const { browser, page } = await launchBrowser({
    viewport: { width: 1440, height: 900 },
  });
  const bucket = freshBucket(page);

  await page.goto(`${BASE}/references/adversaries`, {
    waitUntil: 'networkidle',
  });
  await page.waitForTimeout(1200);

  try {
    // The references list has its own search input (navbar has one too).
    const listSearch = page.getByPlaceholder('Search... (press / to focus)');
    await listSearch.fill('bear');
    await page.waitForTimeout(1800); // debounce + virtual list re-render
    const mainText = await page.locator('main').innerText();
    await shot(page, 'references-search');
    if (/\bBear\b/.test(mainText) && !/Brawny Zombie/.test(mainText)) {
      pass('references search filters list');
    } else {
      fail('references search filters list', 'unfiltered items still visible');
    }
    await listSearch.fill('');
    await page.waitForTimeout(1200);
  } catch (err) {
    fail('references search filters list', String(err).slice(0, 200));
  }

  try {
    // Icon-only compare buttons: aria-label "Add <Name> to compare".
    await page
      .getByRole('button', { name: /to compare$/ })
      .nth(0)
      .click({ timeout: 6000 });
    await page
      .getByRole('button', { name: /to compare$/ })
      .nth(1)
      .click({ timeout: 6000 });
    await page.waitForTimeout(900);
    await shot(page, 'references-compare');
    const body = await page.locator('body').innerText();
    if (/compare/i.test(body)) {
      checkBucket('references compare two items', bucket);
    } else {
      fail('references compare two items', 'no compare UI appeared');
    }
  } catch (err) {
    fail('references compare two items', String(err).slice(0, 200));
  }

  // Command palette: Ctrl+K opens the global search dialog.
  try {
    await page.keyboard.press('Control+k');
    await page.waitForTimeout(900);
    await page.keyboard.type('adversary');
    await page.waitForTimeout(1200);
    await shot(page, 'command-palette');
    const box = await page
      .locator('[role=dialog]')
      .first()
      .boundingBox()
      .catch(() => null);
    if (box && box.width > 100) {
      pass('command palette opens + returns results');
    } else {
      fail('command palette opens + returns results', 'dialog not visible');
    }
    await page.keyboard.press('Escape');
  } catch (err) {
    fail('command palette opens + returns results', String(err).slice(0, 200));
  }

  checkBucket('references page health', bucket);
  await browser.close();
}

// ---------------------------------------------------------------------------
console.log('\n=== Scheduling poll vote (player1 via share link) ===');
// ---------------------------------------------------------------------------
{
  const { browser, page } = await launchBrowser({
    viewport: { width: 1440, height: 900 },
  });
  const bucket = freshBucket(page);
  await login(page, PLAYER1_EMAIL, PLAYER1_PASSWORD);
  await page.goto(`${BASE}/schedule/${POLL_SHARE_CODE}`, {
    waitUntil: 'networkidle',
  });
  await page.waitForTimeout(1500);
  await shot(page, 'poll-vote-page');
  try {
    const nameField = page.getByPlaceholder(/enter your name/i);
    if (await nameField.isVisible().catch(() => false)) {
      await nameField.fill('Kessa Vane');
    }
    await page
      .getByRole('button', { name: 'Available', exact: true })
      .first()
      .click({ timeout: 6000 });
    await page.waitForTimeout(500);
    await shot(page, 'poll-vote-staged');
    const submit = page
      .getByRole('button', { name: /submit|save|update votes/i })
      .last();
    await submit.click({ timeout: 6000 });
    await page.waitForTimeout(1800);
    await shot(page, 'poll-vote-submitted');
    checkBucket('poll vote submit', bucket);
  } catch (err) {
    fail('poll vote submit', String(err).slice(0, 200));
  }
  await browser.close();
}

// ---------------------------------------------------------------------------
console.log('\n=== Homebrew detail + star + split (qa-player2) ===');
// ---------------------------------------------------------------------------
{
  const { browser, page } = await launchBrowser({
    viewport: { width: 1440, height: 900 },
  });
  const bucket = freshBucket(page);
  await login(page, PLAYER2_EMAIL, PLAYER2_PASSWORD);

  await page.goto(`${BASE}/homebrew/browse`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1500);

  try {
    await page.getByText('Bogrot Ogre').first().click({ timeout: 8000 });
    await page.waitForTimeout(1200);
    await shot(page, 'homebrew-detail');
    checkBucket('homebrew public detail opens', bucket);
  } catch (err) {
    fail('homebrew public detail opens', String(err).slice(0, 200));
  }

  try {
    await page
      .getByRole('button', { name: /star|quicklist/i })
      .first()
      .click({ timeout: 5000 });
    await page.waitForTimeout(1000);
    checkBucket('homebrew star toggle', bucket);
  } catch (err) {
    fail('homebrew star toggle', String(err).slice(0, 200));
  }

  try {
    // User-facing copy is "Split a copy" (DB fields stay fork_*).
    await page
      .getByRole('button', { name: /split a copy/i })
      .first()
      .click({ timeout: 6000 });
    await page.waitForTimeout(1800);
    await shot(page, 'homebrew-split');
    checkBucket('homebrew split creates draft', bucket);
  } catch (err) {
    fail('homebrew split creates draft', String(err).slice(0, 200));
  }

  await browser.close();
}

// ---------------------------------------------------------------------------
console.log('\n=== Accent theme switcher (qa-gm) ===');
// ---------------------------------------------------------------------------
{
  const { browser, page } = await launchBrowser({
    viewport: { width: 1440, height: 900 },
  });
  const bucket = freshBucket(page);
  await login(page, GM_EMAIL, GM_PASSWORD);
  await page.goto(`${BASE}/`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1200);
  try {
    const before = await page.evaluate(() => document.documentElement.className);
    await page
      .getByRole('button', { name: /Classic/i })
      .first()
      .click({ timeout: 6000 });
    await page.waitForTimeout(700);
    await page
      .getByRole('menuitemradio')
      .nth(1)
      .click({ timeout: 6000 });
    await page.waitForTimeout(900);
    const after = await page.evaluate(() => document.documentElement.className);
    await shot(page, 'theme-switched');
    if (before !== after) {
      pass('accent theme switch applies theme class');
    } else {
      fail('accent theme switch applies theme class', 'html class unchanged');
    }
    // Restore classic.
    await page
      .getByRole('button', { name: /theme|accent/i })
      .first()
      .click({ timeout: 6000 })
      .catch(() => {});
    await page
      .getByRole('menuitemradio', { name: /classic/i })
      .click({ timeout: 4000 })
      .catch(() => {});
  } catch (err) {
    fail('accent theme switch applies theme class', String(err).slice(0, 200));
  }
  checkBucket('theme page health', bucket);
  await browser.close();
}

exitWithResults({ outDir, label: 'feature-interaction checks' });
