#!/usr/bin/env node
/**
 * Mock-auth visual QA for character sheet sections, wizard, gear shop, and combat edits.
 *
 * Usage:
 *   pnpm ensure:dev
 *   pnpm qa:sheet-visual
 *
 * Screenshots: .mcp_screenshot/sheet-review/
 */

import { chromium } from 'playwright';
import { mkdirSync, readFileSync, existsSync } from 'fs';
import { resolve } from 'path';

const BASE = process.env.QA_BASE_URL || 'http://localhost:5173';
const OUT = resolve(process.cwd(), '.mcp_screenshot/sheet-review');
mkdirSync(OUT, { recursive: true });

const MOCK_USER_ID = 'qa-user-123';
const MOCK_CHAR_ID = 'qa-char-001';
const MOCK_NEW_CHAR_ID = 'qa-char-new';
const MOCK_CREATED_CHAR_ID = 'qa-char-created';
const MOCK_CAMPAIGN_ID = 'qa-campaign-001';

const results = [];
const consoleErrors = [];

function pass(name) {
  results.push({ name, ok: true });
  console.log(`✓ ${name}`);
}

function fail(name, detail) {
  results.push({ name, ok: false, detail });
  console.error(`✗ ${name}: ${detail}`);
}

function loadEnvFile() {
  const p = resolve(process.cwd(), '.env');
  if (!existsSync(p)) return;
  for (const line of readFileSync(p, 'utf8').split('\n')) {
    const t = line.trim();
    if (!t || t.startsWith('#')) continue;
    const i = t.indexOf('=');
    if (i === -1) continue;
    const k = t.slice(0, i).trim();
    const v = t.slice(i + 1).trim().replace(/^["']|["']$/g, '');
    if (!process.env[k]) process.env[k] = v;
  }
}
loadEnvFile();

const supabaseUrl = process.env.VITE_SUPABASE_URL || '';
const storageKey = supabaseUrl
  ? `sb-${new URL(supabaseUrl).hostname.split('.')[0]}-auth-token`
  : 'sb-auth-token';

const fakeSession = {
  access_token: 'fake',
  refresh_token: 'fake',
  token_type: 'bearer',
  expires_in: 3600,
  expires_at: Math.floor(Date.now() / 1000) + 3600,
  user: {
    id: MOCK_USER_ID,
    email: 'qa@daggerheart.tools',
    role: 'authenticated',
    email_confirmed_at: new Date().toISOString(),
    user_metadata: { name: 'QA Tester' },
  },
};

const card = (name, domain, level, type) => ({
  name,
  domain,
  level,
  type,
  description: `A ${domain.toLowerCase()} ability: ${name.toLowerCase()}.`,
  recallCost: type === 'Spell' ? 1 : undefined,
  isActivated: true,
});

function buildMockCharacter(overrides = {}) {
  const now = new Date().toISOString();
  return {
    id: MOCK_CHAR_ID,
    user_id: MOCK_USER_ID,
    identity: {
      name: 'Eldrin the Wise',
      ancestry: 'Elf',
      community: 'Academic',
      pronouns: 'they/them',
      description: 'A scholar seeking ancient knowledge.',
      calling: 'Scholar',
      connections: [],
    },
    class_draft: {
      mode: 'standard',
      className: 'Wizard',
      subclassName: 'Chronomancer',
      domains: ['Arcana', 'Codex'],
    },
    domains: {
      loadout: [
        card('Firebolt', 'Arcana', 1, 'Spell'),
        card('Shield', 'Codex', 1, 'Ability'),
      ],
      vault: [card('Counterspell', 'Arcana', 3, 'Spell')],
      creationComplete: true,
    },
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
      trackWeight: false,
      unlimitedSlots: false,
      unlimitedQuantity: false,
      metadata: {},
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
    conditions: [{ name: 'Restrained' }],
    features: {},
    custom_features: [],
    thresholds: null,
    leveling: [],
    experience: 2500,
    experiences: {
      items: [
        { id: 'exp-1', name: 'Ancient Lore', value: 2 },
        { id: 'exp-2', name: 'Arcane Theory', value: 2 },
      ],
    },
    companion: null,
    companion_enabled: false,
    beastform: null,
    beastform_enabled: false,
    scars: [],
    extra_hope_slots: 0,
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
    created_at: now,
    updated_at: now,
    ...overrides,
  };
}

const MOCK_CHARACTER_ROW = buildMockCharacter();
const MOCK_NEW_CHARACTER_ROW = buildMockCharacter({
  id: MOCK_NEW_CHAR_ID,
  identity: {
    name: '',
    ancestry: '',
    community: '',
    pronouns: '',
    description: '',
    calling: '',
    connections: [],
  },
  is_new_character: true,
  progression: {
    currentLevel: 1,
    currentTier: '1',
    availablePoints: 0,
    spentOptions: {},
  },
  domains: { loadout: [], vault: [], creationComplete: false },
});

const MOCK_CAMPAIGN_ROW = {
  id: MOCK_CAMPAIGN_ID,
  name: 'QA Test Campaign',
  frame: {
    id: 'frame-qa',
    name: 'QA Test Campaign',
    complexity: '1',
    pitch: '',
    toneAndFeel: [],
    themes: [],
    touchstones: [],
    overview: '',
    communityGuidance: [],
    ancestryGuidance: [],
    classGuidance: [],
    distinctions: [],
    mechanics: [],
    principles: [],
    incitingIncident: { description: '' },
    majorMilestones: [],
    minorMilestones: [],
    potentialAdversaries: [],
    potentialEnvironments: [],
    updatedAt: new Date().toISOString(),
  },
  gm_id: MOCK_USER_ID,
  players: [
    {
      id: 'player-qa-1',
      name: 'QA Tester',
      characterId: MOCK_CHAR_ID,
      characterName: 'Eldrin the Wise',
      joinedAt: new Date().toISOString(),
      role: 'player',
      notes: '',
    },
  ],
  sessions: [],
  npcs: [],
  locations: [],
  quests: [],
  organizations: [],
  story_threads: [],
  battles: [],
  beast_feast_enabled: false,
  calendar_enabled: false,
  shop_enabled: true,
  shop_settings: {
    priceMultiplier: 1,
    categoryMultipliers: {},
    itemPriceOverrides: {},
    showCoins: false,
  },
  session_prep_checklist: [],
  party_inventory: [],
  invite_code: 'QATEST123456',
  phase: 'act-1',
  status: 'active',
  notes: '',
  deleted_at: null,
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
};

const DESKTOP_SECTIONS = [
  { id: 'stats', label: 'Stats' },
  { id: 'combat', label: 'Combat' },
  { id: 'character', label: 'Character' },
  { id: 'gear', label: 'Gear' },
  { id: 'session', label: 'Session' },
];

const FLOW_RAILS = {
  stats: ['Vitals', 'Conditions', 'Rest', 'Downtime', 'Actions'],
  combat: ['Vitals', 'Status', 'Gear'],
  gear: ['Kit', 'Active', 'Vault', 'Abilities'],
  character: ['Heritage', 'Identity', 'Progression', 'Companion'],
  session: ['Log', 'Notes'],
};

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });

