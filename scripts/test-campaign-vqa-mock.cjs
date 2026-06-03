// Use the exact same mock setup as the visual QA script
const { chromium } = require('playwright');

const STORAGE_KEY = 'sb-example-auth-token';
const PREVIEW_PORT = 4174;
const PREVIEW_URL = `http://localhost:${PREVIEW_PORT}`;

const FAKE_SESSION = {
  access_token: 'fake-token',
  refresh_token: 'fake-refresh',
  expires_at: Date.now() / 1000 + 3600,
  expires_in: 3600,
  token_type: 'bearer',
  user: {
    id: 'qa-user-123',
    aud: 'authenticated',
    role: 'authenticated',
    email: 'qa@daggerheart.tools',
    user_metadata: { full_name: 'QA Tester' },
  },
};

const MOCK_DB = {
  characters: [],
  campaigns: [
    {
      id: 'qa-campaign-001',
      user_id: 'qa-user-123',
      name: 'The Shadow of the Deep',
      gm_id: 'qa-user-123',
      frame: {
        id: 'frame-001',
        name: 'The Shadow of the Deep',
        complexity: '2',
        pitch: 'An ancient evil awakens beneath the crystal spires.',
        toneAndFeel: ['Dark Fantasy', 'Gothic Horror'],
        themes: ['Redemption', 'Sacrifice', 'Betrayal'],
        touchstones: ['Dark Souls', 'Castlevania', 'Berserk'],
        overview:
          'The realm of Aethelgard faces its darkest hour as the Crystal Spires begin to crack, releasing ancient horrors that have been sealed for millennia.',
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
          id: 'sess-1',
          sessionNumber: 1,
          title: 'The Gathering Storm',
          summary:
            'The party meets in the tavern and receives a mysterious letter.',
          keyHighlights: ['Met in tavern', 'Received letter'],
          playerNotes: [],
          npcsInvolved: [],
          locationIds: [],
          questIds: [],
          organizationIds: [],
          rewards: [],
          questProgress: [],
          createdAt: '2024-01-15T00:00:00Z',
          updatedAt: '2024-01-15T00:00:00Z',
        },
      ],
      npcs: [
        {
          id: 'npc-1',
          name: 'Lord Valarian',
          role: 'Antagonist',
          description: 'A fallen paladin who seeks to unseal the ancient evil.',
          status: 'active',
          notes: '',
          features: [],
          sessionAppearances: [],
          questAppearances: [],
          connections: [],
          tags: [],
          locationIds: [],
          questIds: [],
          organizationIds: [],
          createdAt: '2024-01-01T00:00:00Z',
          updatedAt: '2024-01-01T00:00:00Z',
        },
        {
          id: 'npc-2',
          name: 'Mira the Healer',
          role: 'Ally',
          description: 'A wandering healer with knowledge of ancient curses.',
          status: 'active',
          notes: '',
          features: [],
          sessionAppearances: [],
          questAppearances: [],
          connections: [],
          tags: [],
          locationIds: [],
          questIds: [],
          organizationIds: [],
          createdAt: '2024-01-10T00:00:00Z',
          updatedAt: '2024-01-10T00:00:00Z',
        },
      ],
      locations: [
        {
          id: 'loc-1',
          name: 'Crystal Spire',
          type: 'dungeon',
          description:
            'An ancient tower of crystalline stone that hums with latent magic.',
          status: 'active',
          notes: '',
          pointsOfInterest: [],
          connectedLocations: [],
          npcIds: [],
          questIds: [],
          organizationIds: [],
          sessionAppearances: [],
          tags: [],
          createdAt: '2024-01-01T00:00:00Z',
          updatedAt: '2024-01-01T00:00:00Z',
        },
        {
          id: 'loc-2',
          name: 'The Sunken Cathedral',
          type: 'dungeon',
          description: 'A flooded temple beneath the city.',
          status: 'active',
          notes: '',
          pointsOfInterest: [],
          connectedLocations: [],
          npcIds: [],
          questIds: [],
          organizationIds: [],
          sessionAppearances: [],
          tags: [],
          createdAt: '2024-01-15T00:00:00Z',
          updatedAt: '2024-01-15T00:00:00Z',
        },
      ],
      quests: [
        {
          id: 'quest-1',
          name: 'Find the Crystal Keys',
          description:
            'Retrieve the three crystal keys to seal the ancient evil.',
          status: 'active',
          notes: '',
          npcIds: [],
          locationIds: [],
          organizationIds: [],
          sessionAppearances: [],
          tags: [],
          createdAt: '2024-01-01T00:00:00Z',
          updatedAt: '2024-01-01T00:00:00Z',
        },
        {
          id: 'quest-2',
          name: 'Rescue Mira',
          description: "Mira has been captured by Lord Valarian's agents.",
          status: 'active',
          notes: '',
          npcIds: [],
          locationIds: [],
          organizationIds: [],
          sessionAppearances: [],
          tags: [],
          createdAt: '2024-01-15T00:00:00Z',
          updatedAt: '2024-01-15T00:00:00Z',
        },
      ],
      organizations: [],
      story_threads: [],
      invite_code: 'SHADOW123',
      status: 'active',
      phase: 'act-1',
      notes: 'Campaign notes go here.',
      battles: [],
      calendar: null,
      calendar_enabled: false,
      shop_enabled: false,
      shop_settings: null,
      beast_feast: null,
      beast_feast_enabled: false,
      session_zero: null,
      session_prep_checklist: [],
      party_inventory: [],
      deleted_at: null,
      created_at: '2024-01-01T00:00:00.000Z',
      updated_at: '2024-06-01T00:00:00.000Z',
    },
  ],
  standalone_battles: [],
  homebrew_content: [],
  homebrew_stars: [],
  homebrew_collections: [],
  homebrew_collection_items: [],
  homebrew_comments: [],
  soundboard_tracks: [],
  soundboard_presets: [],
  scheduling_polls: [],
};

