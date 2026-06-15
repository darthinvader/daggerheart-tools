#!/usr/bin/env node
/**
 * Gold panel resize QA — verifies inline editor at extreme aspect ratios.
 *
 *   pnpm ensure:dev
 *   node scripts/gold-panel-resize-qa.mjs
 */

import { chromium } from 'playwright';
import { existsSync, mkdirSync, readFileSync } from 'fs';
import { resolve } from 'path';

function loadEnv() {
  const envPath = resolve(process.cwd(), '.env');
  if (!existsSync(envPath)) return;
  for (const line of readFileSync(envPath, 'utf8').split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const value = trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, '');
    if (!process.env[key]) process.env[key] = value;
  }
}

loadEnv();

const BASE = process.env.QA_BASE_URL || 'http://localhost:5173';
const QA_EMAIL =
  process.env.QA_EMAIL?.trim() ||
  process.env.VITE_DEV_AUTH_EMAIL?.trim() ||
  'qa@daggerheart.local';
const QA_PASSWORD =
  process.env.QA_PASSWORD ||
  process.env.VITE_DEV_AUTH_PASSWORD ||
  'QaTestPass123!';
const CHARACTER_PATH =
  process.env.QA_CHARACTER_PATH ||
  '/character/d760d427-f6c1-4d8f-bd8d-ac429d018678';
const OUT_DIR = resolve(process.cwd(), '.mcp_screenshot/gold-resize-qa');

mkdirSync(OUT_DIR, { recursive: true });

const SIZES = [
  { name: 'tall-narrow', w: 168, h: 480 },
  { name: 'wide-short', w: 520, h: 168 },
  { name: 'square', w: 260, h: 260 },
  { name: 'tiny', w: 200, h: 160 },
  { name: 'medium', w: 320, h: 300 },
  { name: 'large', w: 420, h: 380 },
];

const MOBILE = { name: 'mobile-flow', w: 390, h: 844 };

const results = [];

function pass(name) {
  results.push({ name, ok: true });
  console.log(`✓ ${name}`);
}

function fail(name, detail) {
  results.push({ name, ok: false, detail });
  console.error(`✗ ${name}: ${detail}`);
}

async function login(page) {
  await page.goto(`${BASE}/login`, { waitUntil: 'networkidle' });
  await page.getByRole('textbox', { name: 'Email' }).fill(QA_EMAIL);
  await page.getByRole('textbox', { name: 'Password' }).fill(QA_PASSWORD);
  await page.locator('form').evaluate(f => f.requestSubmit());
  await page.waitForURL(url => !url.pathname.includes('/login'), {
    timeout: 20000,
  });
}

function findGoldShell(page) {
  return page.evaluate(() => {
    const panels = [...document.querySelectorAll('.combat-grid-panel')];
    const goldPanel = panels.find(p => {
      const title = p.querySelector('.combat-grid-panel-label');
      return title?.textContent?.trim() === 'Gold';
    });
    const shell = goldPanel?.querySelector('.combat-cell-shell');
    const editor = goldPanel?.querySelector('.gold-vault');
    const scroll = goldPanel?.querySelector('.gold-studio-scroll');
    return {
      found: Boolean(shell && editor),
      shellClass: shell?.className ?? null,
    };
  });
}