page.on('console', msg => {
  if (msg.type() === 'error') consoleErrors.push(msg.text());
});
page.on('pageerror', err => consoleErrors.push(`PAGEERROR: ${err.message}`));

await page.route('**/auth/v1/**', route => {
  const url = route.request().url();
  if (url.includes('token') || url.includes('user')) {
    return route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(
        url.includes('user') ? fakeSession.user : fakeSession
      ),
    });
  }
  return route.continue();
});

await page.addInitScript(
  ({ key, session }) => {
    localStorage.setItem(key, JSON.stringify(session));
    const injectOverlayHide = () => {
      if (!document.head) return;
      const style = document.createElement('style');
      style.textContent =
        'nextjs-portal, [data-nextjs-dev-overlay] { display: none !important; pointer-events: none !important; }';
      document.head.appendChild(style);
    };
    if (document.head) injectOverlayHide();
    else document.addEventListener('DOMContentLoaded', injectOverlayHide);
  },
  { key: storageKey, session: fakeSession }
);

await page.route(/\/rest\/v1\/campaigns/, async route => {
  if (route.request().method() === 'GET') {
    return route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify([MOCK_CAMPAIGN_ROW]),
    });
  }
  return route.continue();
});

await page.route('**/rest/v1/characters**', async route => {
  const method = route.request().method();
  const url = route.request().url();

  if (method === 'GET') {
    if (
      url.includes(`id=eq.${MOCK_NEW_CHAR_ID}`) ||
      url.includes(`id=eq.${MOCK_CREATED_CHAR_ID}`)
    ) {
      const row =
        url.includes(MOCK_CREATED_CHAR_ID) &&
        !url.includes(MOCK_NEW_CHAR_ID)
          ? buildMockCharacter({
              id: MOCK_CREATED_CHAR_ID,
              identity: MOCK_NEW_CHARACTER_ROW.identity,
              is_new_character: true,
              progression: MOCK_NEW_CHARACTER_ROW.progression,
              domains: MOCK_NEW_CHARACTER_ROW.domains,
            })
          : MOCK_NEW_CHARACTER_ROW;
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(row),
      });
    }
    if (url.includes(`id=eq.${MOCK_CHAR_ID}`)) {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(MOCK_CHARACTER_ROW),
      });
    }
    return route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify([
        {
          id: MOCK_CHAR_ID,
          identity: MOCK_CHARACTER_ROW.identity,
          class_draft: MOCK_CHARACTER_ROW.class_draft,
          progression: MOCK_CHARACTER_ROW.progression,
          deleted_at: null,
          created_at: MOCK_CHARACTER_ROW.created_at,
          updated_at: MOCK_CHARACTER_ROW.updated_at,
        },
        {
          id: MOCK_NEW_CHAR_ID,
          identity: MOCK_NEW_CHARACTER_ROW.identity,
          class_draft: MOCK_NEW_CHARACTER_ROW.class_draft,
          progression: MOCK_NEW_CHARACTER_ROW.progression,
          deleted_at: null,
          created_at: MOCK_NEW_CHARACTER_ROW.created_at,
          updated_at: MOCK_NEW_CHARACTER_ROW.updated_at,
        },
      ]),
    });
  }

  if (method === 'POST') {
    let body = {};
    try {
      body = route.request().postDataJSON() ?? {};
    } catch {
      body = {};
    }
    const created = buildMockCharacter({
      id: MOCK_CREATED_CHAR_ID,
      is_new_character: true,
      identity: { ...MOCK_NEW_CHARACTER_ROW.identity, ...(body.identity ?? {}) },
      progression: MOCK_NEW_CHARACTER_ROW.progression,
      domains: MOCK_NEW_CHARACTER_ROW.domains,
    });
    return route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(created),
    });
  }

  if (method === 'PATCH') {
    return route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(MOCK_CHARACTER_ROW),
    });
  }

  return route.continue();
});

