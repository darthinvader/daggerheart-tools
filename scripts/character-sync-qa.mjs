#!/usr/bin/env node
/**
 * QA: character offline sync (Phases A–D) — unit gate + browser conflict banner.
 */
import { spawnSync } from 'node:child_process';

import {
  BASE,
  DEFAULT_CHARACTER_PATH,
  exitWithResults,
  fail,
  launchBrowser,
  login,
  pass,
} from './qa/_bootstrap.mjs';

const CHARACTER_ID =
  DEFAULT_CHARACTER_PATH.split('/').filter(Boolean).pop() ?? '';

function runUnitTests() {
  const result = spawnSync(
    'pnpm',
    [
      'exec',
      'vitest',
      '--run',
      'tests/character-sync-engine.test.ts',
      'tests/character-sync-support.test.ts',
      'tests/character-sync-offline-edge-cases.test.ts',
      'tests/local-characters.test.ts',
    ],
    { stdio: 'inherit', cwd: process.cwd() }
  );
  if (result.status === 0) {
    pass('Vitest sync unit suite');
  } else {
    fail('Vitest sync unit suite', `exit ${result.status}`);
  }
}

async function browserConflictBanner(page) {
  await page.goto(`${BASE}${DEFAULT_CHARACTER_PATH}`, {
    waitUntil: 'networkidle',
  });
  await page.waitForSelector('.sheet-character-header', { timeout: 20000 });

  await page.evaluate(characterId => {
    const key = 'dht-local-characters:v2';
    const raw = localStorage.getItem(key);
    const store = raw ? JSON.parse(raw) : { version: 2, entries: {} };
    const existing = store.entries[characterId];
    if (!existing?.record) {
      throw new Error('Expected cached character entry after sheet load');
    }
    store.entries[characterId] = {
      ...existing,
      status: 'conflict',
      baseRevision: existing.baseRevision ?? 0,
      lastEditedAt: new Date().toISOString(),
    };
    localStorage.setItem(key, JSON.stringify(store));
    window.dispatchEvent(
      new CustomEvent('dht-local-characters', {
        detail: { kind: 'sync-changed' },
      })
    );
  }, CHARACTER_ID);

  await page.reload({ waitUntil: 'networkidle' });

  const alert = page.getByRole('alert').filter({ hasText: 'Sync conflict' });
  await alert.waitFor({ timeout: 15000 });
  pass('Conflict banner visible on character sheet');

  await page.getByRole('button', { name: 'Resolve' }).click();
  await page.getByRole('dialog').getByText('Sync conflict').waitFor({
    timeout: 10000,
  });
  pass('Conflict resolution dialog opens');

  await page.getByRole('button', { name: 'Decide later' }).click();
  await page.getByRole('dialog').waitFor({ state: 'hidden', timeout: 5000 });
  pass('Conflict dialog dismisses');
}

async function main() {
  console.log('Character sync QA\n');
  runUnitTests();

  const { browser, page } = await launchBrowser();
  try {
    await login(page);
    await browserConflictBanner(page);
  } finally {
    await browser.close();
  }

  exitWithResults({ label: 'character-sync checks' });
}

main().catch(error => {
  console.error(error);
  process.exit(1);
});
