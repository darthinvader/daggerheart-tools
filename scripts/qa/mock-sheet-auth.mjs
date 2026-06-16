#!/usr/bin/env node
/** Fast mock Supabase auth + character row for sheet QA (no login round trip). */

export const MOCK_USER_ID = 'qa-user-123';
export const MOCK_CHAR_ID = 'qa-char-001';
export const MOCK_CAMPAIGN_ID = 'qa-campaign-001';

export function buildMockCharacter(overrides = {}) {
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
      loadout: [],
      vault: [],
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
      armorScore: { current: 3, max: 3 },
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
      autoCalculateStress: true,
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
    quick_view: { sections: {} },
    is_new_character: false,
    deleted_at: null,
    created_at: now,
    updated_at: now,
    ...overrides,
  };
}

const MOCK_CHARACTER_ROW = buildMockCharacter();

const MOCK_CAMPAIGN_ROW = {
  id: MOCK_CAMPAIGN_ID,
  name: 'QA Test Campaign',
  frame: { id: 'frame-qa', name: 'QA Test Campaign' },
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

/**
 * @param {import('playwright').Page} page
 * @param {{ onConsoleError?: (msg: string) => void }} [options]
 */
export async function setupMockSheetAuth(page, options = {}) {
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

  if (options.onConsoleError) {
    page.on('console', msg => {
      if (msg.type() === 'error') options.onConsoleError(msg.text());
    });
    page.on('pageerror', err =>
      options.onConsoleError(`PAGEERROR: ${err.message}`)
    );
  }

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
      const hide = () => {
        if (!document.head) return;
        const style = document.createElement('style');
        style.textContent =
          'nextjs-portal, [data-nextjs-dev-overlay] { display: none !important; pointer-events: none !important; }';
        document.head.appendChild(style);
      };
      if (document.head) hide();
      else document.addEventListener('DOMContentLoaded', hide);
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
      if (url.includes(MOCK_CHAR_ID)) {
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
        ]),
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
}

/**
 * @param {import('playwright').Page} page
 * @param {string} tab
 */
export async function gotoMockSheetTab(page, tab) {
  const base = process.env.QA_BASE_URL || 'http://localhost:5173';
  await page.goto(`${base}/character/${MOCK_CHAR_ID}?tab=${tab}`, {
    waitUntil: 'domcontentloaded',
  });
  await page
    .waitForFunction(() => !window.location.pathname.includes('/login'), null, {
      timeout: 20000,
    })
    .catch(() => {});
  await page
    .locator('.character-sheet-content, [role="tablist"]')
    .first()
    .waitFor({ state: 'visible', timeout: 30000 })
    .catch(() => {});
  await page
    .locator('.sheet-character-header')
    .first()
    .waitFor({ state: 'visible', timeout: 15000 })
    .catch(() => {});
  await page.waitForTimeout(800);
}
