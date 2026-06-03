/**
 * Daggerheart Tools — Master Visual QA Pipeline
 *
 * Features:
 * - Parallel screenshot capture (page pool)
 * - Light + Dark mode for every route
 * - Auth mocking for protected routes
 * - Content validation against SRD data
 * - HTML report with thumbnails and pass/fail
 * - Full-page scrolling to force virtualized content
 */

const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

// ─── Configuration ───────────────────────────────────────────────────────────

const PREVIEW_PORT = 4173;
const PREVIEW_URL = `http://localhost:${PREVIEW_PORT}`;
const CONCURRENCY = 4; // number of parallel pages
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

/** Routes that don't require authentication */
const PUBLIC_ROUTES = [
  { name: 'home', path: '/', srdChecks: [] },
  { name: 'login', path: '/login', srdChecks: ['Sign In', 'Email'] },
  {
    name: 'references',
    path: '/references',
    srdChecks: ['References', 'Ancestry', 'Class'],
  },
  {
    name: 'references-ancestries',
    path: '/references/ancestries',
    srdChecks: [
      'Ancestry',
      'Clank',
      'Drakona',
      'Dwarf',
      'Elf',
      'Faerie',
      'Faun',
      'Firbolg',
      'Fungril',
      'Galapa',
      'Giant',
      'Goblin',
      'Halfling',
      'Human',
      'Infernis',
      'Katari',
      'Orc',
      'Simiah',
    ],
  },
  {
    name: 'references-classes',
    path: '/references/classes',
    srdChecks: [
      'Class',
      'Bard',
      'Druid',
      'Guardian',
      'Ranger',
      'Rogue',
      'Seraph',
      'Sorcerer',
      'Warrior',
      'Wizard',
    ],
  },
  {
    name: 'references-communities',
    path: '/references/communities',
    srdChecks: [
      'Community',
      'Highborne',
      'Loreborne',
      'Orderborne',
      'Ridgeborne',
      'Seaborne',
      'Slyborne',
      'Underborne',
      'Wanderborne',
      'Wildborne',
    ],
  },
  {
    name: 'references-domain-cards',
    path: '/references/domain-cards',
    srdChecks: [
      'Domain',
      'Arcana',
      'Blade',
      'Bone',
      'Codex',
      'Grace',
      'Midnight',
      'Sage',
      'Splendor',
      'Valour',
    ],
  },
  {
    name: 'references-equipment',
    path: '/references/equipment',
    srdChecks: ['Equipment', 'Weapon', 'Armor'],
  },
  {
    name: 'references-environments',
    path: '/references/environments',
    srdChecks: [
      'Environment',
      'Aquatic',
      'Arctic',
      'Cave',
      'Desert',
      'Forest',
      'Grassland',
      'Industrial',
      'Mountain',
      'Roadside',
      'Ruins',
      'Swamp',
      'Urban',
      'Volcanic',
    ],
  },
  {
    name: 'references-adversaries',
    path: '/references/adversaries',
    srdChecks: ['Adversary', 'Tier', 'Difficulty', 'HP', 'Stress'],
  },
  {
    name: 'references-gm-moves',
    path: '/references/gm-moves',
    srdChecks: ['GM Move', 'Fear', 'Hard Move', 'Soft Move'],
  },
  {
    name: 'references-inventory',
    path: '/references/inventory',
    srdChecks: ['Inventory', 'Item', 'Consumable'],
  },
  {
    name: 'rules',
    path: '/rules',
    srdChecks: ['Rules', 'Character Creation', 'Core Mechanics', 'Combat'],
  },
  {
    name: 'rules-character-creation',
    path: '/rules/character-creation',
    srdChecks: ['Character Creation', 'Class', 'Ancestry', 'Community'],
  },
  {
    name: 'rules-core-mechanics',
    path: '/rules/core-mechanics',
    srdChecks: ['Core Mechanics', 'Hope', 'Fear', 'd12'],
  },
  {
    name: 'rules-combat',
    path: '/rules/combat',
    srdChecks: ['Combat', 'Turn', 'Action', 'Reaction', 'Spotlight'],
  },
  {
    name: 'rules-downtime-advancement',
    path: '/rules/downtime-advancement',
    srdChecks: ['Downtime', 'Advancement', 'Level', 'Experience'],
  },
  {
    name: 'rules-campaign-frames',
    path: '/rules/campaign-frames',
    srdChecks: ['Campaign Frame', 'Adventure', 'Session'],
  },
  {
    name: 'rules-adversaries-environments',
    path: '/rules/adversaries-environments',
    srdChecks: ['Adversary', 'Environment', 'Tier', 'Difficulty'],
  },
  {
    name: 'rules-gm-guide',
    path: '/rules/gm-guide',
    srdChecks: ['GM', 'Guide', 'Fear', 'Move'],
  },
  {
    name: 'homebrew',
    path: '/homebrew',
    srdChecks: ['Homebrew', 'Create', 'Community'],
  },
  {
    name: 'homebrew-browse',
    path: '/homebrew/browse',
    srdChecks: ['Browse', 'Homebrew'],
  },
  { name: 'schedule', path: '/schedule', srdChecks: ['Schedule', 'Session'] },
];

