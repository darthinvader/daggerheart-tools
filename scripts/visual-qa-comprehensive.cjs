/**
 * Daggerheart Tools — Comprehensive Visual QA Pipeline
 *
 * Features:
 * - Parallel static screenshot capture (all routes × themes × viewports)
 * - Fixed scrolling for content-visibility: auto containers
 * - Interactive scenario testing (modals, forms, toggles, drawers)
 * - Auth mocking for protected routes
 * - HTML report with thumbnails, annotations, and visual bug flags
 */

const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

// ─── Configuration ───────────────────────────────────────────────────────────

const PREVIEW_PORT = 4173;
const PREVIEW_URL = `http://localhost:${PREVIEW_PORT}`;
const CONCURRENCY = 3;
const OUTPUT_ROOT = path.join(process.cwd(), 'visual-qa');

const VIEWPORTS = [
  { name: 'mobile', width: 375, height: 667 },
  { name: 'tablet', width: 768, height: 1024 },
  { name: 'desktop', width: 1280, height: 720 },
  { name: 'wide', width: 1920, height: 1080 },
];

const THEMES = [
  { name: 'light', class: '', storageValue: 'light' },
  { name: 'dark', class: 'dark', storageValue: 'dark' },
];

// ─── Routes ──────────────────────────────────────────────────────────────────

const PUBLIC_ROUTES = [
  { name: 'home', path: '/' },
  { name: 'login', path: '/login' },
  { name: 'references', path: '/references' },
  { name: 'references-ancestries', path: '/references/ancestries' },
  { name: 'references-classes', path: '/references/classes' },
  { name: 'references-communities', path: '/references/communities' },
  { name: 'references-domain-cards', path: '/references/domain-cards' },
  { name: 'references-equipment', path: '/references/equipment' },
  { name: 'references-environments', path: '/references/environments' },
  { name: 'references-adversaries', path: '/references/adversaries' },
  { name: 'references-gm-moves', path: '/references/gm-moves' },
  { name: 'references-inventory', path: '/references/inventory' },
  { name: 'rules', path: '/rules' },
  { name: 'rules-character-creation', path: '/rules/character-creation' },
  { name: 'rules-core-mechanics', path: '/rules/core-mechanics' },
  { name: 'rules-combat', path: '/rules/combat' },
  { name: 'rules-downtime-advancement', path: '/rules/downtime-advancement' },
  { name: 'rules-campaign-frames', path: '/rules/campaign-frames' },
  {
    name: 'rules-adversaries-environments',
    path: '/rules/adversaries-environments',
  },
  { name: 'rules-gm-guide', path: '/rules/gm-guide' },
  { name: 'homebrew', path: '/homebrew' },
  { name: 'homebrew-browse', path: '/homebrew/browse' },
  { name: 'schedule', path: '/schedule' },
];

const AUTH_ROUTES = [
  { name: 'character', path: '/character' },
  { name: 'character-new', path: '/character/new' },
  { name: 'gm', path: '/gm' },
  { name: 'gm-battle-tracker', path: '/gm/battle-tracker' },
  { name: 'gm-campaigns', path: '/gm/campaigns' },
  { name: 'gm-scheduling', path: '/gm/scheduling' },
  { name: 'gm-soundboard', path: '/gm/soundboard' },
  { name: 'gm-saved-encounters', path: '/gm/saved-encounters' },
];

const REDIRECT_ROUTES = [
  { name: 'character-redirect', path: '/character' },
  { name: 'character-new-redirect', path: '/character/new' },
  { name: 'gm-redirect', path: '/gm' },
];

// ─── Utilities ───────────────────────────────────────────────────────────────

function ensureDir(dir) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

