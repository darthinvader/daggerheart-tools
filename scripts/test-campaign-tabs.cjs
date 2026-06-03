const { chromium } = require('playwright');

const STORAGE_KEY = 'sb-example-auth-token';
const FAKE_SESSION = {
  access_token: 'fake-token',
  refresh_token: 'fake-refresh',
  expires_at: Date.now() / 1000 + 3600,
  expires_in: 3600,
  token_type: 'bearer',
  user: {
    id: 'qa-user-123',
    email: 'qa@example.com',
    user_metadata: { full_name: 'QA Tester' },
  },
};

async function setupMocks(page) {
  await page.addInitScript(
    ({ key, sessionJson }) => {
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
        if (urlStr.includes('/rest/v1/campaigns')) {
          return new Response(
            JSON.stringify([
              {
                id: 'qa-campaign-001',
                user_id: 'qa-user-123',
                name: 'The Shadow of the Deep',
                gm_id: 'qa-user-123',
                frame: {
                  name: 'The Shadow of the Deep',
                  complexity: '2',
                  pitch: 'An ancient evil awakens.',
                  toneAndFeel: ['Dark Fantasy'],
                  themes: ['Redemption'],
                  touchstones: ['Dark Souls'],
                  overview: 'The realm faces its darkest hour.',
                  communityGuidance: [],
                  ancestryGuidance: [],
                  classGuidance: [],
                  playerPrinciples: [],
                  gmPrinciples: [],
                  distinctions: [],
                  worldNotes: '',
                  mechanics: [],
                  sessionZeroQuestions: [],
                  createdAt: '2024-01-01T00:00:00Z',
                  updatedAt: '2024-06-01T00:00:00Z',
                  isTemplate: false,
                },
                players: [],
                sessions: [],
                npcs: [
                  {
                    id: 'npc-1',
                    name: 'Lord Valarian',
                    role: 'Antagonist',
                    description: 'A fallen paladin.',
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
                ],
                locations: [
                  {
                    id: 'loc-1',
                    name: 'Crystal Spire',
                    type: 'dungeon',
                    description: 'An ancient tower.',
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
                ],
                quests: [
                  {
                    id: 'quest-1',
                    name: 'Find the Crystal Keys',
                    description: 'Retrieve the keys.',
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
                ],
                organizations: [],
                story_threads: [],
                invite_code: 'SHADOW123',
                status: 'active',
                phase: 'act-1',
                notes: '',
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
                created_at: '2024-01-01T00:00:00Z',
                updated_at: '2024-06-01T00:00:00Z',
              },
            ]),
            { status: 200, headers: { 'content-type': 'application/json' } }
          );
        }
        return origFetch(url, init);
      };
    },
    { key: STORAGE_KEY, sessionJson: JSON.stringify(FAKE_SESSION) }
  );
}

(async () => {
  const browser = await chromium.launch({
    executablePath: '/usr/bin/chromium',
  });
  const page = await browser.newPage({
    viewport: { width: 1280, height: 720 },
  });

  await setupMocks(page);
  await page.goto('http://localhost:4174/gm/campaigns/qa-campaign-001', {
    timeout: 30000,
  });
  await page.waitForTimeout(2000);

  await page.screenshot({
    path: '/tmp/test-campaign-initial.png',
    fullPage: true,
  });
  console.log('Initial screenshot saved');

  // Check what tabs exist
  const tabs = await page.locator('[role="tab"]').all();
  console.log('Tabs found:', tabs.length);
  for (let i = 0; i < tabs.length; i++) {
    const text = await tabs[i].textContent();
    const val = await tabs[i].getAttribute('value');
    const dataVal = await tabs[i].getAttribute('data-value');
    const visible = await tabs[i].isVisible().catch(() => false);
    console.log(
      `  [${i}] text="${text?.trim()}", value="${val}", data-value="${dataVal}", visible=${visible}`
    );
  }

  // Try clicking by value
  const npcsTab = page.locator('[value="characters"]').first();
  const npcsVisible = await npcsTab.isVisible().catch(() => false);
  console.log('NPCs tab by [value="characters"] visible:', npcsVisible);

  if (npcsVisible) {
    await npcsTab.click();
    await page.waitForTimeout(1000);
    await page.screenshot({
      path: '/tmp/test-campaign-npcs.png',
      fullPage: true,
    });
    console.log('NPCs tab screenshot saved');
  }

  // Try clicking by text
  await page.goto('http://localhost:4174/gm/campaigns/qa-campaign-001', {
    timeout: 30000,
  });
  await page.waitForTimeout(2000);

  const npcsByText = page.locator('text=NPCs').first();
  const npcsTextVisible = await npcsByText.isVisible().catch(() => false);
  console.log('NPCs tab by text visible:', npcsTextVisible);

  if (npcsTextVisible) {
    await npcsByText.click();
    await page.waitForTimeout(1000);
    await page.screenshot({
      path: '/tmp/test-campaign-npcs-text.png',
      fullPage: true,
    });
    console.log('NPCs tab (by text) screenshot saved');
  }

  await browser.close();
})();