async function assertGoldAtSize(page, size, mode = 'grid') {
  if (mode === 'grid') {
    await page.setViewportSize({ width: 1400, height: 900 });
  } else {
    await page.setViewportSize({ width: size.w, height: size.h });
  }

  const applied = await page.evaluate(
    ({ w, h, mode: m }) => {
      if (m === 'mobile') {
        const zone = document.querySelector('#equipment-gold');
        const editor = zone?.querySelector('.gold-vault');
        if (!editor) return { ok: false, reason: 'mobile gold zone missing' };
        const rect = editor.getBoundingClientRect();
        return {
          ok: rect.height > 80 && rect.width > 100,
          editorH: rect.height,
          editorW: rect.width,
          overflow: false,
        };
      }

      const panels = [...document.querySelectorAll('.combat-grid-panel')];
      const goldPanel = panels.find(p => {
        const title = p.querySelector('.combat-grid-panel-label');
        return title?.textContent?.trim() === 'Gold';
      });
      const shell = goldPanel?.querySelector('.combat-cell-shell');
      const editor = goldPanel?.querySelector('.gold-vault');
      const scroll = goldPanel?.querySelector('.gold-studio-scroll');
      if (!shell || !editor) {
        return { ok: false, reason: 'gold panel or editor missing' };
      }

      shell.style.width = `${w}px`;
      shell.style.height = `${h}px`;
      shell.style.minWidth = `${w}px`;
      shell.style.minHeight = `${h}px`;
      shell.style.maxWidth = `${w}px`;
      shell.style.maxHeight = `${h}px`;

      void shell.offsetHeight;

      const shellRect = shell.getBoundingClientRect();
      const editorRect = editor.getBoundingClientRect();
      const scrollRect = scroll?.getBoundingClientRect();
      const rows = editor.querySelectorAll('.gold-vault-drawer').length;
      const buttons = editor.querySelectorAll('button').length;
      const coinsToggle = Boolean(
        editor.querySelector('.gold-vault-coins-toggle')
      );

      const shellStyle = getComputedStyle(shell);
      const scrollStyle = scroll ? getComputedStyle(scroll) : null;
      const editorOverflows =
        editorRect.bottom > shellRect.bottom + 2 &&
        scrollStyle?.overflowY !== 'auto' &&
        scrollStyle?.overflowY !== 'scroll';

      return {
        ok:
          shellRect.width >= w - 4 &&
          shellRect.height >= h - 4 &&
          editorRect.height > 40 &&
          editorRect.width > 60 &&
          rows >= 3 &&
          buttons >= 6 &&
          Boolean(coinsToggle),
        shellW: shellRect.width,
        shellH: shellRect.height,
        editorH: editorRect.height,
        editorW: editorRect.width,
        scrollH: scrollRect?.height ?? 0,
        rows,
        buttons,
        overflow: editorOverflows,
      };
    },
    { w: size.w, h: size.h, mode }
  );

  await page.waitForTimeout(350);

  const shotPath = `${OUT_DIR}/${mode}-${size.name}.png`;
  if (mode === 'grid') {
    const goldPanel = page.locator('.combat-grid-panel').filter({
      has: page.locator('.combat-grid-panel-label', { hasText: /^Gold$/ }),
    });
    if (await goldPanel.count()) {
      await goldPanel.first().screenshot({ path: shotPath });
    }
  } else {
    await page.locator('#equipment-gold').screenshot({ path: shotPath });
  }

  if (!applied.ok) {
    fail(`${mode} ${size.name}`, applied.reason ?? 'layout check failed');
    return;
  }
  if (applied.overflow) {
    fail(`${mode} ${size.name}`, 'editor overflows shell without scroll');
    return;
  }
  pass(
    `${mode} ${size.name} (${Math.round(applied.shellW ?? applied.editorW)}×${Math.round(applied.shellH ?? applied.editorH)} editor ${Math.round(applied.editorH)}px, ${applied.rows} rows)`
  );
}

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage();

try {
  await login(page);
  await page.goto(`${BASE}${CHARACTER_PATH}`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1200);

  await page.getByRole('tab', { name: /Equipment/i }).click();
  await page.waitForTimeout(1000);

  const hasGold = await findGoldShell(page);
  if (!hasGold.found) {
    fail('setup', 'Gold grid panel not found');
  } else {
    pass('Gold panel present on equipment tab');
  }

  for (const size of SIZES) {
    await assertGoldAtSize(page, size, 'grid');
  }

  await page.setViewportSize({ width: MOBILE.w, height: MOBILE.h });
  await page.waitForTimeout(500);
  await assertGoldAtSize(page, MOBILE, 'mobile');
} catch (err) {
  fail('Unexpected', err instanceof Error ? err.message : String(err));
  await page.screenshot({ path: `${OUT_DIR}/error.png`, fullPage: true });
} finally {
  await browser.close();
}

const failed = results.filter(r => !r.ok);
console.log(`\nScreenshots: ${OUT_DIR}`);
console.log(`${results.length - failed.length}/${results.length} checks passed`);
process.exit(failed.length ? 1 : 0);