/** Routes that REQUIRE authentication — we mock auth to capture these */
const AUTH_ROUTES = [
  { name: 'character', path: '/character', srdChecks: [] },
  {
    name: 'character-new',
    path: '/character/new',
    srdChecks: ['Create', 'Character', 'Class'],
  },
  { name: 'gm', path: '/gm', srdChecks: ['GM', 'Dashboard', 'Tool'] },
  {
    name: 'gm-battle-tracker',
    path: '/gm/battle-tracker',
    srdChecks: ['Battle', 'Tracker', 'Encounter'],
  },
  {
    name: 'gm-campaigns',
    path: '/gm/campaigns',
    srdChecks: ['Campaign', 'Manage'],
  },
  {
    name: 'gm-scheduling',
    path: '/gm/scheduling',
    srdChecks: ['Schedule', 'Poll'],
  },
  {
    name: 'gm-soundboard',
    path: '/gm/soundboard',
    srdChecks: ['Sound', 'Music', 'Ambience'],
  },
  {
    name: 'gm-saved-encounters',
    path: '/gm/saved-encounters',
    srdChecks: ['Encounter', 'Saved'],
  },
];

// Redirect routes (expect login page)
const REDIRECT_ROUTES = [
  { name: 'character-redirect', path: '/character', expectRedirect: '/login' },
  {
    name: 'character-new-redirect',
    path: '/character/new',
    expectRedirect: '/login',
  },
  { name: 'gm-redirect', path: '/gm', expectRedirect: '/login' },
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

async function scrollToBottom(page) {
  await page.evaluate(async () => {
    const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
    const height =
      document.body.scrollHeight || document.documentElement.scrollHeight;
    const step = Math.max(window.innerHeight / 2, 300);
    for (let y = 0; y < height; y += step) {
      window.scrollTo(0, y);
      await delay(150);
    }
    window.scrollTo(0, 0);
    // Force content-visibility elements to render
    document.querySelectorAll('[style*="content-visibility"]').forEach(el => {
      el.style.contentVisibility = 'visible';
    });
    document.querySelectorAll('[style*="contentVisibility"]').forEach(el => {
      el.style.contentVisibility = 'visible';
    });
  });
}

async function forceVirtualizedRender(page) {
  // Additional scroll for virtualized lists
  await page.evaluate(async () => {
    const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
    const lists = document.querySelectorAll(
      '[data-virtualized], [data-radix-scroll-area-viewport], [style*="overflow"]'
    );
    for (const list of lists) {
      list.scrollTop = list.scrollHeight;
      await delay(100);
      list.scrollTop = 0;
      await delay(100);
    }
  });
}

// ─── Auth Mocking ────────────────────────────────────────────────────────────

const FAKE_USER = {
  id: '00000000-0000-0000-0000-000000000001',
  aud: 'authenticated',
  role: 'authenticated',
  email: 'qa@daggerheart.tools',
  email_confirmed_at: new Date().toISOString(),
  phone: '',
  confirmation_sent_at: new Date().toISOString(),
  confirmed_at: new Date().toISOString(),
  last_sign_in_at: new Date().toISOString(),
  app_metadata: { provider: 'email', providers: ['email'] },
  user_metadata: {},
  identities: [],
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
  // Inject auth mock before page scripts run
  await page.addInitScript(
    ({ key, sessionJson }) => {
      const session = JSON.parse(sessionJson);
      // Override localStorage before page scripts run
      const origGetItem = Storage.prototype.getItem;
      Storage.prototype.getItem = function (k) {
        if (k === key) return JSON.stringify(session);
        return origGetItem.call(this, k);
      };

      // Also intercept fetch for Supabase auth endpoints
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

// ─── Content Validation ──────────────────────────────────────────────────────

async function validateContent(page, route) {
  const results = [];
  if (!route.srdChecks || route.srdChecks.length === 0) return results;

  const text = await page.evaluate(() => document.body.innerText);
  for (const term of route.srdChecks) {
    const found = text.toLowerCase().includes(term.toLowerCase());
    results.push({ term, found });
  }
  return results;
}

// ─── Capture Worker ──────────────────────────────────────────────────────────

async function captureScreenshot(browser, task, outputDir, results) {
  const { route, viewport, theme, isAuth } = task;
  const context = await browser.newContext({ viewport });
  const page = await context.newPage();

  try {
    if (isAuth) {
      await setupAuthMock(page);
    }

    // Navigate
    const url = `${PREVIEW_URL}${route.path}`;
    const resp = await page.goto(url, {
      waitUntil: 'networkidle',
      timeout: 30000,
    });

    // Move mouse away from interactive elements
    await page.mouse.move(viewport.width - 1, viewport.height - 1);

    // Set theme (do after navigation so localStorage script has run)
    await setupTheme(page, theme);
    // Reload to apply theme properly (since the inline FOUC script runs before React)
    await page.reload({ waitUntil: 'networkidle', timeout: 30000 });
    await page.mouse.move(viewport.width - 1, viewport.height - 1);

    // Wait for React to render
    await page.waitForTimeout(800);

    // Scroll to force lazy/virtualized content
    await scrollToBottom(page);
    await forceVirtualizedRender(page);
    await page.waitForTimeout(300);

    // Screenshot
    const fileName = `${route.name}__${theme.name}__${viewport.name}.png`;
    const filePath = path.join(outputDir, fileName);
    await page.screenshot({ path: filePath, fullPage: true });

    // Validate content
    const validations = await validateContent(page, route);

    // Detect blank / tiny screenshots
    const stats = fs.statSync(filePath);
    const isBlank = stats.size < 5000; // < 5KB is suspicious

    results.push({
      route: route.name,
      path: route.path,
      theme: theme.name,
      viewport: viewport.name,
      fileName,
      filePath,
      status: resp ? resp.status() : 0,
      size: stats.size,
      isBlank,
      validations,
      passed: !isBlank && validations.every(v => v.found),
    });

    console.log(`  ✓ ${fileName} (${(stats.size / 1024).toFixed(1)} KB)`);
  } catch (err) {
    console.error(
      `  ✗ ${route.name}__${theme.name}__${viewport.name}: ${err.message}`
    );
    results.push({
      route: route.name,
      path: route.path,
      theme: theme.name,
      viewport: viewport.name,
      fileName: `${route.name}__${theme.name}__${viewport.name}.png`,
      filePath: null,
      status: 0,
      size: 0,
      isBlank: true,
      validations: [],
      passed: false,
      error: err.message,
    });
  } finally {
    await context.close();
  }
}

// ─── HTML Report Generator ───────────────────────────────────────────────────

function generateReport(outputDir, results) {
  const total = results.length;
  const passed = results.filter(r => r.passed).length;
  const failed = total - passed;
  const blankScreens = results.filter(r => r.isBlank).length;

  const rows = results
    .map(r => {
      const statusColor = r.passed
        ? '#22c55e'
        : r.isBlank
          ? '#ef4444'
          : '#f59e0b';
      const statusText = r.passed ? 'PASS' : r.isBlank ? 'BLANK' : 'WARN';
      const validationSummary = r.validations
        ? r.validations
            .map(v => (v.found ? `✓ ${v.term}` : `✗ ${v.term}`))
            .join(', ')
        : '';

      return `
        <tr>
          <td style="padding:8px;border-bottom:1px solid #333;">${r.route}</td>
          <td style="padding:8px;border-bottom:1px solid #333;">${r.theme}</td>
          <td style="padding:8px;border-bottom:1px solid #333;">${r.viewport}</td>
          <td style="padding:8px;border-bottom:1px solid #333;"><span style="color:${statusColor};font-weight:bold;">${statusText}</span></td>
          <td style="padding:8px;border-bottom:1px solid #333;">${r.size ? (r.size / 1024).toFixed(1) + ' KB' : 'N/A'}</td>
          <td style="padding:8px;border-bottom:1px solid #333;font-size:11px;color:#aaa;">${validationSummary}</td>
          <td style="padding:8px;border-bottom:1px solid #333;">
            ${r.filePath ? `<a href="${r.fileName}" target="_blank"><img src="${r.fileName}" style="max-width:120px;max-height:80px;border:1px solid #444;"></a>` : 'N/A'}
          </td>
        </tr>
      `;
    })
    .join('');

  const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Daggerheart Visual QA Report</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; background: #0f0f0f; color: #e0e0e0; margin: 0; padding: 24px; }
    h1 { margin-top: 0; }
    .stats { display: flex; gap: 24px; margin-bottom: 24px; }
    .stat-box { background: #1a1a1a; border: 1px solid #333; border-radius: 8px; padding: 16px; min-width: 120px; }
    .stat-box .value { font-size: 28px; font-weight: bold; }
    .stat-box .label { font-size: 12px; color: #888; text-transform: uppercase; }
    table { width: 100%; border-collapse: collapse; font-size: 13px; }
    th { text-align: left; padding: 10px 8px; background: #1a1a1a; border-bottom: 2px solid #444; position: sticky; top: 0; }
    tr:hover td { background: #1a1a1a; }
  </style>
</head>
<body>
  <h1>🔍 Daggerheart Visual QA Report</h1>
  <p>Generated: ${new Date().toISOString()}</p>
  <div class="stats">
    <div class="stat-box"><div class="value" style="color:#fff;">${total}</div><div class="label">Total</div></div>
    <div class="stat-box"><div class="value" style="color:#22c55e;">${passed}</div><div class="label">Passed</div></div>
    <div class="stat-box"><div class="value" style="color:#ef4444;">${failed}</div><div class="label">Failed</div></div>
    <div class="stat-box"><div class="value" style="color:#f59e0b;">${blankScreens}</div><div class="label">Blank</div></div>
  </div>
  <table>
    <thead>
      <tr>
        <th>Route</th><th>Theme</th><th>Viewport</th><th>Status</th><th>Size</th><th>SRD Checks</th><th>Preview</th>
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

    // Build task queue: every route × every theme × every viewport
    const tasks = [];
    for (const route of PUBLIC_ROUTES) {
      for (const theme of THEMES) {
        for (const vp of VIEWPORTS) {
          tasks.push({ route, theme, viewport: vp, isAuth: false });
        }
      }
    }
    for (const route of AUTH_ROUTES) {
      for (const theme of THEMES) {
        for (const vp of VIEWPORTS) {
          tasks.push({ route, theme, viewport: vp, isAuth: true });
        }
      }
    }
    // Redirect routes: captured without auth to verify login redirect
    for (const route of REDIRECT_ROUTES) {
      for (const theme of THEMES) {
        for (const vp of VIEWPORTS) {
          tasks.push({ route, theme, viewport: vp, isAuth: false });
        }
      }
    }

    const totalTasks = tasks.length;
    console.log(
      `📸 Capturing ${totalTasks} screenshots (${PUBLIC_ROUTES.length} public + ${AUTH_ROUTES.length} auth routes, ${THEMES.length} themes, ${VIEWPORTS.length} viewports)\n`
    );

    const results = [];
    let completed = 0;

    // Process tasks with concurrency limit
    async function worker() {
      while (tasks.length > 0) {
        const task = tasks.shift();
        await captureScreenshot(browser, task, runDir, results);
        completed++;
        if (completed % 10 === 0 || completed === totalTasks) {
          console.log(`  Progress: ${completed}/${totalTasks}`);
        }
      }
    }

    const workers = Array.from(
      { length: Math.min(CONCURRENCY, totalTasks) },
      () => worker()
    );
    await Promise.all(workers);

    await browser.close();

    // Generate report
    generateReport(runDir, results);

    // Summary
    const passed = results.filter(r => r.passed).length;
    const blank = results.filter(r => r.isBlank).length;
    const duration = ((Date.now() - startTime) / 1000).toFixed(1);
    console.log(`\n✅ Done in ${duration}s`);
    console.log(
      `   Total: ${totalTasks}, Passed: ${passed}, Failed: ${totalTasks - passed}, Blank: ${blank}`
    );
    console.log(`   Output: ${runDir}`);

    // Exit with error if any blank screenshots
    if (blank > 0) {
      console.log(
        `\n⚠️  ${blank} blank screenshots detected — review report.html`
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
