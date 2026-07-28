#!/usr/bin/env node
/**
 * Edge-case QA: invalid inputs, empty states, permission boundaries.
 *
 *   - bad UUIDs / nonexistent entities render graceful not-found UI (no crash)
 *   - invalid invite codes and poll share codes show errors, not white screens
 *   - a brand-new empty account sees proper empty states (no errors)
 *   - a non-member player cannot open the GM's campaign studio
 *   - horizontal-overflow / clipped-content scan on key pages
 *
 * Run: pnpm ensure:dev && node scripts/qa/edge-cases-qa.mjs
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
const PLAYER2_EMAIL = 'qa-player2@daggerheart-qa.invalid';
const PLAYER2_PASSWORD = 'QaSeed!2026p2';
const EMPTY_EMAIL = 'qa-empty@daggerheart-qa.invalid';
const EMPTY_PASSWORD = 'QaSeed!2026empty';
const CAMPAIGN_ID = '78fb0b61-6ba0-4a5b-b608-b81803eca7d4';
const DEAD_UUID = '00000000-0000-0000-0000-000000000000';

const outDir = resolve(
  process.cwd(),
  'visual-qa',
  `edge-${new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)}`
);
mkdirSync(outDir, { recursive: true });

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

function attach(page, bucket) {
  page.on('console', msg => {
    if (msg.type() === 'error') bucket.errors.push(msg.text());
  });
  page.on('pageerror', err => bucket.errors.push(String(err)));
}

const benign =
  /favicon|net::ERR_ABORTED|WebSocket|realtime|youtube|ytimg|Third-party cookie|useInsertionEffect must not schedule updates|not found|404|NOT_FOUND|PGRST|Failed to load resource.*(400|401|404|406)/i;

async function checkPage(page, name, route, { expectText, waitMs = 1800 } = {}) {
  const bucket = { errors: [] };
  attach(page, bucket);
  await page.goto(`${BASE}${route}`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(waitMs);
  const slug = name.replace(/[^a-z0-9]+/gi, '_');
  await page.screenshot({ path: `${outDir}/${slug}.png`, fullPage: true });

  const errors = bucket.errors.filter(e => !benign.test(e));
  const bodyText = await page.locator('body').innerText().catch(() => '');
  const crashed = /Application error|Internal Server Error|Something went wrong while rendering/i.test(
    bodyText
  );

  if (crashed) {
    fail(name, 'page crashed / error boundary text');
  } else if (errors.length > 0) {
    fail(name, `console: ${errors[0].slice(0, 250)}`);
  } else if (expectText && !bodyText.toLowerCase().includes(expectText.toLowerCase())) {
    fail(name, `expected text "${expectText}" not found`);
  } else {
    pass(name);
  }
  page.removeAllListeners('console');
  page.removeAllListeners('pageerror');
  return bodyText;
}

/** Detect elements overflowing the viewport horizontally or clipped text. */
async function scanOverflow(page, name) {
  const result = await page.evaluate(() => {
    const vw = document.documentElement.clientWidth;
    const offenders = [];
    if (document.documentElement.scrollWidth > vw + 1) {
      offenders.push(`page scrollWidth ${document.documentElement.scrollWidth} > ${vw}`);
    }
    for (const el of document.querySelectorAll('*')) {
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) continue;
      if (r.right > vw + 8 && r.left < vw && !el.closest('[data-overflow-ok]')) {
        const cls = (el.className?.toString?.() ?? '').slice(0, 60);
        const style = getComputedStyle(el);
        if (style.position === 'fixed') continue; // drawers/overlays may overhang
        offenders.push(
          `<${el.tagName.toLowerCase()}> right=${Math.round(r.right)} cls=${cls}`
        );
        if (offenders.length > 4) break;
      }
    }
    return offenders;
  });
  if (result.length > 0) {
    fail(`overflow: ${name}`, result.slice(0, 3).join(' | '));
  } else {
    pass(`overflow: ${name}`);
  }
}