function timestampDir() {
  const now = new Date();
  const pad = n => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}T${pad(now.getHours())}-${pad(now.getMinutes())}-${pad(now.getSeconds())}`;
}

async function waitForServer(url, timeoutMs = 30000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.status === 200) return true;
    } catch {
      // ignore
    }
    await new Promise(r => setTimeout(r, 500));
  }
  throw new Error(`Server ${url} did not start within ${timeoutMs}ms`);
}

// ─── Improved Scrolling ──────────────────────────────────────────────────────

async function forceAllContentVisible(page) {
  await page.evaluate(async () => {
    const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

    // 1. Find ALL scrollable containers (not just window)
    const scrollables = Array.from(
      document.querySelectorAll(
        '.overflow-y-auto, .overflow-auto, [data-radix-scroll-area-viewport]'
      )
    );

    // 2. Scroll each container to bottom and back
    for (const el of scrollables) {
      const maxScroll = el.scrollHeight - el.clientHeight;
      const step = Math.max(el.clientHeight / 2, 200);
      for (let y = 0; y <= maxScroll; y += step) {
        el.scrollTop = y;
        await delay(100);
      }
      el.scrollTop = 0;
      await delay(50);
    }

    // 3. Also scroll the main window
    const bodyHeight =
      document.body.scrollHeight || document.documentElement.scrollHeight;
    const winStep = Math.max(window.innerHeight / 2, 300);
    for (let y = 0; y < bodyHeight; y += winStep) {
      window.scrollTo(0, y);
      await delay(100);
    }
    window.scrollTo(0, 0);

    // 4. Force content-visibility: visible on ALL elements
    //    This catches both inline styles AND CSS class-based rules
    const allEls = document.querySelectorAll('*');
    for (const el of allEls) {
      const style = window.getComputedStyle(el);
      if (
        style.contentVisibility === 'auto' ||
        el.style.contentVisibility === 'auto'
      ) {
        el.style.contentVisibility = 'visible';
      }
    }

    // 5. Disable CSS animations and transitions to avoid capture artifacts
    const styleTag = document.createElement('style');
    styleTag.textContent = `
      *, *::before, *::after {
        animation-duration: 0s !important;
        animation-delay: 0s !important;
        transition-duration: 0s !important;
        transition-delay: 0s !important;
      }
    `;
    document.head.appendChild(styleTag);

    await delay(300);
  });
}

// ─── Auth Mocking ────────────────────────────────────────────────────────────

const FAKE_USER = {
  id: '00000000-0000-0000-0000-000000000001',
  aud: 'authenticated',
  role: 'authenticated',
  email: 'qa@daggerheart.tools',
  email_confirmed_at: new Date().toISOString(),
  app_metadata: { provider: 'email', providers: ['email'] },
  user_metadata: { name: 'QA Tester' },
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
};

const FAKE_ACCESS_TOKEN =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.' +
  Buffer.from(
    JSON.stringify({
      sub: FAKE_USER.id,
      aud: 'authenticated',
      role: 'authenticated',
      email: FAKE_USER.email,
      iat: Math.floor(Date.now() / 1000),
      exp: Math.floor(Date.now() / 1000) + 86400,
    })
  ).toString('base64') +
  '.fake-signature';

const FAKE_SESSION = {
  access_token: FAKE_ACCESS_TOKEN,
  refresh_token: 'fake-refresh-token',
  user: FAKE_USER,
  token_type: 'bearer',
  expires_in: 3600,
  expires_at: Math.floor(Date.now() / 1000) + 3600,
};

const STORAGE_KEY = 'sb-example-auth-token';

async function setupAuthMock(page) {
  await page.addInitScript(
    ({ key, sessionJson }) => {
      const session = JSON.parse(sessionJson);
      const origGetItem = Storage.prototype.getItem;
      Storage.prototype.getItem = function (k) {
        if (k === key) return JSON.stringify(session);
        return origGetItem.call(this, k);
      };
      const origFetch = window.fetch;
      window.fetch = async function (input, init) {
        const url = typeof input === 'string' ? input : input.url;
        if (url.includes('/auth/v1/user')) {
          return new Response(JSON.stringify(session.user), {
            status: 200,
            headers: { 'content-type': 'application/json' },
          });
        }
        if (url.includes('/auth/v1/token?grant_type=refresh_token')) {
          return new Response(JSON.stringify({ session, user: session.user }), {
            status: 200,
            headers: { 'content-type': 'application/json' },
          });
        }
        return origFetch.call(this, input, init);
      };
    },
    { key: STORAGE_KEY, sessionJson: JSON.stringify(FAKE_SESSION) }
  );
}

async function setupTheme(page, theme) {
  await page.evaluate(t => {
    localStorage.setItem('vite-ui-theme', t.storageValue);
    document.documentElement.classList.remove('dark', 'light');
    if (t.class) document.documentElement.classList.add(t.class);
  }, theme);
}

// ─── Screenshot Capture ──────────────────────────────────────────────────────

async function capturePage(browser, task, outputDir, results) {
  const { route, viewport, theme, isAuth, label } = task;
  const context = await browser.newContext({ viewport });
  const page = await context.newPage();

  try {
    if (isAuth) await setupAuthMock(page);

    const url = `${PREVIEW_URL}${route.path}`;
    await page.goto(url, { waitUntil: 'networkidle', timeout: 30000 });
    await page.mouse.move(viewport.width - 1, viewport.height - 1);

    // Apply theme and reload
    await setupTheme(page, theme);
    await page.reload({ waitUntil: 'networkidle', timeout: 30000 });
    await page.mouse.move(viewport.width - 1, viewport.height - 1);
    await page.waitForTimeout(600);

    // Force all lazy content to render
    await forceAllContentVisible(page);
    await page.waitForTimeout(200);

    const suffix = label ? `__${label}` : '';
    const fileName = `${route.name}__${theme.name}__${viewport.name}${suffix}.png`;
    const filePath = path.join(outputDir, fileName);
    await page.screenshot({ path: filePath, fullPage: true });

    const stats = fs.statSync(filePath);
    const isBlank = stats.size < 5000;

    results.push({
      route: route.name,
      path: route.path,
      theme: theme.name,
      viewport: viewport.name,
      label: label || 'static',
      fileName,
      filePath,
      size: stats.size,
      isBlank,
      passed: !isBlank,
    });

    console.log(`  ✓ ${fileName} (${(stats.size / 1024).toFixed(1)} KB)`);
    await context.close();
    return page; // return for scenarios that need the page
  } catch (err) {
    console.error(
      `  ✗ ${route.name}__${theme.name}__${viewport.name}: ${err.message}`
    );
    results.push({
      route: route.name,
      path: route.path,
      theme: theme.name,
      viewport: viewport.name,
      label: label || 'static',
      fileName: `${route.name}__${theme.name}__${viewport.name}${label ? '__' + label : ''}.png`,
      filePath: null,
      size: 0,
      isBlank: true,
      passed: false,
      error: err.message,
    });
    await context.close();
    return null;
  }
}

// ─── Interactive Scenarios ───────────────────────────────────────────────────

async function runScenario(browser, scenario, outputDir, results) {
  const { name, route, viewport, theme, actions } = scenario;
  const context = await browser.newContext({ viewport });
  const page = await context.newPage();

  try {
    if (route.isAuth) await setupAuthMock(page);

    await page.goto(`${PREVIEW_URL}${route.path}`, {
      waitUntil: 'networkidle',
      timeout: 30000,
    });
    await setupTheme(page, theme);
    await page.reload({ waitUntil: 'networkidle', timeout: 30000 });
    await page.waitForTimeout(600);
    await page.mouse.move(viewport.width - 1, viewport.height - 1);

    for (let i = 0; i < actions.length; i++) {
      const action = actions[i];
      const stepLabel = `step${i + 1}_${action.name}`;

      try {
        if (action.click) {
          const el = await page.locator(action.click).first();
          if (await el.isVisible().catch(() => false)) {
            await el.click({ timeout: 5000 });
            await page.waitForTimeout(action.wait || 400);
          } else {
            console.log(
              `    ⚠️  ${name}: "${action.click}" not visible, skipping`
            );
            continue;
          }
        }
        if (action.type) {
          const el = await page.locator(action.type.selector).first();
          if (await el.isVisible().catch(() => false)) {
            await el.fill(action.type.text);
            await page.waitForTimeout(action.wait || 400);
          }
        }
        if (action.hover) {
          const el = await page.locator(action.hover).first();
          if (await el.isVisible().catch(() => false)) {
            await el.hover();
            await page.waitForTimeout(action.wait || 400);
          }
        }
        if (action.scroll) {
          await forceAllContentVisible(page);
        }
        if (action.wait) {
          await page.waitForTimeout(action.wait);
        }

        const fileName = `${route.name}__${theme.name}__${viewport.name}__${stepLabel}.png`;
        const filePath = path.join(outputDir, fileName);
        await page.screenshot({
          path: filePath,
          fullPage: action.fullPage !== false,
        });

        const stats = fs.statSync(filePath);
        results.push({
          route: route.name,
          path: route.path,
          theme: theme.name,
          viewport: viewport.name,
          label: stepLabel,
          fileName,
          filePath,
          size: stats.size,
          isBlank: stats.size < 5000,
          passed: stats.size >= 5000,
        });
        console.log(`  ✓ ${fileName} (${(stats.size / 1024).toFixed(1)} KB)`);
      } catch (err) {
        console.error(`  ✗ ${route.name} ${stepLabel}: ${err.message}`);
      }
    }

    await context.close();
  } catch (err) {
    console.error(`  ✗ Scenario ${name}: ${err.message}`);
    await context.close();
  }
}

// ─── Scenario Definitions ────────────────────────────────────────────────────

function buildScenarios() {
  const scenarios = [];

  const add = (name, route, viewports, themes, actions) => {
    for (const vp of viewports) {
      for (const theme of themes) {
        scenarios.push({ name, route, viewport: vp, theme, actions });
      }
    }
  };

  // ── Character Creation ──
  add(
    'char-create-class-click',
    { name: 'character-new', path: '/character/new', isAuth: true },
    [VIEWPORTS[2]], // desktop only for interactive
    [THEMES[0]],
    [
      { name: 'initial' },
      { name: 'click-bard', click: 'text=Bard', wait: 600 },
      {
        name: 'click-show-features',
        click: 'text=Show All Features',
        wait: 600,
      },
    ]
  );

  add(
    'char-create-multiclass',
    { name: 'character-new', path: '/character/new', isAuth: true },
    [VIEWPORTS[2]],
    [THEMES[0]],
    [
      { name: 'initial' },
      { name: 'toggle-multiclass', click: 'text=Multiclass', wait: 500 },
      { name: 'click-homebrew-tab', click: 'text=Homebrew', wait: 500 },
      { name: 'click-custom-tab', click: 'text=Custom', wait: 500 },
    ]
  );

  // ── Login Form ──
  add(
    'login-form',
    { name: 'login', path: '/login', isAuth: false },
    [VIEWPORTS[2], VIEWPORTS[0]],
    [THEMES[0]],
    [
      { name: 'initial' },
      { name: 'focus-email', click: 'input[type="email"]', wait: 300 },
      {
        name: 'type-email',
        type: { selector: 'input[type="email"]', text: 'qa@daggerheart.tools' },
        wait: 300,
      },
      { name: 'focus-password', click: 'input[type="password"]', wait: 300 },
      {
        name: 'type-password',
        type: { selector: 'input[type="password"]', text: 'TestPassword123!' },
        wait: 300,
      },
      { name: 'submit-click', click: 'button:has-text("Sign In")', wait: 600 },
    ]
  );

  // ── References — Domain Cards filters ──
  add(
    'domain-cards-filters',
    {
      name: 'references-domain-cards',
      path: '/references/domain-cards',
      isAuth: false,
    },
    [VIEWPORTS[2]],
    [THEMES[0], THEMES[1]],
    [
      { name: 'initial' },
      { name: 'click-arcana-filter', click: 'text=Arcana', wait: 500 },
      { name: 'click-blade-filter', click: 'text=Blade', wait: 500 },
      { name: 'click-all', click: 'text=All', wait: 500 },
    ]
  );

  // ── References — Equipment search ──
  add(
    'equipment-search',
    {
      name: 'references-equipment',
      path: '/references/equipment',
      isAuth: false,
    },
    [VIEWPORTS[2]],
    [THEMES[0]],
    [
      { name: 'initial' },
      {
        name: 'type-search',
        type: {
          selector:
            'input[placeholder*="Search"], input[placeholder*="search"]',
          text: 'sword',
        },
        wait: 800,
      },
    ]
  );

  // ── GM Battle Tracker ──
  add(
    'battle-tracker-actions',
    { name: 'gm-battle-tracker', path: '/gm/battle-tracker', isAuth: true },
    [VIEWPORTS[2]],
    [THEMES[0]],
    [
      { name: 'initial' },
      {
        name: 'click-character-btn',
        click: 'button:has-text("Character")',
        wait: 600,
      },
      {
        name: 'click-adversary-btn',
        click: 'button:has-text("Adversary")',
        wait: 600,
      },
    ]
  );

  // ── GM Soundboard ──
  add(
    'soundboard-interact',
    { name: 'gm-soundboard', path: '/gm/soundboard', isAuth: true },
    [VIEWPORTS[2]],
    [THEMES[0]],
    [{ name: 'initial' }]
  );

  // ── Homebrew ──
  add(
    'homebrew-interact',
    { name: 'homebrew', path: '/homebrew', isAuth: true },
    [VIEWPORTS[2]],
    [THEMES[0]],
    [{ name: 'initial' }]
  );

  // ── Mobile Nav ──
  add(
    'mobile-nav',
    { name: 'home', path: '/', isAuth: false },
    [VIEWPORTS[0]],
    [THEMES[0]],
    [
      { name: 'initial' },
      {
        name: 'click-hamburger',
        click:
          'button[aria-label*="menu"], button[aria-label*="Menu"], [data-mobile-menu-trigger]',
        wait: 500,
      },
    ]
  );

  // ── References — Ancestries mobile scroll ──
  add(
    'ancestries-mobile-scroll',
    {
      name: 'references-ancestries',
      path: '/references/ancestries',
      isAuth: false,
    },
    [VIEWPORTS[0]],
    [THEMES[0]],
    [{ name: 'initial' }, { name: 'scroll-bottom', scroll: true, wait: 500 }]
  );

  // ── GM Campaigns ──
  add(
    'gm-campaigns-interact',
    { name: 'gm-campaigns', path: '/gm/campaigns', isAuth: true },
    [VIEWPORTS[2]],
    [THEMES[0]],
    [{ name: 'initial' }]
  );

  return scenarios;
}

// ─── HTML Report Generator ───────────────────────────────────────────────────

function generateReport(outputDir, results) {
  const total = results.length;
  const passed = results.filter(r => r.passed).length;
  const blank = results.filter(r => r.isBlank).length;
  const errors = results.filter(r => r.error).length;

  // Group by route
  const byRoute = {};
  for (const r of results) {
    if (!byRoute[r.route]) byRoute[r.route] = [];
    byRoute[r.route].push(r);
  }

  let rows = '';
  for (const [routeName, items] of Object.entries(byRoute)) {
    rows += `<tr><td colspan="7" style="background:#1a1a1a;padding:8px 12px;font-weight:bold;color:#fff;">${routeName} (${items.length})</td></tr>`;
    for (const r of items) {
      const statusColor = r.passed
        ? '#22c55e'
        : r.isBlank
          ? '#ef4444'
          : '#f59e0b';
      const statusText = r.passed ? 'PASS' : r.isBlank ? 'BLANK' : 'WARN';
      const labelText =
        r.label && r.label !== 'static'
          ? `<span style="color:#888;">${r.label}</span>`
          : '';
      rows += `
        <tr>
          <td style="padding:6px 8px;border-bottom:1px solid #222;">${r.theme}</td>
          <td style="padding:6px 8px;border-bottom:1px solid #222;">${r.viewport}</td>
          <td style="padding:6px 8px;border-bottom:1px solid #222;">${labelText}</td>
          <td style="padding:6px 8px;border-bottom:1px solid #222;"><span style="color:${statusColor};font-weight:bold;">${statusText}</span></td>
          <td style="padding:6px 8px;border-bottom:1px solid #222;">${r.size ? (r.size / 1024).toFixed(1) + ' KB' : 'N/A'}</td>
          <td style="padding:6px 8px;border-bottom:1px solid #222;font-size:11px;color:#aaa;">${r.error || ''}</td>
          <td style="padding:6px 8px;border-bottom:1px solid #222;">
            ${r.filePath ? `<a href="${r.fileName}" target="_blank"><img src="${r.fileName}" style="max-width:100px;max-height:60px;border:1px solid #444;"></a>` : 'N/A'}
          </td>
        </tr>
      `;
    }
  }

  const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Daggerheart Comprehensive Visual QA Report</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; background: #0a0a0a; color: #e0e0e0; margin: 0; padding: 24px; }
    h1 { margin-top: 0; }
    .stats { display: flex; gap: 16px; margin-bottom: 24px; flex-wrap: wrap; }
    .stat-box { background: #141414; border: 1px solid #2a2a2a; border-radius: 8px; padding: 14px; min-width: 100px; }
    .stat-box .value { font-size: 26px; font-weight: bold; }
    .stat-box .label { font-size: 11px; color: #666; text-transform: uppercase; margin-top: 4px; }
    table { width: 100%; border-collapse: collapse; font-size: 12px; }
    th { text-align: left; padding: 10px 8px; background: #1a1a1a; border-bottom: 2px solid #333; position: sticky; top: 0; }
    tr:hover td { background: #111; }
  </style>
</head>
<body>
  <h1>🔍 Daggerheart Comprehensive Visual QA Report</h1>
  <p style="color:#888;">Generated: ${new Date().toISOString()}</p>
  <div class="stats">
    <div class="stat-box"><div class="value" style="color:#fff;">${total}</div><div class="label">Total Screenshots</div></div>
    <div class="stat-box"><div class="value" style="color:#22c55e;">${passed}</div><div class="label">Passed</div></div>
    <div class="stat-box"><div class="value" style="color:#ef4444;">${blank}</div><div class="label">Blank</div></div>
    <div class="stat-box"><div class="value" style="color:#f59e0b;">${errors}</div><div class="label">Errors</div></div>
  </div>
  <table>
    <thead>
      <tr>
        <th>Theme</th><th>Viewport</th><th>Label</th><th>Status</th><th>Size</th><th>Error</th><th>Preview</th>
      </tr>
    </thead>
    <tbody>${rows}</tbody>
  </table>
</body>
</html>`;

  fs.writeFileSync(path.join(outputDir, 'report.html'), html);
  console.log(`\n📊 Report: ${path.join(outputDir, 'report.html')}`);
}

