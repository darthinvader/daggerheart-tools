const { chromium } = require('playwright');

const STORAGE_KEY = 'sb-example-auth-token';
const FAKE_SESSION = {
  access_token: 'fake-token',
  refresh_token: 'fake-refresh',
  expires_at: Date.now() / 1000 + 3600,
  expires_in: 3600,
  token_type: 'bearer',
  user: {
    id: 'qa-user-001',
    email: 'qa@example.com',
    user_metadata: { full_name: 'QA Tester' },
  },
};

const MOCK_CHAR = {
  id: 'qa-char-001',
  user_id: 'qa-user-001',
  identity: {
    name: 'Elandra Moonwhisper',
    pronouns: 'she/her',
    ancestry: 'Elf',
    community: 'Academic',
    description: 'A wise wizard who seeks ancient knowledge.',
    calling: 'Scholar',
    connections: [],
  },
  class_draft: {
    mode: 'standard',
    className: 'Wizard',
    subclassName: 'Chronomancer',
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
  created_at: '2024-01-15T10:00:00Z',
  updated_at: '2024-01-15T10:00:00Z',
};

async function setupMocks(page) {
  await page.addInitScript(
    ({ key, sessionJson, char }) => {
      const session = JSON.parse(sessionJson);
      localStorage.setItem(key, JSON.stringify(session));

      const origFetch = window.fetch;
      window.fetch = async function (url, init) {
        const urlStr = url.toString();

        if (urlStr.includes('/auth/v1/user')) {
          return new Response(JSON.stringify({ user: session.user }), {
            status: 200,
            headers: { 'content-type': 'application/json' },
          });
        }
        if (urlStr.includes('/auth/v1/token')) {
          return new Response(JSON.stringify({ session }), {
            status: 200,
            headers: { 'content-type': 'application/json' },
          });
        }
        if (urlStr.includes('/rest/v1/characters')) {
          const isSingle =
            init?.headers?.['Accept']?.includes('vnd.pgrst.object') ||
            init?.headers?.get?.('Accept')?.includes('vnd.pgrst.object');
          return new Response(JSON.stringify(isSingle ? char : [char]), {
            status: 200,
            headers: { 'content-type': 'application/json' },
          });
        }

        return origFetch(url, init);
      };
    },
    {
      key: STORAGE_KEY,
      sessionJson: JSON.stringify(FAKE_SESSION),
      char: MOCK_CHAR,
    }
  );
}

(async () => {
  const browser = await chromium.launch({
    executablePath: '/usr/bin/chromium',
  });
  const context = await browser.newContext({
    viewport: { width: 1280, height: 720 },
  });
  const page = await context.newPage();

  // Capture console logs
  page.on('console', msg =>
    console.log('PAGE CONSOLE:', msg.type(), msg.text())
  );
  page.on('pageerror', err => console.log('PAGE ERROR:', err.message));

  await setupMocks(page);

  console.log('Testing /character/view/qa-char-001...');
  await page.goto(
    'http://localhost:4174/character/view/qa-char-001?tab=overview',
    { timeout: 30000 }
  );
  await page.waitForTimeout(5000);

  const hasError =
    (await page.locator('text=Something went wrong').count()) > 0;
  const hasLoadError =
    (await page.locator('text=Failed to load character').count()) > 0;
  console.log('Has generic error:', hasError);
  console.log('Has load error:', hasLoadError);

  await page.screenshot({ path: '/tmp/char-view-test.png' });
  console.log('Screenshot saved to /tmp/char-view-test.png');

  await browser.close();
})();