async function waitForAuth() {
  await page.waitForFunction(
    () => !window.location.pathname.includes('/login'),
    null,
    { timeout: 30000 }
  ).catch(() => {});
  await page.waitForTimeout(1500);
}

async function waitForSheetReady(expectHeading) {
  await page
    .locator('.character-sheet-content, [role="tablist"]')
    .first()
    .waitFor({ state: 'visible', timeout: 45000 })
    .catch(() => {});
  if (expectHeading) {
    await page
      .getByRole('heading', { name: expectHeading })
      .first()
      .waitFor({ state: 'visible', timeout: 30000 })
      .catch(() => {});
  }
  await page.waitForTimeout(2000);
}

async function gotoSheet(path, options = {}) {
  const { timeout = 60000, expectHeading, expectText } = options;
  await page.goto(`${BASE}${path}`, {
    waitUntil: 'domcontentloaded',
    timeout,
  });
  await waitForAuth();
  if (expectText) {
    await page
      .getByText(expectText, { exact: false })
      .first()
      .waitFor({ state: 'visible', timeout: 30000 })
      .catch(() => {});
  } else {
    await waitForSheetReady(
      expectHeading ?? /Eldrin the Wise|New Character|Character Creation/i
    );
  }
}

async function shot(filename, fullPage = true) {
  await page.screenshot({ path: `${OUT}/${filename}`, fullPage });
}