// ─── Main ────────────────────────────────────────────────────────────────────

async function run() {
  const startTime = Date.now();
  const runDir = path.join(OUTPUT_ROOT, timestampDir());
  ensureDir(runDir);

  console.log('🔧 Building project...');
  const buildProc = spawn('npx', ['pnpm@latest', 'build'], {
    stdio: 'inherit',
  });
  await new Promise((resolve, reject) => {
    buildProc.on('close', code =>
      code === 0
        ? resolve()
        : reject(new Error(`Build failed with code ${code}`))
    );
  });

  console.log('🚀 Starting preview server...');
  const server = spawn(
    'npx',
    ['pnpm@latest', 'exec', 'vite', 'preview', '--port', String(PREVIEW_PORT)],
    {
      stdio: 'pipe',
      detached: false,
    }
  );
  server.stdout.on('data', d => process.stdout.write(d));
  server.stderr.on('data', d => process.stderr.write(d));

  try {
    await waitForServer(PREVIEW_URL, 30000);
    console.log(`✅ Server ready at ${PREVIEW_URL}\n`);

    const browser = await chromium.launch({
      headless: true,
      executablePath: '/usr/bin/chromium',
    });

    // ── Static Capture Tasks ──
    const staticTasks = [];
    for (const route of PUBLIC_ROUTES) {
      for (const theme of THEMES) {
        for (const vp of VIEWPORTS) {
          staticTasks.push({ route, theme, viewport: vp, isAuth: false });
        }
      }
    }
    for (const route of AUTH_ROUTES) {
      for (const theme of THEMES) {
        for (const vp of VIEWPORTS) {
          staticTasks.push({ route, theme, viewport: vp, isAuth: true });
        }
      }
    }
    for (const route of REDIRECT_ROUTES) {
      for (const theme of THEMES) {
        for (const vp of VIEWPORTS) {
          staticTasks.push({ route, theme, viewport: vp, isAuth: false });
        }
      }
    }

    const scenarioTasks = buildScenarios();
    const totalTasks = staticTasks.length + scenarioTasks.length;
    console.log(
      `📸 Capturing ${staticTasks.length} static + ${scenarioTasks.length} scenario = ${totalTasks} total screenshots\n`
    );

    const results = [];
    let completed = 0;

    // Worker for static captures
    async function staticWorker() {
      while (staticTasks.length > 0) {
        const task = staticTasks.shift();
        await capturePage(browser, task, runDir, results);
        completed++;
        if (completed % 10 === 0 || completed === totalTasks) {
          console.log(`  Progress: ${completed}/${totalTasks}`);
        }
      }
    }

    // Worker for scenarios
    async function scenarioWorker() {
      while (scenarioTasks.length > 0) {
        const task = scenarioTasks.shift();
        await runScenario(browser, task, runDir, results);
        completed++;
        if (completed % 10 === 0 || completed === totalTasks) {
          console.log(`  Progress: ${completed}/${totalTasks}`);
        }
      }
    }

    const workers = [
      ...Array.from(
        {
          length: Math.min(
            CONCURRENCY,
            staticTasks.length + scenarioTasks.length
          ),
        },
        () => staticWorker()
      ),
      ...Array.from({ length: Math.min(2, scenarioTasks.length) }, () =>
        scenarioWorker()
      ),
    ];
    await Promise.all(workers);

    await browser.close();
    generateReport(runDir, results);

    const duration = ((Date.now() - startTime) / 1000).toFixed(1);
    const passedCount = results.filter(r => r.passed).length;
    const blankCount = results.filter(r => r.isBlank).length;
    console.log(`\n✅ Done in ${duration}s`);
    console.log(
      `   Total: ${results.length}, Passed: ${passedCount}, Blank: ${blankCount}`
    );
    console.log(`   Output: ${runDir}`);

    if (blankCount > 0) {
      console.log(
        `\n⚠️  ${blankCount} blank screenshots detected — review report.html`
      );
      process.exitCode = 1;
    }
  } finally {
    server.kill('SIGTERM');
  }
}

run().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});
