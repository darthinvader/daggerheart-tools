/**
 * Targeted Visual QA — only runs scenarios that were recently fixed
 * Should complete in ~5-10 minutes instead of 50
 */
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const PREVIEW_PORT = 4173;
const PREVIEW_URL = `http://localhost:${PREVIEW_PORT}`;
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

const MOCK_USER_ID = 'qa-user-123';
const MOCK_CHAR_ID = 'qa-char-001';
const MOCK_CAMPAIGN_ID = 'qa-campaign-001';
const MOCK_BATTLE_ID = 'qa-battle-001';

function ensureDir(dir) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

function isoDate(offsetDays = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString();
}

async function waitForServer(url, timeoutMs = 30000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.status === 200) return true;
    } catch {}
    await new Promise(r => setTimeout(r, 500));
  }
  throw new Error(`Server ${url} did not start within ${timeoutMs}ms`);
}

// ─── Mock Data (minimal subset needed) ───────────────────────────────────────

const MOCK_CHARACTERS = [
  {
    id: MOCK_CHAR_ID,
    user_id: MOCK_USER_ID,
    identity: {
      name: 'Eldrin the Wise',
      ancestry: 'Elf',
      community: 'Academic',
      pronouns: 'they/them',
      description: 'A scholar who left the ivory towers.',
      calling: 'Scholar',
      connections: [],
    },
    class_draft: {
      mode: 'standard',
      className: 'Wizard',
      subclassName: 'Chronomancer',
    },
    domains: { loadout: [], vault: [], creationComplete: true },
    equipment: {
      primaryWeapon: null,
      secondaryWeapon: null,
      armor: null,
      items: [],
      consumables: {},
    },
    inventory: {
      slots: [],
      maxItems: 50,
      currentWeight: 0,
      unlimitedSlots: false,
      unlimitedQuantity: false,
    },
    progression: {
      currentLevel: 5,
      currentTier: '2-4',
      availablePoints: 2,
      spentOptions: {},
    },
    resources: {
      hp: { current: 45, max: 50 },
      stress: { current: 3, max: 10 },
      evasion: 14,
      hope: { current: 5, max: 5 },
      proficiency: 6,
      armorScore: { current: 0, max: 0 },
      gold: {
        handfuls: 2,
        bags: 0,
        chests: 0,
        coins: 0,
        showCoins: false,
        displayDenomination: 'handfuls',
      },
      autoCalculateHp: true,
      autoCalculateEvasion: true,
      autoCalculateArmorScore: true,
      autoCalculateThresholds: true,
    },
    core_scores: { evasion: 14, proficiency: 6, autoCalculateEvasion: true },
    traits: {
      Strength: { value: 0, bonus: 0, marked: false },
      Agility: { value: 2, bonus: 0, marked: false },
      Finesse: { value: 1, bonus: 0, marked: false },
      Instinct: { value: 3, bonus: 0, marked: false },
      Presence: { value: 2, bonus: 0, marked: false },
      Knowledge: { value: 4, bonus: 0, marked: false },
    },
    conditions: [],
    features: {},
    custom_features: [],
    thresholds: null,
    leveling: [],
    experience: 2500,
    experiences: { items: [] },
    companion: null,
    companion_enabled: false,
    companion_hope_filled: false,
    beastform: null,
    beastform_enabled: false,
    scars: [],
    extra_hope_slots: 1,
    countdowns: [],
    sessions: [],
    current_session_id: null,
    notes: [],
    downtime_activities: [],
    quick_view: {
      sections: {
        traits: true,
        vitals: true,
        coreScores: true,
        thresholds: true,
        ancestry: true,
        community: true,
        class: true,
        gold: true,
        conditions: true,
        companion: true,
        experiences: true,
        equipment: true,
        loadout: true,
        inventory: true,
        beastform: true,
      },
    },
    is_new_character: false,
    deleted_at: null,
    created_at: isoDate(-90),
    updated_at: isoDate(-1),
  },
];