async function clickFlowRail(label) {
  const btn = page.getByRole('button', { name: label, exact: true }).first();
  if (await btn.isVisible().catch(() => false)) {
    await btn.click();
    await page.waitForTimeout(500);
    return true;
  }
  return false;
}

async function clickSidebarSection(label) {
  const tab = page
    .getByRole('tab', { name: new RegExp(`^${label}$`, 'i') })
    .first();
  if (await tab.isVisible().catch(() => false)) {
    await tab.click();
    await page.waitForTimeout(800);
    return true;
  }
  return false;
}

try {
  // --- Desktop sections + flow rails (stable mock character first) ---
  for (const { id, label } of DESKTOP_SECTIONS) {
    await gotoSheet(`/character/${MOCK_CHAR_ID}?tab=${id}`, {
      expectHeading: /Eldrin the Wise/i,
    });
    const hasName = await page
      .getByRole('heading', { name: /Eldrin the Wise/i })
      .first()
      .isVisible()
      .catch(() => false);
    if (!hasName) {
      await shot(`section-${id}-error.png`);
      fail(`Section: ${label}`, 'Character header missing — possible compile/runtime error');
      continue;
    }
    await shot(`section-${id}-desktop.png`);
    pass(`Section: ${label}`);

    const zones = FLOW_RAILS[id] ?? [];
    for (const zone of zones) {
      if (await clickFlowRail(zone)) {
        await shot(`section-${id}-zone-${zone.toLowerCase()}.png`);
        pass(`Zone: ${label} → ${zone}`);
      } else {
        fail(`Zone: ${label} → ${zone}`, 'Flow rail button not found');
      }
    }
  }

  // --- Combat edits: decrement HP ---
  await gotoSheet(`/character/${MOCK_CHAR_ID}?tab=combat`);
  const hpDec = page.getByLabel('Decrement').first();
  if (await hpDec.isVisible().catch(() => false)) {
    await hpDec.click();
    await page.waitForTimeout(400);
    await shot('combat-hp-decremented.png');
    pass('Combat HP decrement');
  } else {
    fail('Combat HP decrement', 'Decrement control not found');
  }

  // --- Gear shop modal ---
  await gotoSheet(`/character/${MOCK_CHAR_ID}?tab=gear`);
  await clickFlowRail('Kit');
  const shopBtn = page.getByRole('button', { name: 'Shop' }).first();
  await shopBtn
    .waitFor({ state: 'visible', timeout: 15000 })
    .catch(() => {});
  await shopBtn.scrollIntoViewIfNeeded().catch(() => {});
  if (await shopBtn.isVisible().catch(() => false)) {
    await shopBtn.click({ force: true });
    const shopDialog = page.getByRole('dialog').filter({ hasText: 'Shop' });
    await shopDialog.waitFor({ state: 'visible', timeout: 10000 }).catch(() => {});
    if (await shopDialog.isVisible().catch(() => false)) {
      await shot('gear-shop-modal.png');
      pass('Gear shop modal');
      await page.keyboard.press('Escape');
    } else {
      await shot('gear-shop-missing.png');
      fail('Gear shop modal', 'Dialog did not open');
    }
  } else {
    fail('Gear shop button', 'Shop button not visible — campaign shop may be disabled');
  }

  // --- Onboarding wizard (in-sheet, new character) ---
  await gotoSheet(`/character/${MOCK_NEW_CHAR_ID}?tab=stats`, {
    expectHeading: /New Character/i,
  });
  await page
    .getByRole('dialog')
    .waitFor({ state: 'visible', timeout: 15000 })
    .catch(() => {});
  const wizardTitle = page.getByRole('heading', { name: /Character Creation/i });
  if (await wizardTitle.isVisible().catch(() => false)) {
    await shot('wizard-onboarding-step.png');
    pass('Onboarding wizard opens');
  } else {
    await shot('wizard-onboarding-missing.png');
    fail('Onboarding wizard', 'Character Creation dialog not visible');
  }

  // --- /character/new auto-create → onboarding wizard on sheet ---
  await gotoSheet('/character/new', { expectText: 'Create New Character' });
  await shot('wizard-new-start.png');
  await page
    .waitForURL(/\/character\/qa-char-created/, { timeout: 30000 })
    .catch(() => {});
  await page
    .getByRole('dialog')
    .waitFor({ state: 'visible', timeout: 15000 })
    .catch(() => {});
  const onboardingAfterCreate = page.getByRole('heading', {
    name: /Character Creation/i,
  });
  if (await onboardingAfterCreate.isVisible().catch(() => false)) {
    await shot('wizard-new-redirect-onboarding.png');
    pass('/character/new → onboarding wizard');
  } else {
    await shot('wizard-new-redirect-missing.png');
    fail('/character/new flow', 'Did not redirect to sheet with onboarding wizard');
  }

  // --- Mobile: URL-based section capture (avoids dev-overlay click issues) ---
  await page.keyboard.press('Escape');
  await page.setViewportSize({ width: 390, height: 844 });

  const MOBILE_SECTIONS = [
    { id: 'quick', label: 'Quick' },
    { id: 'combat', label: 'Combat' },
    { id: 'stats', label: 'Stats' },
    { id: 'gear', label: 'Gear' },
    { id: 'character', label: 'Character' },
    { id: 'session', label: 'Session' },
  ];

  for (const { id, label } of MOBILE_SECTIONS) {
    await gotoSheet(`/character/${MOCK_CHAR_ID}?tab=${id}`);
    await shot(`mobile-${id}.png`);
    pass(`Mobile section: ${label}`);
  }

  await gotoSheet(`/character/${MOCK_CHAR_ID}?tab=quick`);
  const moreBtn = page.getByRole('tab', { name: 'More', exact: true });
  if (await moreBtn.isVisible().catch(() => false)) {
    await moreBtn.click({ force: true });
    await page.waitForTimeout(700);
    await shot('mobile-more-drawer-open.png');
    pass('Mobile More drawer');
    await page.keyboard.press('Escape');
  } else {
    fail('Mobile More drawer', 'More tab not found');
  }

  await gotoSheet(`/character/${MOCK_CHAR_ID}?tab=stats`, {
    expectHeading: /Eldrin the Wise/i,
  });
  const editAllBtn = page.locator('[aria-label="Edit all character fields"]');
  const editAllCount = await editAllBtn.count();
  if (editAllCount > 0) {
    await editAllBtn.first().click({ force: true });
    await page.waitForTimeout(700);
    await shot('mobile-edit-all-hub.png');
    pass('Mobile Edit all hub');
    await page.keyboard.press('Escape');
  } else {
    fail('Mobile Edit all hub', 'Trigger not found in header');
  }

  const failed = results.filter(r => !r.ok);
  console.log(`\nScreenshots: ${OUT}`);
  console.log(`${results.length - failed.length}/${results.length} checks passed`);
  if (consoleErrors.length) {
    console.log('\nConsole errors:');
    for (const err of [...new Set(consoleErrors)].slice(0, 8)) {
      console.log(`  - ${err.slice(0, 200)}`);
    }
  }
  process.exit(failed.length ? 1 : 0);
} catch (e) {
  await shot('error.png');
  fail('Unexpected error', e instanceof Error ? e.message : String(e));
  console.error(e);
  process.exit(1);
} finally {
  await browser.close();
}