async function setupAllMocks(page) {
  await page.addInitScript(
    ({ key, sessionJson, mockDb }) => {
      const session = JSON.parse(sessionJson);
      const __DB = JSON.parse(JSON.stringify(mockDb));
      localStorage.setItem(key, JSON.stringify(session));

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
        if (!url.includes('/rest/v1/'))
          return origFetch.call(this, input, init);
        const match = url.match(/\/rest\/v1\/([^?]+)(\?.*)?/);
        if (!match) return origFetch.call(this, input, init);
        const [, path, qs] = match;
        const method = (init?.method || 'GET').toUpperCase();
        const isSingle = (
          init?.headers?.get?.('Accept') ||
          init?.headers?.['Accept'] ||
          ''
        ).includes('vnd.pgrst.object+json');
        const query = {};
        const sp = new URLSearchParams(qs || '');
        for (const [k, v] of sp) {
          const vm = v.match(/^([^.]+)\.?(.*)$/);
          query[k] = vm ? { op: vm[1], value: vm[2] || '' } : v;
        }
        const table = path;
        const tableData = __DB[table] || [];
        if (method === 'GET') {
          let results = tableData;
          for (const [k, v] of Object.entries(query)) {
            if (k === 'select' || k === 'order') continue;
            results = results.filter(r => String(r[k]) === v.value);
          }
          if (isSingle) {
            return new Response(JSON.stringify(results[0] || null), {
              status: 200,
              headers: { 'content-type': 'application/json' },
            });
          }
          return new Response(JSON.stringify(results), {
            status: 200,
            headers: { 'content-type': 'application/json' },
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

(async () => {
  const browser = await chromium.launch({
    executablePath: '/usr/bin/chromium',
  });
  const page = await browser.newPage({
    viewport: { width: 1280, height: 720 },
  });

  page.on('console', msg => console.log('CONSOLE:', msg.type(), msg.text()));
  page.on('pageerror', err => console.log('PAGEERROR:', err.message));

  await setupAllMocks(page);
  await page.goto(`${PREVIEW_URL}/gm/campaigns/qa-campaign-001`, {
    timeout: 30000,
  });
  await page.waitForTimeout(3000);

  await page.screenshot({ path: '/tmp/test-vqa-initial.png', fullPage: true });
  console.log('Initial screenshot saved');

  const url1 = page.url();
  console.log('URL after initial load:', url1);

  // Try clicking NPCs tab
  const npcsTab = page.locator('[role="tab"][value="characters"]').first();
  const visible = await npcsTab.isVisible().catch(() => false);
  console.log('NPCs tab visible:', visible);

  if (visible) {
    await npcsTab.click();
    await page.waitForTimeout(1500);
    const url2 = page.url();
    console.log('URL after NPCs click:', url2);
    await page.screenshot({ path: '/tmp/test-vqa-npcs.png', fullPage: true });
    console.log('NPCs tab screenshot saved');
  }

  await browser.close();
})();