const MOCK_CAMPAIGNS = [
  {
    id: MOCK_CAMPAIGN_ID,
    name: 'The Shadow of the Deep',
    gm_id: MOCK_USER_ID,
    frame: {
      id: 'frame-001',
      name: 'The Shadow of the Deep',
      complexity: '2',
      pitch: 'An ancient evil awakens beneath the crystal spires.',
      toneAndFeel: ['Dark Fantasy', 'Gothic Horror'],
      themes: ['Redemption', 'Sacrifice', 'Betrayal'],
      touchstones: ['Dark Souls', 'Castlevania', 'Berserk'],
      overview: 'The realm of Aethelgard faces its darkest hour.',
      communityGuidance: [],
      ancestryGuidance: [],
      classGuidance: [],
      playerPrinciples: [],
      gmPrinciples: [],
      distinctions: [],
      worldNotes: '',
      mechanics: [],
      sessionZeroQuestions: [],
      createdAt: '2024-01-01T00:00:00.000Z',
      updatedAt: '2024-06-01T00:00:00.000Z',
      isTemplate: false,
    },
    players: [],
    sessions: [
      {
        id: 'session-001',
        campaign_id: MOCK_CAMPAIGN_ID,
        title: 'Session 1: The Gathering Storm',
        description: 'The party meets in the tavern.',
        scheduledFor: isoDate(7),
        status: 'planned',
        createdAt: isoDate(-30),
        updatedAt: isoDate(-30),
      },
    ],
    npcs: [
      {
        id: 'npc-001',
        campaign_id: MOCK_CAMPAIGN_ID,
        name: 'Valthor the Black',
        role: 'Antagonist',
        description: 'A fallen paladin.',
        tags: [],
        createdAt: isoDate(-60),
        updatedAt: isoDate(-60),
      },
    ],
    locations: [
      {
        id: 'loc-001',
        campaign_id: MOCK_CAMPAIGN_ID,
        name: 'Crystal Spire',
        description: 'The tallest spire.',
        tags: [],
        createdAt: isoDate(-60),
        updatedAt: isoDate(-60),
      },
    ],
    quests: [
      {
        id: 'quest-001',
        campaign_id: MOCK_CAMPAIGN_ID,
        title: 'Find the Lost Artifact',
        description: 'Recover the Scepter of Dawn.',
        status: 'active',
        tags: [],
        createdAt: isoDate(-60),
        updatedAt: isoDate(-60),
      },
    ],
    organizations: [
      {
        id: 'org-001',
        campaign_id: MOCK_CAMPAIGN_ID,
        name: 'The Silver Order',
        description: 'A guild of monster hunters.',
        tags: [],
        createdAt: isoDate(-60),
        updatedAt: isoDate(-60),
      },
    ],
    session_zero_responses: [],
    homebrew_content: [],
    notes: [],
    created_at: isoDate(-90),
    updated_at: isoDate(-1),
  },
];

const MOCK_BATTLES = [
  {
    id: MOCK_BATTLE_ID,
    user_id: MOCK_USER_ID,
    name: 'Goblin Ambush',
    round: 3,
    turn: 2,
    active: true,
    participants: [
      {
        id: 'p1',
        name: 'Eldrin',
        type: 'character',
        hp: { current: 45, max: 50 },
        initiative: 18,
        evasion: 14,
        conditions: [],
      },
      {
        id: 'p2',
        name: 'Goblin Scout',
        type: 'adversary',
        hp: { current: 12, max: 12 },
        initiative: 14,
        evasion: 12,
        conditions: [],
      },
    ],
    created_at: isoDate(-1),
    updated_at: isoDate(-1),
  },
];

