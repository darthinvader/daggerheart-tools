#!/usr/bin/env node
/**
 * Site-wide visual + error QA sweep.
 *
 * Signs in as the seeded QA GM (qa-gm@daggerheart-qa.invalid, see
 * scripts/qa/seed-qa-data.ts) and visits every major route, capturing:
 *   - full-page screenshot per route (visual-qa/<timestamp>/)
 *   - browser console errors + unhandled page errors
 *   - failed network requests (HTTP >= 400, excluding expected anon 401s)
 *
 * Also runs an anonymous pass (login page, public references, invite preview,
 * protected-route redirect).
 *
 * Run: pnpm ensure:dev && node scripts/qa/site-wide-qa.mjs
 */
import { mkdirSync } from 'fs';
import { resolve } from 'path';

import { createClient } from '@supabase/supabase-js';

import {
  BASE,
  BENIGN_NOISE,
  collectErrors,
  exitWithResults,
  fail,
  launchBrowser,
  loginAs,
  pass,
} from './_bootstrap.mjs';

const GM_EMAIL = process.env.QA_GM_EMAIL || 'qa-gm@daggerheart-qa.invalid';
const GM_PASSWORD = process.env.QA_GM_PASSWORD || 'QaSeed!2026gm';
const CAMPAIGN_ID = '78fb0b61-6ba0-4a5b-b608-b81803eca7d4';
const GM_CHARACTER_ID = '4f7a708e-1494-4f14-9bd5-9980fd1830f3';
const INVITE_CODE = 'BGZQL3QVU37W';

const outDir = resolve(
  process.cwd(),
  'visual-qa',
  new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)
);
mkdirSync(outDir, { recursive: true });

/** Fetch the seeded scheduling poll's share code (private table, needs auth). */
async function getShareCode() {
  const c = createClient(
    process.env.VITE_SUPABASE_URL,
    process.env.VITE_SUPABASE_ANON_KEY
  );
  await c.auth.signInWithPassword({ email: GM_EMAIL, password: GM_PASSWORD });
  const { data } = await c
    .from('scheduling_polls')
    .select('share_code')
    .limit(1)
    .single();
  return data?.share_code ?? null;
}

async function visitPage(page, route, { prefix = '' } = {}) {
  const bucket = collectErrors(page);
  const slug =
    prefix +
    (route === '/' ? 'index' : route.replaceAll('/', '_').replace(/^_/, ''));
  try {
    await page.goto(`${BASE}${route}`, {
      waitUntil: 'networkidle',
      timeout: 30000,
    });
    await page.waitForTimeout(1500);
    await page.screenshot({ path: `${outDir}/${slug}.png`, fullPage: true });

    const errors = bucket.errors.filter(e => !BENIGN_NOISE.test(e));
    const failedRequests = bucket.failedRequests.filter(
      r => !/favicon|youtube|ytimg|\/realtime\//i.test(r)
    );

    if (errors.length > 0) {
      fail(route, `console: ${errors[0].slice(0, 300)}`);
    } else if (failedRequests.length > 0) {
      fail(route, `network: ${failedRequests[0].slice(0, 300)}`);
    } else {
      pass(route);
    }
    for (const e of errors.slice(0, 3)) {
      console.log(`    console: ${e.slice(0, 200)}`);
    }
    for (const r of failedRequests.slice(0, 3)) {
      console.log(`    network: ${r.slice(0, 200)}`);
    }
  } catch (err) {
    fail(route, `navigation failed: ${String(err).slice(0, 200)}`);
    await page
      .screenshot({ path: `${outDir}/${slug}-FAILED.png` })
      .catch(() => {});
  }
  page.removeAllListeners('console');
  page.removeAllListeners('pageerror');
  page.removeAllListeners('response');
}

const shareCode = await getShareCode();

// ---------------------------------------------------------------------------
console.log('\n=== Authenticated sweep (qa-gm) ===');
// ---------------------------------------------------------------------------
{
  const { browser, page } = await launchBrowser({
    viewport: { width: 1440, height: 900 },
  });

  // Form login as the seeded GM.
  try {
    await loginAs(page, GM_EMAIL, GM_PASSWORD);
    pass(`login as ${GM_EMAIL}`);
  } catch {
    fail('login', `could not sign in as ${GM_EMAIL}`);
    await browser.close();
    exitWithResults({ outDir });
  }

  const routes = [
    '/',
    '/references',
    '/references/adversaries',
    '/references/ancestries',
    '/references/campaign-frames',
    '/references/classes',
    '/references/communities',
    '/references/domain-cards',
    '/references/environments',
    '/references/equipment',
    '/references/gm-moves',
    '/references/inventory',
    '/rules',
    '/rules/adversaries-environments',
    '/rules/campaign-frames',
    '/rules/character-creation',
    '/rules/combat',
    '/rules/core-mechanics',
    '/rules/downtime-advancement',
    '/rules/gm-guide',
    '/character',
    `/character/${GM_CHARACTER_ID}`,
    `/character/view/${GM_CHARACTER_ID}`,
    '/character/new',
    '/gm',
    '/gm/campaigns',
    '/gm/campaigns/new',
    `/gm/campaigns/${CAMPAIGN_ID}`,
    `/gm/campaigns/${CAMPAIGN_ID}/battle`,
    '/gm/battle-tracker',
    '/gm/battles',
    '/gm/soundboard',
    '/gm/scheduling',
    '/gm/table-tools',
    '/gm/saved-encounters',
    '/homebrew',
    '/homebrew/browse',
    '/homebrew/new',
    '/schedule',
  ];
  if (shareCode) routes.push(`/schedule/${shareCode}`);

  for (const route of routes) {
    await visitPage(page, route);
  }

  await browser.close();
}

// ---------------------------------------------------------------------------
console.log('\n=== Anonymous sweep ===');
// ---------------------------------------------------------------------------
{
  const { browser, page } = await launchBrowser({
    viewport: { width: 1440, height: 900 },
  });

  await visitPage(page, '/login');
  await visitPage(page, '/references');
  await visitPage(page, '/references/adversaries');
  await visitPage(page, `/campaigns/join?code=${INVITE_CODE}`);

  // Protected route must redirect anonymous users to /login.
  await page.goto(`${BASE}/character`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1500);
  if (page.url().includes('/login')) {
    pass('anon /character redirects to /login');
  } else {
    fail('anon /character redirect', `landed on ${page.url()}`);
  }
  await page.screenshot({ path: `${outDir}/anon-character-redirect.png` });

  await browser.close();
}

// ---------------------------------------------------------------------------
console.log('\n=== Mobile smoke (390x844, qa-gm) ===');
// ---------------------------------------------------------------------------
{
  const { browser, page } = await launchBrowser({
    viewport: { width: 390, height: 844 },
  });
  await loginAs(page, GM_EMAIL, GM_PASSWORD).catch(() => {});

  for (const route of ['/', `/character/${GM_CHARACTER_ID}`, '/gm', '/homebrew']) {
    await visitPage(page, route, { prefix: 'mobile-' });
  }
  await browser.close();
}

exitWithResults({ outDir, label: 'site-wide checks' });
