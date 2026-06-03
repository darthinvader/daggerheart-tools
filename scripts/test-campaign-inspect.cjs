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
  await page.waitForTimeout(3000);

  // Get page HTML
  const html = await page.content();
  fs = require('fs');
  fs.writeFileSync('/tmp/test-campaign-page.html', html);
  console.log('HTML saved to /tmp/test-campaign-page.html');

  // Search for NPCs in HTML
  const npcsMatch = html.match(/NPCs/g);
  console.log('NPCs occurrences in HTML:', npcsMatch ? npcsMatch.length : 0);

  // Find all elements with text containing NPC
  const elementsWithNPC = await page.evaluate(() => {
    const results = [];
    const walker = document.createTreeWalker(
      document.body,
      NodeFilter.SHOW_TEXT
    );
    let node;
    while ((node = walker.nextNode())) {
      if (node.textContent.includes('NPC')) {
        const el = node.parentElement;
        results.push({
          tag: el.tagName,
          class: el.className,
          text: node.textContent.trim(),
        });
      }
    }
    return results;
  });
  console.log('Elements with NPC text:', elementsWithNPC.slice(0, 10));

  await browser.close();
})();