const MOCK_HOMEBREW = [
  {
    id: 'hb-001',
    user_id: MOCK_USER_ID,
    name: 'Shadow Blade',
    type: 'adversary',
    content: {
      name: 'Shadow Blade',
      tier: 2,
      domain: 'Arcana',
      hp: 30,
      attack: 'Shadow Strike',
    },
    is_public: true,
    created_at: isoDate(-30),
    updated_at: isoDate(-30),
  },
];

const MOCK_SOUNDBOARD = [
  {
    id: 'sb-001',
    user_id: MOCK_USER_ID,
    name: 'Battle Theme',
    url: 'https://example.com/battle.mp3',
    category: 'combat',
    created_at: isoDate(-30),
    updated_at: isoDate(-30),
  },
];

const MOCK_SCHEDULE = [
  {
    id: 'sched-001',
    user_id: MOCK_USER_ID,
    campaign_id: MOCK_CAMPAIGN_ID,
    title: 'Next Session',
    scheduled_for: isoDate(7),
    duration_minutes: 180,
    status: 'confirmed',
    created_at: isoDate(-30),
    updated_at: isoDate(-30),
  },
];

const MOCK_DB = {
  characters: MOCK_CHARACTERS,
  campaigns: MOCK_CAMPAIGNS,
  battles: MOCK_BATTLES,
  homebrew: MOCK_HOMEBREW,
  soundboard: MOCK_SOUNDBOARD,
  schedules: MOCK_SCHEDULE,
};

const STORAGE_KEY = 'sb-example-auth-token';
const FAKE_SESSION = {
  access_token: 'fake-token',
  refresh_token: 'fake-refresh',
  expires_at: Date.now() + 86400000,
  user: {
    id: MOCK_USER_ID,
    email: 'qa@example.com',
    user_metadata: { name: 'QA Tester' },
  },
};

// ─── Mock Setup ──────────────────────────────────────────────────────────────

async function setupAllMocks(page) {
  await page.evaluate(
    ({ key, sessionJson, mockDb }) => {
      localStorage.setItem(key, sessionJson);

      const origFetch = window.fetch;
      window.fetch = async function (input, init) {
        const url = typeof input === 'string' ? input : input.url;
        const method = (init?.method || 'GET').toUpperCase();

        if (url.includes('/rest/v1/')) {
          const path = new URL(url, window.location.origin).pathname;
          const qs = new URL(url, window.location.origin).searchParams;
          const tableMatch = path.match(/\/rest\/v1\/([^?/]+)/);
          const table = tableMatch ? tableMatch[1] : '';

          let data = mockDb[table] || [];

          const eqCol = qs.get('select');
          if (eqCol && eqCol.includes('*')) {
            // Select all
          }

          const single = method !== 'GET' || qs.get('limit') === '1';
          if (single && data.length > 0) data = data[0];
          if (Array.isArray(data) && data.length === 0) data = [];

          return new Response(JSON.stringify(data), {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
          });
        }

        return origFetch.call(this, input, init);
      };
    },
    {
      key: STORAGE_KEY,
      sessionJson: JSON.stringify(FAKE_SESSION),
      mockDb: MOCK_DB,
    }
  );
}

async function setupTheme(page, theme) {
  await page.evaluate(t => {
    localStorage.setItem('vite-ui-theme', t.storageValue);
    document.documentElement.classList.remove('dark', 'light');
    if (t.class) document.documentElement.classList.add(t.class);
  }, theme);
}

async function forceAllContentVisible(page) {
  await page.evaluate(async () => {
    const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

    const scrollables = Array.from(
      document.querySelectorAll(
        '.overflow-y-auto, .overflow-auto, [data-radix-scroll-area-viewport]'
      )
    );
    for (const el of scrollables) {
      const maxScroll = el.scrollHeight - el.clientHeight;
      const step = Math.max(el.clientHeight / 2, 200);
      for (let y = 0; y <= maxScroll; y += step) {
        el.scrollTop = y;
        await delay(80);
      }
      el.scrollTop = 0;
      await delay(40);
    }

    const bodyHeight =
      document.body.scrollHeight || document.documentElement.scrollHeight;
    const winStep = Math.max(window.innerHeight / 2, 300);
    for (let y = 0; y < bodyHeight; y += winStep) {
      window.scrollTo(0, y);
      await delay(80);
    }
    window.scrollTo(0, 0);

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
    await delay(200);
  });
}