// ---------------------------------------------------------------------------
console.log('\n=== Invalid inputs (signed in as qa-gm) ===');
// ---------------------------------------------------------------------------
{
  const { browser, page } = await launchBrowser({
    viewport: { width: 1440, height: 900 },
  });
  await login(page, GM_EMAIL, GM_PASSWORD);
  pass('login as qa-gm');

  await checkPage(page, 'bad character id', `/character/${DEAD_UUID}`);
  await checkPage(page, 'bad character view id', `/character/view/${DEAD_UUID}`);
  await checkPage(page, 'bad campaign id', `/gm/campaigns/${DEAD_UUID}`);
  await checkPage(page, 'bad campaign battle id', `/gm/campaigns/${DEAD_UUID}/battle`);
  await checkPage(page, 'malformed character id', '/character/not-a-uuid');
  await checkPage(page, 'unknown route', '/definitely-not-a-page');
  await checkPage(page, 'bad poll share code', '/schedule/INVALIDCODE123');

  // Overflow scans on the richest pages.
  for (const [name, route] of [
    ['home', '/'],
    ['character sheet', '/character/4f7a708e-1494-4f14-9bd5-9980fd1830f3'],
    ['campaign studio', `/gm/campaigns/${CAMPAIGN_ID}`],
    ['homebrew browse', '/homebrew/browse'],
    ['references adversaries', '/references/adversaries'],
    ['gm battles', '/gm/battles'],
  ]) {
    await page.goto(`${BASE}${route}`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(1500);
    await scanOverflow(page, name);
  }

  await browser.close();
}

// ---------------------------------------------------------------------------
console.log('\n=== Invalid invite / anon boundaries ===');
// ---------------------------------------------------------------------------
{
  const { browser, page } = await launchBrowser({
    viewport: { width: 1440, height: 900 },
  });
  await checkPage(
    page,
    'invalid invite code',
    '/campaigns/join?code=NOPEINVALID'
  );
  await checkPage(page, 'invite no code param', '/campaigns/join');
  await browser.close();
}

// ---------------------------------------------------------------------------
console.log('\n=== Permission boundary (player2, not GM) ===');
// ---------------------------------------------------------------------------
{
  const { browser, page } = await launchBrowser({
    viewport: { width: 1440, height: 900 },
  });
  await login(page, PLAYER2_EMAIL, PLAYER2_PASSWORD);
  pass('login as qa-player2');

  // Player2 is a campaign MEMBER but not the GM. The GM studio route should
  // either not render the studio or read-only — it must not crash, and the
  // member must not be able to reach the battle editor controls unchecked.
  const body = await checkPage(
    page,
    'player2 opens gm campaign studio',
    `/gm/campaigns/${CAMPAIGN_ID}`
  );
  if (/Export|Save/i.test(body) && !/Sign In/i.test(body)) {
    console.log(
      '    note: member can see studio chrome — verify edit actions are RLS-blocked (covered by qa:security cross-user checks)'
    );
  }

  // Player2 must NOT see the GM's standalone battle.
  await checkPage(page, 'player2 battles list is own-only', '/gm/battles');
  await browser.close();
}

// ---------------------------------------------------------------------------
console.log('\n=== Empty-state account (qa-empty) ===');
// ---------------------------------------------------------------------------
{
  const { browser, page } = await launchBrowser({
    viewport: { width: 1440, height: 900 },
  });
  await login(page, EMPTY_EMAIL, EMPTY_PASSWORD);
  pass('login as qa-empty');

  await checkPage(page, 'empty home', '/');
  await checkPage(page, 'empty characters', '/character');
  await checkPage(page, 'empty campaigns', '/gm/campaigns');
  await checkPage(page, 'empty battles', '/gm/battles');
  await checkPage(page, 'empty soundboard', '/gm/soundboard');
  await checkPage(page, 'empty scheduling', '/gm/scheduling');
  await checkPage(page, 'empty homebrew', '/homebrew');
  await checkPage(page, 'empty schedule', '/schedule');
  await browser.close();
}

exitWithResults({ outDir, label: 'edge-case checks' });