// ─── Scenario Runner ─────────────────────────────────────────────────────────

async function runScenario(browser, scenario, outputDir, results) {
  const { name, route, viewport, theme, actions } = scenario;
  const context = await browser.newContext({ viewport });
  const page = await context.newPage();

  try {
    await page.goto(`${PREVIEW_URL}${route.path}`, {
      waitUntil: 'networkidle',
      timeout: 30000,
    });

    if (route.isAuth) {
      await setupAllMocks(page);
    }

    await setupTheme(page, theme);
    await page.reload({ waitUntil: 'networkidle', timeout: 30000 });
    await page.waitForTimeout(600);
    await page.mouse.move(viewport.width - 1, viewport.height - 1);

    for (let i = 0; i < actions.length; i++) {
      const action = actions[i];
      const stepLabel = `step${i + 1}_${action.name}`;

      try {
        if (!action.keepModal) {
          const dialogExists =
            (await page.locator('[role="dialog"]').count()) > 0;
          if (dialogExists) {
            await page.keyboard.press('Escape');
            await page.waitForTimeout(300);
          }
        }

        if (action.click) {
          const el = await page.locator(action.click).first();
          if (await el.isVisible().catch(() => false)) {
            await el.scrollIntoViewIfNeeded();
            await el.click({ timeout: 5000 });
            await page.waitForTimeout(action.wait || 500);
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
        if (action.press) {
          await page.keyboard.press(action.press);
          await page.waitForTimeout(action.wait || 300);
        }
        if (action.scroll) {
          await forceAllContentVisible(page);
        }
        if (action.wait && !action.click && !action.type && !action.press) {
          await page.waitForTimeout(action.wait);
        }

        if (action.click && !action.keepModal) {
          const dialogExists =
            (await page.locator('[role="dialog"]').count()) > 0;
          if (dialogExists) {
            await page.keyboard.press('Escape');
            await page.waitForTimeout(300);
          }
        }

        const fileName = `${name}__${theme.name}__${viewport.name}__${stepLabel}.png`;
        const filePath = path.join(outputDir, fileName);
        await page.screenshot({
          path: filePath,
          fullPage: action.fullPage !== false,
        });

        const stats = fs.statSync(filePath);
        results.push({
          name,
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
        console.error(`  ✗ ${name} ${stepLabel}: ${err.message}`);
        results.push({
          name,
          route: route.name,
          path: route.path,
          theme: theme.name,
          viewport: viewport.name,
          label: stepLabel,
          fileName: `${name}__${stepLabel}.png`,
          filePath: null,
          size: 0,
          isBlank: true,
          passed: false,
          error: err.message,
        });
      }
    }

    await context.close();
  } catch (err) {
    console.error(`  ✗ Scenario ${name}: ${err.message}`);
    await context.close();
  }
}

// ─── Targeted Scenarios (only the ones we fixed) ─────────────────────────────

function buildTargetedScenarios() {
  const scenarios = [];
  const add = (name, route, viewports, themes, actions) => {
    for (const vp of viewports) {
      for (const theme of themes) {
        scenarios.push({ name, route, viewport: vp, theme, actions });
      }
    }
  };

  const D = [VIEWPORTS[2]];
  const T = [THEMES[0], THEMES[1]];
  const L = [THEMES[0]];
  const MOBILE = [VIEWPORTS[0]];

  // ── SIGNUP FIXES ──
  add(
    'login-toggle-signup',
    { name: 'login', path: '/login', isAuth: false },
    D,
    T,
    [
      { name: 'initial', wait: 600 },
      { name: 'click-signup-link', click: 'text=Sign up', wait: 800 },
      { name: 'screenshot-signup-mode', wait: 600 },
    ]
  );

  add(
    'login-wrong-password',
    { name: 'login', path: '/login', isAuth: false },
    D,
    L,
    [
      { name: 'initial', wait: 600 },
      {
        name: 'type-email',
        type: { selector: 'input[type="email"]', text: 'wrong@example.com' },
        wait: 300,
      },
      {
        name: 'type-password',
        type: { selector: 'input[type="password"]', text: 'wrongpassword' },
        wait: 300,
      },
      { name: 'submit-click', click: 'text=Sign In', wait: 1000 },
    ]
  );

  // ── CAMPAIGN TAB FIXES ──
  const TAB_TESTS = [
    { tab: 'overview', label: 'Overview' },
    { tab: 'world', label: 'World' },
    { tab: 'mechanics', label: 'Mechanics' },
    { tab: 'sessions', label: 'Sessions' },
    { tab: 'characters', label: 'NPCs' },
    { tab: 'locations', label: 'Locations' },
    { tab: 'quests', label: 'Quests' },
    { tab: 'organizations', label: 'Orgs' },
    { tab: 'session-zero', label: 'Session 0' },
    { tab: 'gm-tools', label: 'Tools' },
    { tab: 'homebrew', label: 'Homebrew' },
    { tab: 'players', label: 'Players' },
  ];

  for (const { tab, label } of TAB_TESTS) {
    add(
      `campaign-tab-${tab}`,
      {
        name: 'gm-campaign-detail',
        path: `/gm/campaigns/${MOCK_CAMPAIGN_ID}?tab=${tab}`,
        isAuth: true,
      },
      D,
      L,
      [
        { name: 'initial', wait: 1200 },
        { name: 'scroll-tab', scroll: true, wait: 500 },
      ]
    );
  }

  // ── CAMPAIGN ADD-MODAL FIXES ──
  const ADD_TESTS = [
    { tab: 'characters', label: 'NPCs' },
    { tab: 'locations', label: 'Locations' },
    { tab: 'quests', label: 'Quests' },
    { tab: 'organizations', label: 'Orgs' },
  ];

  for (const { tab, label } of ADD_TESTS) {
    add(
      `campaign-add-${tab}`,
      {
        name: 'gm-campaign-detail',
        path: `/gm/campaigns/${MOCK_CAMPAIGN_ID}?tab=${tab}`,
        isAuth: true,
      },
      D,
      L,
      [
        { name: 'initial', wait: 1200 },
        {
          name: 'click-add',
          click: 'button:has-text("Add"), button:has-text("New")',
          wait: 800,
          keepModal: true,
        },
        { name: 'screenshot-add-modal', wait: 600 },
      ]
    );
  }

  // ── MOBILE CAMPAIGN TABS ──
  add(
    'mobile-campaign-detail-tabs',
    {
      name: 'gm-campaign-detail',
      path: `/gm/campaigns/${MOCK_CAMPAIGN_ID}?tab=overview`,
      isAuth: true,
    },
    MOBILE,
    L,
    [
      { name: 'initial', wait: 1200 },
      {
        name: 'click-world-tab',
        click: '[data-slot="tabs-list"] button:has-text("World")',
        wait: 800,
      },
      {
        name: 'click-mechanics-tab',
        click: '[data-slot="tabs-list"] button:has-text("Mechanics")',
        wait: 800,
      },
    ]
  );

  // ── CHARACTER SHEET (sanity check that auth mock still works) ──
  add(
    'char-sheet-overview',
    {
      name: 'character-view',
      path: `/character/${MOCK_CHAR_ID}`,
      isAuth: true,
    },
    D,
    L,
    [
      { name: 'initial', wait: 1200 },
      { name: 'scroll-sheet', scroll: true, wait: 500 },
    ]
  );

  return scenarios;
}

// ─── Report Generator ────────────────────────────────────────────────────────

function generateReport(outputDir, results) {
  const passed = results.filter(r => r.passed).length;
  const failed = results.filter(r => !r.passed).length;
  const html = `<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<title>Targeted Visual QA Report</title>
<style>
  body { font-family: system-ui, sans-serif; margin: 2rem; background: #f5f5f5; }
  h1 { margin-bottom: 0.5rem; }
  .summary { font-size: 1.2rem; margin-bottom: 1.5rem; }
  .pass { color: #16a34a; }
  .fail { color: #dc2626; }
  .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: 1rem; }
  .card { background: white; border-radius: 8px; padding: 1rem; box-shadow: 0 1px 3px rgba(0,0,0,0.1); }
  .card img { width: 100%; border-radius: 4px; margin-top: 0.5rem; }
  .meta { font-size: 0.85rem; color: #666; }
  .badge { display: inline-block; padding: 2px 8px; border-radius: 4px; font-size: 0.75rem; font-weight: 600; }
  .badge-pass { background: #dcfce7; color: #166534; }
  .badge-fail { background: #fee2e2; color: #991b1b; }
</style>
</head>
<body>
<h1>🎯 Targeted Visual QA Report</h1>
<div class="summary">
  Total: <strong>${results.length}</strong> |
  <span class="pass">Passed: ${passed}</span> |
  <span class="fail">Failed: ${failed}</span>
</div>
<div class="grid">
${results
  .map(
    r => `
  <div class="card">
    <div class="meta">${r.name} — ${r.theme} — ${r.viewport}</div>
    <div><span class="badge ${r.passed ? 'badge-pass' : 'badge-fail'}">${r.passed ? 'PASS' : 'FAIL'}</span>
    ${r.size ? ` — ${(r.size / 1024).toFixed(1)} KB` : ''}</div>
    ${r.filePath ? `<img src="${path.basename(r.filePath)}" loading="lazy" />` : '<div style="color:#dc2626;padding:2rem;text-align:center;">ERROR: ' + (r.error || 'blank') + '</div>'}
  </div>
`
  )
  .join('')}
</div>
</body>
</html>`;

  fs.writeFileSync(path.join(outputDir, 'report.html'), html);
}

// ─── Main ────────────────────────────────────────────────────────────────────

async function run() {
  const startTime = Date.now();
  console.log('🔧 Building project...');

  const build = spawn('npm', ['run', 'build'], {
    stdio: 'pipe',
    shell: true,
    cwd: process.cwd(),
  });

  await new Promise((resolve, reject) => {
    build.on('close', code =>
      code === 0 ? resolve() : reject(new Error(`Build failed: ${code}`))
    );
  });

  console.log('🚀 Starting preview server...');
  const server = spawn(
    'npx',
    ['vite', 'preview', '--port', String(PREVIEW_PORT)],
    {
      stdio: 'pipe',
      shell: true,
      cwd: process.cwd(),
    }
  );

  try {
    await waitForServer(PREVIEW_URL);
    console.log(`✅ Server ready at ${PREVIEW_URL}\n`);

    const runDir = path.join(
      OUTPUT_ROOT,
      `targeted-${new Date().toISOString().replace(/[:.]/g, '-')}`
    );
    ensureDir(runDir);

    const browser = await chromium.launch({
      headless: true,
      executablePath: '/usr/bin/chromium',
    });
    const scenarios = buildTargetedScenarios();
    console.log(`🎯 Running ${scenarios.length} targeted scenarios...\n`);

    const results = [];
    let completed = 0;

    for (const scenario of scenarios) {
      await runScenario(browser, scenario, runDir, results);
      completed++;
      console.log(`  [${completed}/${scenarios.length}] done`);
    }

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
      console.log(`\n⚠️  ${blankCount} blank screenshots — review report.html`);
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
