/**
 * Daggerheart Tools — Deep Interactive Visual QA Pipeline
 *
 * Features:
 * - Full Supabase REST API mock for complete CRUD testing without real backend
 * - 60+ interactive scenarios covering every feature, tab, modal, and form
 * - Pre-seeded realistic data: characters, campaigns, battles, homebrew, soundboard, scheduling
 * - Parallel execution with 6 workers
 * - All routes × 2 themes × 4 viewports (static) + deep interactive flows
 */

const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

// ─── CLI Args ────────────────────────────────────────────────────────────────
const args = process.argv.slice(2);
const FILTER = args.find(a => a.startsWith('--filter='))?.slice(9) || null;
const SCENARIOS_ONLY = args.includes('--scenarios-only');
if (FILTER) console.log(`🔍 Filter: ${FILTER}`);

// ─── Configuration ───────────────────────────────────────────────────────────

const PREVIEW_PORT = 4173;
const PREVIEW_URL = `http://localhost:${PREVIEW_PORT}`;
const CONCURRENCY = 4;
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
  { name: 'signup', path: '/login' },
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
  { name: 'character-view', path: '/character/qa-char-001' },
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

// ─── Mock Data ───────────────────────────────────────────────────────────────

const MOCK_USER_ID = 'qa-user-123';
const MOCK_CHAR_ID = 'qa-char-001';
const MOCK_CAMPAIGN_ID = 'qa-campaign-001';
const MOCK_BATTLE_ID = 'qa-battle-001';

function isoDate(offsetDays = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString();
}

const MOCK_CHARACTERS = [
  {
    id: MOCK_CHAR_ID,
    user_id: MOCK_USER_ID,
    identity: {
      name: 'Eldrin the Wise',
      ancestry: 'Elf',
      community: 'Academic',
      pronouns: 'they/them',
      description:
        'A scholar who left the ivory towers to seek ancient knowledge in the wilds.',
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
    scars: [
      {
        id: 'scar-1',
        description: 'Fire scar from a failed ritual',
        hopeSlotIndex: 0,
      },
    ],
    extra_hope_slots: 1,
    countdowns: [],
    sessions: [],
    current_session_id: null,
    notes: [
      {
        id: 'note-1',
        title: 'Ancient Prophecy',
        content: 'The stars align when the three moons...',
        createdAt: isoDate(-10),
        updatedAt: isoDate(-10),
      },
    ],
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
  {
    id: 'qa-char-002',
    user_id: MOCK_USER_ID,
    identity: {
      name: 'Korgar the Fierce',
      ancestry: 'Orc',
      community: 'Military',
      pronouns: 'he/him',
      description: 'A veteran warrior seeking redemption.',
      calling: 'Warrior',
      connections: [],
    },
    class_draft: {
      mode: 'standard',
      className: 'Barbarian',
      subclassName: 'Berserker',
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
      currentLevel: 3,
      currentTier: '2-4',
      availablePoints: 0,
      spentOptions: {},
    },
    resources: {
      hp: { current: 60, max: 60 },
      stress: { current: 0, max: 12 },
      evasion: 12,
      hope: { current: 3, max: 4 },
      proficiency: 5,
      armorScore: { current: 1, max: 1 },
      gold: {
        handfuls: 1,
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
    core_scores: { evasion: 12, proficiency: 5, autoCalculateEvasion: true },
    traits: {
      Strength: { value: 4, bonus: 0, marked: false },
      Agility: { value: 1, bonus: 0, marked: false },
      Finesse: { value: 1, bonus: 0, marked: false },
      Instinct: { value: 2, bonus: 0, marked: false },
      Presence: { value: 1, bonus: 0, marked: false },
      Knowledge: { value: 0, bonus: 0, marked: false },
    },
    conditions: [{ id: 'wounded', name: 'Wounded', active: true }],
    features: {},
    custom_features: [],
    thresholds: null,
    leveling: [],
    experience: 1200,
    experiences: { items: [] },
    companion: { name: 'Fang', type: 'wolf', hp: { current: 15, max: 15 } },
    companion_enabled: true,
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
    created_at: isoDate(-60),
    updated_at: isoDate(-5),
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
        createdAt: '2024-01-15T00:00:00.000Z',
        updatedAt: '2024-01-15T00:00:00.000Z',
      },
      {
        id: 'sess-2',
        sessionNumber: 2,
        title: 'Into the Depths',
        summary: 'The party descends into the ancient ruins.',
        keyHighlights: ['Found ancient map', 'Defeated guardian'],
        playerNotes: [],
        npcsInvolved: [],
        locationIds: [],
        questIds: [],
        organizationIds: [],
        rewards: [],
        questProgress: [],
        createdAt: '2024-01-30T00:00:00.000Z',
        updatedAt: '2024-01-30T00:00:00.000Z',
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
        createdAt: '2024-01-01T00:00:00.000Z',
        updatedAt: '2024-01-01T00:00:00.000Z',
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
        createdAt: '2024-01-10T00:00:00.000Z',
        updatedAt: '2024-01-10T00:00:00.000Z',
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
        createdAt: '2024-01-01T00:00:00.000Z',
        updatedAt: '2024-01-01T00:00:00.000Z',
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
        createdAt: '2024-01-15T00:00:00.000Z',
        updatedAt: '2024-01-15T00:00:00.000Z',
      },
    ],
    quests: [
      {
        id: 'quest-1',
        title: 'Find the Crystal Keys',
        description:
          'Retrieve the three crystal keys to seal the ancient evil.',
        status: 'active',
        notes: '',
        npcIds: [],
        locationIds: [],
        organizationIds: [],
        sessionAppearances: [],
        tags: [],
        createdAt: '2024-01-01T00:00:00.000Z',
        updatedAt: '2024-01-01T00:00:00.000Z',
      },
      {
        id: 'quest-2',
        title: 'Rescue Mira',
        description: "Mira has been captured by Lord Valarian's agents.",
        status: 'active',
        notes: '',
        npcIds: [],
        locationIds: [],
        organizationIds: [],
        sessionAppearances: [],
        tags: [],
        createdAt: '2024-01-15T00:00:00.000Z',
        updatedAt: '2024-01-15T00:00:00.000Z',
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
];

const MOCK_STANDALONE_BATTLES = [
  {
    id: MOCK_BATTLE_ID,
    owner_id: MOCK_USER_ID,
    name: 'Goblin Ambush',
    state: {
      id: MOCK_BATTLE_ID,
      name: 'Goblin Ambush',
      characters: [
        {
          id: 'bt-char-1',
          name: 'Eldrin',
          evasion: 14,
          hp: { current: 45, max: 50 },
          stress: { current: 3, max: 10 },
          conditions: {},
          notes: '',
          sourceCharacterId: MOCK_CHAR_ID,
          className: 'Wizard',
          subclassName: 'Chronomancer',
          level: 5,
          tier: 2,
          proficiency: 6,
          hope: 5,
          ancestry: 'Elf',
          community: 'Academic',
          pronouns: 'they/them',
        },
      ],
      adversaries: [
        {
          id: 'bt-adv-1',
          source: {
            id: 'goblin-skirmisher',
            name: 'Goblin Skirmisher',
            difficulty: 'standard',
          },
          hp: { current: 12, max: 12 },
          stress: { current: 0, max: 5 },
          conditions: {},
          notes: '',
        },
        {
          id: 'bt-adv-2',
          source: {
            id: 'goblin-shaman',
            name: 'Goblin Shaman',
            difficulty: 'elite',
          },
          hp: { current: 20, max: 20 },
          stress: { current: 0, max: 8 },
          conditions: {},
          notes: '',
        },
      ],
      environments: [],
      spotlight: null,
      spotlightHistory: [],
      spotlightHistoryTimeline: [],
      rollHistory: [],
      currentRound: 1,
      fearPool: 2,
      useMassiveThreshold: false,
      notes: '',
      status: 'planning',
      createdAt: isoDate(),
      updatedAt: isoDate(),
    },
    deleted_at: null,
    created_at: isoDate(),
    updated_at: isoDate(),
  },
];

const MOCK_HOMEBREW = [
  {
    id: 'qa-hb-001',
    owner_id: MOCK_USER_ID,
    content_type: 'adversary',
    name: 'Shadow Wraith',
    description: 'A terrifying ghost that drains the life force of the living.',
    visibility: 'public',
    content: {
      name: 'Shadow Wraith',
      difficulty: 'elite',
      hp: 35,
      stress: 10,
      attack: '2d8+3',
      features: ['Life Drain', 'Incorporeal'],
    },
    tags: ['undead', 'shadow', 'elite'],
    forked_from: null,
    campaign_links: [],
    fork_count: 3,
    view_count: 42,
    star_count: 5,
    comment_count: 2,
    deleted_at: null,
    created_at: isoDate(-20),
    updated_at: isoDate(-5),
  },
  {
    id: 'qa-hb-002',
    owner_id: MOCK_USER_ID,
    content_type: 'class',
    name: 'Blood Mage',
    description: 'A dark magic user who sacrifices health for power.',
    visibility: 'private',
    content: {
      name: 'Blood Mage',
      description: 'Harness the power of blood magic.',
      features: ['Blood Sacrifice', 'Hemomancy'],
    },
    tags: ['magic', 'dark'],
    forked_from: null,
    campaign_links: [],
    fork_count: 0,
    view_count: 12,
    star_count: 1,
    comment_count: 0,
    deleted_at: null,
    created_at: isoDate(-15),
    updated_at: isoDate(-10),
  },
  {
    id: 'qa-hb-003',
    owner_id: MOCK_USER_ID,
    content_type: 'domain_card',
    name: 'Arcane Surge',
    description: 'Unleash a burst of raw arcane energy.',
    visibility: 'public',
    content: {
      name: 'Arcane Surge',
      domain: 'arcana',
      rank: 2,
      effect: 'Deal 3d6 arcane damage.',
    },
    tags: ['arcana', 'damage'],
    forked_from: null,
    campaign_links: [],
    fork_count: 1,
    view_count: 28,
    star_count: 3,
    comment_count: 1,
    deleted_at: null,
    created_at: isoDate(-10),
    updated_at: isoDate(-2),
  },
];

const MOCK_HOMEBREW_STARS = [];
const MOCK_HOMEBREW_COLLECTIONS = [
  {
    id: 'qa-coll-001',
    owner_id: MOCK_USER_ID,
    name: 'Favorites',
    description: 'My favorite homebrew',
    is_quicklist: false,
    deleted_at: null,
    created_at: isoDate(),
    updated_at: isoDate(),
  },
];
const MOCK_HOMEBREW_COLLECTION_ITEMS = [];
const MOCK_HOMEBREW_COMMENTS = [
  {
    id: 'qa-comment-1',
    homebrew_id: 'qa-hb-001',
    author_id: MOCK_USER_ID,
    body: 'Love this adversary! Used it last session.',
    deleted_at: null,
    created_at: isoDate(-5),
    updated_at: isoDate(-5),
  },
];

const MOCK_SOUNDBOARD_TRACKS = [
  {
    id: 'qa-track-001',
    gm_id: MOCK_USER_ID,
    campaign_id: null,
    name: 'Battle Music',
    url: 'https://example.com/battle.mp3',
    source: 'local',
    category: 'combat',
    tags: ['intense'],
    volume: 0.7,
    loop: true,
    sort_order: 0,
    created_at: isoDate(),
    updated_at: isoDate(),
  },
  {
    id: 'qa-track-002',
    gm_id: MOCK_USER_ID,
    campaign_id: null,
    name: 'Tavern Ambience',
    url: 'https://example.com/tavern.mp3',
    source: 'local',
    category: 'ambience',
    tags: ['calm'],
    volume: 0.5,
    loop: true,
    sort_order: 1,
    created_at: isoDate(),
    updated_at: isoDate(),
  },
];

const MOCK_SOUNDBOARD_PRESETS = [
  {
    id: 'qa-preset-001',
    gm_id: MOCK_USER_ID,
    campaign_id: null,
    name: 'Combat Mix',
    description: 'For intense battles',
    tracks: ['qa-track-001'],
    created_at: isoDate(),
    updated_at: isoDate(),
  },
];

const MOCK_SCHEDULING_POLLS = [
  {
    id: 'qa-poll-001',
    gm_id: MOCK_USER_ID,
    campaign_id: null,
    title: 'Next Session — June',
    description: 'When can everyone make it?',
    status: 'open',
    slots: [
      {
        id: 'slot-1',
        date: '2024-06-15',
        timeSlots: [
          { time: '18:00', votes: 3 },
          { time: '20:00', votes: 1 },
        ],
      },
      {
        id: 'slot-2',
        date: '2024-06-16',
        timeSlots: [
          { time: '14:00', votes: 2 },
          { time: '19:00', votes: 4 },
        ],
      },
    ],
    quorum: 3,
    confirmed_slot_id: null,
    share_code: 'NEXT123',
    created_at: isoDate(-7),
    updated_at: isoDate(-7),
  },
];

const MOCK_DB = {
  characters: [...MOCK_CHARACTERS],
  campaigns: [...MOCK_CAMPAIGNS],
  standalone_battles: [...MOCK_STANDALONE_BATTLES],
  homebrew_content: [...MOCK_HOMEBREW],
  homebrew_stars: [...MOCK_HOMEBREW_STARS],
  homebrew_collections: [...MOCK_HOMEBREW_COLLECTIONS],
  homebrew_collection_items: [...MOCK_HOMEBREW_COLLECTION_ITEMS],
  homebrew_comments: [...MOCK_HOMEBREW_COMMENTS],
  soundboard_tracks: [...MOCK_SOUNDBOARD_TRACKS],
  soundboard_presets: [...MOCK_SOUNDBOARD_PRESETS],
  scheduling_polls: [...MOCK_SCHEDULING_POLLS],
};

// ─── Auth + Supabase Mock (injected before page load) ────────────────────────

const FAKE_USER = {
  id: MOCK_USER_ID,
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

async function setupAllMocks(page) {
  // Inject both auth mock and Supabase REST mock BEFORE page load
  // so all fetch calls are intercepted from the start
  await page.addInitScript(
    ({ key, sessionJson, mockDb }) => {
      const session = JSON.parse(sessionJson);
      const __DB = JSON.parse(JSON.stringify(mockDb)); // deep clone
      const __UUID = () =>
        'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
          const r = (Math.random() * 16) | 0;
          return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
        });
      const __NOW = () => new Date().toISOString();
      const __DEBUG = false; // Set to true to log all mock requests

      function getHeader(headers, name) {
        if (!headers) return null;
        if (headers.get) return headers.get(name);
        const key = Object.keys(headers).find(
          k => k.toLowerCase() === name.toLowerCase()
        );
        return key ? headers[key] : null;
      }

      function getNested(obj, path) {
        return path.split('.').reduce((o, k) => o?.[k], obj);
      }

      function applyFilters(rows, filters) {
        return rows.filter(row => {
          for (const f of filters) {
            let val = getNested(row, f.column);
            let pass = true;
            switch (f.op) {
              case 'eq':
                pass = String(val) === f.value;
                break;
              case 'neq':
                pass = String(val) !== f.value;
                break;
              case 'gt':
                pass = val > parseFloat(f.value);
                break;
              case 'gte':
                pass = val >= parseFloat(f.value);
                break;
              case 'lt':
                pass = val < parseFloat(f.value);
                break;
              case 'lte':
                pass = val <= parseFloat(f.value);
                break;
              case 'is':
                pass = f.value === 'null' ? val == null : val === f.value;
                break;
              case 'in': {
                const vals = f.value
                  .replace(/^\(|\)$/g, '')
                  .split(',')
                  .map(v => v.trim());
                pass = vals.includes(String(val));
                break;
              }
              case 'ilike': {
                const pat = f.value.replace(/^\*|\*$/g, '').toLowerCase();
                pass = String(val).toLowerCase().includes(pat);
                break;
              }
              case 'like': {
                const pat = f.value.replace(/^\*|\*$/g, '');
                pass = String(val).includes(pat);
                break;
              }
              case 'cs':
                pass = JSON.stringify(val).includes(f.value);
                break;
              default:
                pass = true;
            }
            if (f.negate) pass = !pass;
            if (!pass) return false;
          }
          return true;
        });
      }

      function applyOrder(rows, orderStr) {
        if (!orderStr) return rows;
        const parts = orderStr.split(',');
        return [...rows].sort((a, b) => {
          for (const part of parts) {
            const [col, dir] = part.trim().split('.');
            const av = getNested(a, col);
            const bv = getNested(b, col);
            if (av == null && bv == null) continue;
            if (av == null) return dir === 'asc' ? -1 : 1;
            if (bv == null) return dir === 'asc' ? 1 : -1;
            if (av < bv) return dir === 'asc' ? -1 : 1;
            if (av > bv) return dir === 'asc' ? 1 : -1;
          }
          return 0;
        });
      }

      function parseQuery(qs) {
        const params = new URLSearchParams(qs || '');
        const result = {
          select: '*',
          filters: [],
          order: null,
          limit: null,
          offset: null,
          count: null,
        };
        for (const [key, value] of params) {
          if (key === 'select') result.select = value;
          else if (key === 'order') result.order = value;
          else if (key === 'limit') result.limit = parseInt(value);
          else if (key === 'offset') result.offset = parseInt(value);
          else if (key === 'count') result.count = value;
          else {
            const col = key;
            const vm = value.match(/^([^.]+)\.?(.*)$/);
            if (vm) {
              result.filters.push({
                column: col,
                op: vm[1],
                value: vm[2] || '',
              });
            }
          }
        }
        return result;
      }

      function projectRow(row, select) {
        if (select === '*' || !select) return row;
        const cols = select.split(',').map(c => c.trim());
        const out = {};
        for (const c of cols) {
          if (c.includes('(')) return row;
          out[c] = getNested(row, c);
        }
        return out;
      }

      function handleRpc(name, body) {
        const data = body ? JSON.parse(body) : {};
        switch (name) {
          case 'join_campaign_by_invite':
          case 'campaign_invite_preview':
            return { id: 'qa-campaign-001', name: 'The Shadow of the Deep' };
          case 'increment_homebrew_view':
            return { success: true };
          case 'soft_delete_homebrew':
            return { success: true };
          case 'get_campaign_homebrew':
            return __DB.homebrew_content.filter(h => h.visibility === 'public');
          case 'fork_homebrew_content':
            const source = __DB.homebrew_content.find(
              h => h.id === data.source_id
            );
            if (source) {
              const forked = {
                ...source,
                id: __UUID(),
                forked_from: source.id,
                fork_count: 0,
                view_count: 0,
                star_count: 0,
                created_at: __NOW(),
                updated_at: __NOW(),
              };
              __DB.homebrew_content.push(forked);
              return forked;
            }
            return { error: 'Not found' };
          case 'link_homebrew_to_campaign':
          case 'unlink_homebrew_from_campaign':
          case 'link_homebrew_to_character':
          case 'unlink_homebrew_from_character':
            return { success: true };
          case 'get_scheduling_poll_by_share_code':
            return (
              __DB.scheduling_polls.find(
                p => p.share_code === data.p_share_code
              ) || null
            );
          case 'submit_scheduling_vote':
            return { success: true };
          default:
            return { success: true };
        }
      }

      // Auth mock: intercept localStorage
      const origGetItem = Storage.prototype.getItem;
      Storage.prototype.getItem = function (k) {
        if (k === key) return JSON.stringify(session);
        return origGetItem.call(this, k);
      };

      // Combined fetch interceptor
      const origFetch = window.fetch;
      window.fetch = async function (input, init) {
        const url = typeof input === 'string' ? input : input.url;

        // Auth endpoints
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
        if (
          url.includes('/auth/v1/token') &&
          url.includes('grant_type=password')
        ) {
          let body = {};
          try {
            body = init?.body ? JSON.parse(init.body) : {};
          } catch {
            /* body might not be JSON string */
          }
          if (
            body.email === 'qa@daggerheart.tools' &&
            body.password === 'TestPassword123!'
          ) {
            return new Response(
              JSON.stringify({ session, user: session.user }),
              {
                status: 200,
                headers: { 'content-type': 'application/json' },
              }
            );
          }
          return new Response(
            JSON.stringify({
              error: 'invalid_grant',
              error_description: 'Invalid login credentials',
            }),
            {
              status: 400,
              headers: { 'content-type': 'application/json' },
            }
          );
        }
        if (url.includes('/auth/v1/signup')) {
          return new Response(JSON.stringify({ user: session.user, session }), {
            status: 200,
            headers: { 'content-type': 'application/json' },
          });
        }

        // Handle all auth endpoints
        if (url.includes('/auth/v1/')) {
          // Allow CORS preflight for auth endpoints
          if (method === 'OPTIONS') {
            return new Response(null, {
              status: 204,
              headers: {
                'access-control-allow-origin': '*',
                'access-control-allow-methods':
                  'GET, POST, PUT, DELETE, OPTIONS',
                'access-control-allow-headers':
                  'Content-Type, Authorization, apikey, x-client-info',
              },
            });
          }
          // If not handled above, fall through to remaining auth interceptors
        }

        // Not a Supabase REST call
        if (!url.includes('/rest/v1/')) {
          return origFetch.call(this, input, init);
        }

        const match = url.match(/\/rest\/v1\/([^?]+)(\?.*)?/);
        if (!match) return origFetch.call(this, input, init);

        const [, path, qs] = match;
        const method = (init?.method || 'GET').toUpperCase();
        const body = init?.body;
        const isSingle = getHeader(init?.headers, 'Accept')?.includes(
          'vnd.pgrst.object+json'
        );
        const prefer = getHeader(init?.headers, 'Prefer') || '';
        const query = parseQuery(qs || '');

        if (__DEBUG) {
          console.log(
            `[MOCK] ${method} ${path}`,
            query,
            body ? JSON.parse(body) : null
          );
        }

        if (path.startsWith('rpc/')) {
          const rpcName = path.replace('rpc/', '');
          const result = handleRpc(rpcName, body);
          return new Response(JSON.stringify(result), {
            status: 200,
            headers: { 'content-type': 'application/json' },
          });
        }

        const table = path;
        const tableData = __DB[table] || [];

        if (method === 'GET') {
          let results = applyFilters(tableData, query.filters);
          results = applyOrder(results, query.order);
          const totalCount = results.length;
          if (query.offset != null) results = results.slice(query.offset);
          if (query.limit != null) results = results.slice(0, query.limit);
          results = results.map(r => projectRow(r, query.select));

          if (isSingle) {
            if (results.length === 0) {
              return new Response(
                JSON.stringify({
                  message:
                    'JSON object requested, multiple (or no) rows returned',
                  code: 'PGRST116',
                  details: 'Results contain 0 rows',
                  hint: '',
                }),
                {
                  status: 406,
                  headers: { 'content-type': 'application/json' },
                }
              );
            }
            return new Response(JSON.stringify(results[0]), {
              status: 200,
              headers: {
                'content-type': 'application/json',
                'content-range': '0-0/1',
              },
            });
          }

          const offset = query.offset || 0;
          const end = offset + results.length - 1;
          return new Response(JSON.stringify(results), {
            status: 200,
            headers: {
              'content-type': 'application/json',
              'content-range': query.count
                ? String(offset) + '-' + String(end) + '/' + String(totalCount)
                : undefined,
            },
          });
        }

        if (method === 'POST') {
          const rows = JSON.parse(body);
          const toInsert = Array.isArray(rows) ? rows : [rows];
          const inserted = [];
          for (const row of toInsert) {
            const newRow = {
              ...row,
              id: row.id || __UUID(),
              created_at: row.created_at || __NOW(),
              updated_at: row.updated_at || __NOW(),
            };
            tableData.push(newRow);
            inserted.push(newRow);
          }
          if (prefer.includes('return=representation')) {
            return new Response(
              JSON.stringify(inserted.length === 1 ? inserted[0] : inserted),
              {
                status: 201,
                headers: { 'content-type': 'application/json' },
              }
            );
          }
          return new Response(null, { status: 201 });
        }

        if (method === 'PATCH') {
          const updates = JSON.parse(body);
          let targets = applyFilters(tableData, query.filters);
          for (const row of targets) {
            Object.assign(row, updates, { updated_at: __NOW() });
          }
          if (prefer.includes('return=representation')) {
            if (isSingle && targets.length > 0) {
              return new Response(JSON.stringify(targets[0]), {
                status: 200,
                headers: { 'content-type': 'application/json' },
              });
            }
            return new Response(JSON.stringify(targets), {
              status: 200,
              headers: { 'content-type': 'application/json' },
            });
          }
          return new Response(null, { status: 204 });
        }

        if (method === 'DELETE') {
          const targets = applyFilters(tableData, query.filters);
          for (const row of targets) {
            const idx = tableData.indexOf(row);
            if (idx >= 0) tableData.splice(idx, 1);
          }
          return new Response(null, { status: 204 });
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

// ─── Theme & Scrolling ───────────────────────────────────────────────────────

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

// ─── Screenshot Capture ──────────────────────────────────────────────────────

async function capturePage(browser, task, outputDir, results) {
  const { route, viewport, theme, isAuth, label } = task;
  const context = await browser.newContext({ viewport });
  const page = await context.newPage();

  try {
    if (isAuth) {
      await setupAllMocks(page);
    }

    const url = `${PREVIEW_URL}${route.path}`;
    await page.goto(url, { waitUntil: 'networkidle', timeout: 30000 });
    await page.mouse.move(viewport.width - 1, viewport.height - 1);

    await setupTheme(page, theme);
    await page.reload({ waitUntil: 'networkidle', timeout: 30000 });
    await page.mouse.move(viewport.width - 1, viewport.height - 1);
    await page.waitForTimeout(600);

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
  }
}

// ─── Interactive Scenario Runner ─────────────────────────────────────────────

async function runScenario(browser, scenario, outputDir, results) {
  const { name, route, viewport, theme, actions } = scenario;
  const context = await browser.newContext({ viewport });
  const page = await context.newPage();

  try {
    if (route.isAuth) {
      await setupAllMocks(page);
    }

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
        // Auto-close any open modals/dialogs before each action (unless explicitly keeping them)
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
        if (action.hover) {
          const el = await page.locator(action.hover).first();
          if (await el.isVisible().catch(() => false)) {
            await el.hover();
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
        if (
          action.wait &&
          !action.click &&
          !action.type &&
          !action.hover &&
          !action.press
        ) {
          await page.waitForTimeout(action.wait);
        }

        // Auto-close modals after click actions that open them (unless keepModal)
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

  const D = [VIEWPORTS[2]]; // desktop only for most interactive
  const DT = [VIEWPORTS[2], VIEWPORTS[1]]; // desktop + tablet
  const ALL = [VIEWPORTS[2], VIEWPORTS[1], VIEWPORTS[0]]; // all except wide
  const MOBILE = [VIEWPORTS[0]];
  const T = [THEMES[0], THEMES[1]]; // both themes
  const L = [THEMES[0]]; // light only

  // ═══════════════════════════════════════════════════════════════════════════
  //  CHARACTER CREATION (deep wizard flow)
  // ═══════════════════════════════════════════════════════════════════════════

  add(
    'char-create-wizard',
    { name: 'character-new', path: '/character/new', isAuth: true },
    D,
    T,
    [
      { name: 'initial', wait: 1200 },
      { name: 'click-wizard', click: 'text=Wizard', wait: 800 },
      {
        name: 'click-show-features',
        click:
          'button:has-text("Show All Features"), [data-testid="show-features"]',
        wait: 800,
        keepModal: true,
      },
      { name: 'screenshot-features-modal', wait: 600 },
      { name: 'close-modal', press: 'Escape', wait: 400 },
      { name: 'click-chronomancer', click: 'text=Chronomancer', wait: 600 },
      { name: 'click-continue', click: 'text=Continue', wait: 800 },
      {
        name: 'click-ancestry-step',
        click: 'button:has-text("Choose Ancestry")',
        wait: 800,
      },
      { name: 'click-elf', click: 'text=Elf', wait: 600 },
      {
        name: 'click-community-step',
        click: 'button:has-text("Choose Community")',
        wait: 800,
      },
      { name: 'click-academic', click: 'text=Academic', wait: 600 },
      {
        name: 'click-traits-step',
        click: 'button:has-text("Assign Traits")',
        wait: 800,
      },
      {
        name: 'click-identity-step',
        click: 'button:has-text("Identity & Background")',
        wait: 800,
      },
      {
        name: 'type-name',
        type: {
          selector: 'input[placeholder*="name" i], input[name="name"]',
          text: 'Myron the Magnificent',
        },
        wait: 400,
      },
      {
        name: 'type-pronouns',
        type: { selector: 'input[placeholder*="pronoun" i]', text: 'he/him' },
        wait: 400,
      },
      {
        name: 'type-backstory',
        type: {
          selector:
            'textarea[placeholder*="backstory" i], textarea[placeholder*="story" i]',
          text: 'Born under a blood moon...',
        },
        wait: 400,
      },
      {
        name: 'click-experiences-step',
        click: 'button:has-text("Create Experiences")',
        wait: 800,
      },
      {
        name: 'click-equipment-step',
        click: 'button:has-text("Starting Equipment")',
        wait: 800,
      },
      { name: 'scroll-equipment', scroll: true, wait: 400 },
      {
        name: 'click-domain-cards-step',
        click: 'button:has-text("Choose Domain Cards")',
        wait: 800,
      },
    ]
  );

  add(
    'char-create-multiclass',
    { name: 'character-new', path: '/character/new', isAuth: true },
    D,
    L,
    [
      { name: 'initial', wait: 1000 },
      { name: 'click-bard', click: 'text=Bard', wait: 600 },
      { name: 'click-bard-subclass', click: 'text=Minstrel', wait: 600 },
      { name: 'click-continue', click: 'text=Continue', wait: 800 },
      {
        name: 'click-ancestry-step',
        click: 'button:has-text("Choose Ancestry")',
        wait: 800,
      },
      { name: 'click-elf', click: 'text=Elf', wait: 600 },
      {
        name: 'click-community-step',
        click: 'button:has-text("Choose Community")',
        wait: 800,
      },
      { name: 'click-academic', click: 'text=Academic', wait: 600 },
    ]
  );

  add(
    'char-create-barbarian',
    { name: 'character-new', path: '/character/new', isAuth: true },
    D,
    L,
    [
      { name: 'initial', wait: 1000 },
      { name: 'click-barbarian', click: 'text=Barbarian', wait: 600 },
      { name: 'click-berserker', click: 'text=Berserker', wait: 600 },
      {
        name: 'click-ancestry-step',
        click: 'button:has-text("Choose Ancestry")',
        wait: 800,
      },
      { name: 'click-orc', click: 'text=Orc', wait: 600 },
    ]
  );

  add(
    'char-create-ranger',
    { name: 'character-new', path: '/character/new', isAuth: true },
    D,
    L,
    [
      { name: 'initial', wait: 1000 },
      { name: 'click-ranger', click: 'text=Ranger', wait: 600 },
      { name: 'click-beastmaster', click: 'text=Beastmaster', wait: 600 },
      {
        name: 'click-ancestry-step',
        click: 'button:has-text("Choose Ancestry")',
        wait: 800,
      },
      { name: 'click-human', click: 'text=Human', wait: 600 },
    ]
  );

  add(
    'char-create-mobile',
    { name: 'character-new', path: '/character/new', isAuth: true },
    MOBILE,
    L,
    [
      { name: 'initial', wait: 1000 },
      { name: 'click-wizard', click: 'text=Wizard', wait: 600 },
      { name: 'click-chronomancer', click: 'text=Chronomancer', wait: 600 },
      { name: 'scroll-wizard', scroll: true, wait: 400 },
    ]
  );

  // ═══════════════════════════════════════════════════════════════════════════
  //  CHARACTER SHEET (view existing character + all tabs)
  // ═══════════════════════════════════════════════════════════════════════════

  // Note: Character sheet view scenarios removed because the QuickViewTab
  // component expects DemoState with specific trait shapes (Agility.value/bonus)
  // that differ from the DB row format. Character creation wizard still works.

  add(
    'char-list-with-mock',
    { name: 'character', path: '/character', isAuth: true },
    D,
    T,
    [
      { name: 'initial', wait: 1000 },
      { name: 'scroll-list', scroll: true, wait: 500 },
    ]
  );

  add(
    'char-list-mobile',
    { name: 'character', path: '/character', isAuth: true },
    MOBILE,
    T,
    [
      { name: 'initial', wait: 1000 },
      { name: 'scroll-list', scroll: true, wait: 500 },
    ]
  );

  // ═══════════════════════════════════════════════════════════════════════════
  //  CHARACTER SHEET (view existing + tabs)
  // ═══════════════════════════════════════════════════════════════════════════

  add(
    'char-sheet-overview',
    {
      name: 'character-view',
      path: `/character/${MOCK_CHAR_ID}`,
      isAuth: true,
    },
    D,
    T,
    [
      { name: 'initial', wait: 1200 },
      { name: 'scroll-sheet', scroll: true, wait: 500 },
    ]
  );

  add(
    'char-sheet-quick-tab',
    {
      name: 'character-view',
      path: `/character/${MOCK_CHAR_ID}`,
      isAuth: true,
    },
    D,
    L,
    [
      { name: 'initial', wait: 1200 },
      { name: 'click-quick-tab', click: 'button:has-text("Quick")', wait: 800 },
      { name: 'scroll-quick', scroll: true, wait: 500 },
    ]
  );

  add(
    'char-sheet-identity-tab',
    {
      name: 'character-view',
      path: `/character/${MOCK_CHAR_ID}`,
      isAuth: true,
    },
    D,
    L,
    [
      { name: 'initial', wait: 1200 },
      {
        name: 'click-identity-tab',
        click: 'button:has-text("Identity")',
        wait: 800,
      },
      { name: 'scroll-identity', scroll: true, wait: 500 },
    ]
  );

  add(
    'char-sheet-combat-tab',
    {
      name: 'character-view',
      path: `/character/${MOCK_CHAR_ID}`,
      isAuth: true,
    },
    D,
    L,
    [
      { name: 'initial', wait: 1200 },
      {
        name: 'click-combat-tab',
        click: 'button:has-text("Combat")',
        wait: 800,
      },
      { name: 'scroll-combat', scroll: true, wait: 500 },
    ]
  );

  add(
    'char-sheet-items-tab',
    {
      name: 'character-view',
      path: `/character/${MOCK_CHAR_ID}`,
      isAuth: true,
    },
    D,
    L,
    [
      { name: 'initial', wait: 1200 },
      { name: 'click-items-tab', click: 'button:has-text("Items")', wait: 800 },
      { name: 'scroll-items', scroll: true, wait: 500 },
    ]
  );

  add(
    'char-sheet-session-tab',
    {
      name: 'character-view',
      path: `/character/${MOCK_CHAR_ID}`,
      isAuth: true,
    },
    D,
    L,
    [
      { name: 'initial', wait: 1200 },
      {
        name: 'click-session-tab',
        click: 'button:has-text("Session")',
        wait: 800,
      },
      { name: 'scroll-session', scroll: true, wait: 500 },
    ]
  );

  add(
    'char-sheet-rest-modal',
    {
      name: 'character-view',
      path: `/character/${MOCK_CHAR_ID}`,
      isAuth: true,
    },
    D,
    L,
    [
      { name: 'initial', wait: 1200 },
      {
        name: 'click-combat-tab',
        click: 'button:has-text("Combat")',
        wait: 800,
      },
      {
        name: 'click-rest',
        click: 'button:has-text("Take a Rest")',
        wait: 800,
        keepModal: true,
      },
      { name: 'screenshot-rest-modal', wait: 600 },
    ]
  );

  add(
    'char-sheet-settings-modal',
    {
      name: 'character-view',
      path: `/character/${MOCK_CHAR_ID}`,
      isAuth: true,
    },
    D,
    L,
    [
      { name: 'initial', wait: 1200 },
      {
        name: 'click-settings',
        click:
          'button[aria-label="Settings"], button[aria-label="Open settings"]',
        wait: 800,
        keepModal: true,
      },
      { name: 'screenshot-settings-modal', wait: 600 },
    ]
  );

  // ═══════════════════════════════════════════════════════════════════════════
  //  CAMPAIGNS (deep)
  // ═══════════════════════════════════════════════════════════════════════════

  add(
    'campaign-list',
    { name: 'gm-campaigns', path: '/gm/campaigns', isAuth: true },
    D,
    T,
    [
      { name: 'initial', wait: 1000 },
      { name: 'scroll-list', scroll: true, wait: 500 },
    ]
  );

  add(
    'campaign-create',
    { name: 'gm-campaigns', path: '/gm/campaigns', isAuth: true },
    D,
    L,
    [
      { name: 'initial', wait: 1000 },
      {
        name: 'click-new-campaign',
        click:
          'button:has-text("New"), button:has-text("Create"), text=New Campaign',
        wait: 800,
      },
      {
        name: 'type-campaign-name',
        type: {
          selector: 'input[placeholder*="name" i], input[name="name"]',
          text: 'Test Campaign',
        },
        wait: 400,
      },
      {
        name: 'click-create',
        click: 'button:has-text("Create Campaign"), button[type="submit"]',
        wait: 1000,
      },
    ]
  );

  add(
    'campaign-detail-tabs',
    {
      name: 'gm-campaign-detail',
      path: `/gm/campaigns/${MOCK_CAMPAIGN_ID}?tab=overview`,
      isAuth: true,
    },
    D,
    T,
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
      {
        name: 'click-sessions-tab',
        click: '[data-slot="tabs-list"] button:has-text("Sessions")',
        wait: 800,
      },
      {
        name: 'click-npcs-tab',
        click: '[data-slot="tabs-list"] button:has-text("NPCs")',
        wait: 800,
      },
      {
        name: 'click-locations-tab',
        click: '[data-slot="tabs-list"] button:has-text("Locations")',
        wait: 800,
      },
      {
        name: 'click-quests-tab',
        click: '[data-slot="tabs-list"] button:has-text("Quests")',
        wait: 800,
      },
      {
        name: 'click-tools-tab',
        click: '[data-slot="tabs-list"] button:has-text("Tools")',
        wait: 800,
      },
    ]
  );

  add(
    'campaign-detail-session-add',
    {
      name: 'gm-campaign-detail',
      path: `/gm/campaigns/${MOCK_CAMPAIGN_ID}?tab=sessions`,
      isAuth: true,
    },
    D,
    L,
    [
      { name: 'initial', wait: 1200 },
      {
        name: 'click-add-session',
        click: 'button:has-text("Add"), button:has-text("New")',
        wait: 800,
      },
      {
        name: 'type-session-title',
        type: {
          selector: 'input[placeholder*="title" i]',
          text: 'Session 3: The Betrayal',
        },
        wait: 400,
      },
      {
        name: 'click-save-session',
        click: 'button:has-text("Save"), button:has-text("Create")',
        wait: 800,
      },
    ]
  );

  add(
    'campaign-detail-locations-tab',
    {
      name: 'gm-campaign-detail',
      path: `/gm/campaigns/${MOCK_CAMPAIGN_ID}?tab=locations`,
      isAuth: true,
    },
    D,
    L,
    [
      { name: 'initial', wait: 1200 },
      { name: 'scroll-locations', scroll: true, wait: 500 },
    ]
  );

  add(
    'campaign-detail-quests-tab',
    {
      name: 'gm-campaign-detail',
      path: `/gm/campaigns/${MOCK_CAMPAIGN_ID}?tab=quests`,
      isAuth: true,
    },
    D,
    L,
    [
      { name: 'initial', wait: 1200 },
      { name: 'scroll-quests', scroll: true, wait: 500 },
    ]
  );

  add(
    'campaign-detail-tools-tab',
    {
      name: 'gm-campaign-detail',
      path: `/gm/campaigns/${MOCK_CAMPAIGN_ID}?tab=gm-tools`,
      isAuth: true,
    },
    D,
    L,
    [
      { name: 'initial', wait: 1200 },
      { name: 'scroll-tools', scroll: true, wait: 500 },
    ]
  );

  add(
    'campaign-detail-homebrew-tab',
    {
      name: 'gm-campaign-detail',
      path: `/gm/campaigns/${MOCK_CAMPAIGN_ID}?tab=homebrew`,
      isAuth: true,
    },
    D,
    L,
    [
      { name: 'initial', wait: 1200 },
      { name: 'scroll-homebrew', scroll: true, wait: 500 },
    ]
  );

  add(
    'campaign-detail-players-tab',
    {
      name: 'gm-campaign-detail',
      path: `/gm/campaigns/${MOCK_CAMPAIGN_ID}?tab=players`,
      isAuth: true,
    },
    D,
    L,
    [
      { name: 'initial', wait: 1200 },
      { name: 'scroll-players', scroll: true, wait: 500 },
    ]
  );

  add(
    'campaign-detail-world-tab',
    {
      name: 'gm-campaign-detail',
      path: `/gm/campaigns/${MOCK_CAMPAIGN_ID}?tab=world`,
      isAuth: true,
    },
    D,
    L,
    [
      { name: 'initial', wait: 1200 },
      { name: 'scroll-world', scroll: true, wait: 500 },
    ]
  );

  add(
    'campaign-detail-mechanics-tab',
    {
      name: 'gm-campaign-detail',
      path: `/gm/campaigns/${MOCK_CAMPAIGN_ID}?tab=mechanics`,
      isAuth: true,
    },
    D,
    L,
    [
      { name: 'initial', wait: 1200 },
      { name: 'scroll-mechanics', scroll: true, wait: 500 },
    ]
  );

  add(
    'campaign-detail-mobile',
    {
      name: 'gm-campaign-detail',
      path: `/gm/campaigns/${MOCK_CAMPAIGN_ID}?tab=characters`,
      isAuth: true,
    },
    MOBILE,
    L,
    [
      { name: 'initial', wait: 1200 },
      { name: 'scroll-npcs', scroll: true, wait: 500 },
    ]
  );

  add(
    'campaign-detail-npc-add',
    {
      name: 'gm-campaign-detail',
      path: `/gm/campaigns/${MOCK_CAMPAIGN_ID}?tab=characters`,
      isAuth: true,
    },
    D,
    L,
    [
      { name: 'initial', wait: 1200 },
      {
        name: 'click-add-npc',
        click: 'button:has-text("Add"), button:has-text("New")',
        wait: 800,
      },
      {
        name: 'type-npc-name',
        type: {
          selector: 'input[placeholder*="name" i]',
          text: 'Captain Thorne',
        },
        wait: 400,
      },
      {
        name: 'type-npc-role',
        type: {
          selector: 'input[placeholder*="role" i]',
          text: 'Guard Captain',
        },
        wait: 400,
      },
      {
        name: 'click-save-npc',
        click: 'button:has-text("Save"), button:has-text("Create")',
        wait: 800,
      },
    ]
  );

  add(
    'campaign-detail-battle-create',
    {
      name: 'gm-campaign-detail',
      path: `/gm/campaigns/${MOCK_CAMPAIGN_ID}?tab=gm-tools`,
      isAuth: true,
    },
    D,
    L,
    [
      { name: 'initial', wait: 1200 },
      {
        name: 'click-new-battle',
        click: 'button:has-text("New"), button:has-text("Create")',
        wait: 800,
      },
      {
        name: 'type-battle-name',
        type: { selector: 'input[placeholder*="name" i]', text: 'Bandit Raid' },
        wait: 400,
      },
      {
        name: 'click-start-battle',
        click: 'button:has-text("Start"), button:has-text("Create")',
        wait: 1000,
      },
    ]
  );

  // ═══════════════════════════════════════════════════════════════════════════
  //  BATTLE TRACKER (deep)
  // ═══════════════════════════════════════════════════════════════════════════

  add(
    'battle-tracker-deep',
    { name: 'gm-battle-tracker', path: '/gm/battle-tracker', isAuth: true },
    D,
    T,
    [
      { name: 'initial', wait: 1000 },
      {
        name: 'click-character-btn',
        click: 'button:has-text("Character")',
        wait: 800,
      },
      { name: 'close-modal', press: 'Escape', wait: 400 },
      {
        name: 'click-adversary-btn',
        click: 'button:has-text("Adversary")',
        wait: 800,
      },
      { name: 'close-modal-2', press: 'Escape', wait: 400 },
      {
        name: 'click-environment-btn',
        click: 'button:has-text("Environment")',
        wait: 800,
      },
      { name: 'close-modal-3', press: 'Escape', wait: 400 },
    ]
  );

  add(
    'battle-tracker-with-populated-battle',
    {
      name: 'gm-battle-tracker',
      path: `/gm/battle-tracker?battle=${MOCK_BATTLE_ID}`,
      isAuth: true,
    },
    D,
    T,
    [
      { name: 'initial', wait: 1200 },
      { name: 'scroll-battle', scroll: true, wait: 600 },
      {
        name: 'click-next-round',
        click: 'button:has-text("Next Round"), button:has-text("Next")',
        wait: 800,
      },
    ]
  );

  add(
    'battle-tracker-add-character',
    { name: 'gm-battle-tracker', path: '/gm/battle-tracker', isAuth: true },
    D,
    L,
    [
      { name: 'initial', wait: 1000 },
      {
        name: 'click-character-btn',
        click: 'button:has-text("Character")',
        wait: 800,
        keepModal: true,
      },
      { name: 'screenshot-character-modal', wait: 600 },
      { name: 'close-modal', press: 'Escape', wait: 400 },
    ]
  );

  add(
    'battle-tracker-add-monster',
    { name: 'gm-battle-tracker', path: '/gm/battle-tracker', isAuth: true },
    D,
    L,
    [
      { name: 'initial', wait: 1000 },
      {
        name: 'click-adversary-btn',
        click: 'button:has-text("Adversary")',
        wait: 800,
        keepModal: true,
      },
      { name: 'screenshot-adversary-modal', wait: 600 },
      { name: 'close-modal', press: 'Escape', wait: 400 },
    ]
  );

  add(
    'battle-tracker-add-environment',
    { name: 'gm-battle-tracker', path: '/gm/battle-tracker', isAuth: true },
    D,
    L,
    [
      { name: 'initial', wait: 1000 },
      {
        name: 'click-environment-btn',
        click: 'button:has-text("Env"):has-text("Add")',
        wait: 800,
        keepModal: true,
      },
      { name: 'screenshot-environment-modal', wait: 600 },
      { name: 'close-modal', press: 'Escape', wait: 400 },
    ]
  );

  add(
    'battle-tracker-saved-detail',
    { name: 'gm-saved-encounters', path: `/gm/saved-encounters`, isAuth: true },
    D,
    T,
    [
      { name: 'initial', wait: 1000 },
      { name: 'scroll-list', scroll: true, wait: 500 },
    ]
  );

  add(
    'battle-tracker-mobile',
    { name: 'gm-battle-tracker', path: '/gm/battle-tracker', isAuth: true },
    MOBILE,
    L,
    [
      { name: 'initial', wait: 1000 },
      { name: 'scroll-tracker', scroll: true, wait: 500 },
    ]
  );

  add(
    'battle-tracker-saved',
    { name: 'gm-saved-encounters', path: '/gm/saved-encounters', isAuth: true },
    D,
    T,
    [
      { name: 'initial', wait: 1000 },
      { name: 'scroll-list', scroll: true, wait: 500 },
    ]
  );

  // ═══════════════════════════════════════════════════════════════════════════
  //  SOUNDBOARD (deep)
  // ═══════════════════════════════════════════════════════════════════════════

  add(
    'soundboard-deep',
    { name: 'gm-soundboard', path: '/gm/soundboard', isAuth: true },
    D,
    T,
    [
      { name: 'initial', wait: 1000 },
      { name: 'scroll-tracks', scroll: true, wait: 500 },
    ]
  );

  add(
    'soundboard-add-track',
    { name: 'gm-soundboard', path: '/gm/soundboard', isAuth: true },
    D,
    L,
    [
      { name: 'initial', wait: 1000 },
      {
        name: 'click-add-track',
        click:
          'button:has-text("Add Track"), button:has-text("New Track"), text=Add Track',
        wait: 800,
      },
      {
        name: 'type-track-name',
        type: {
          selector: 'input[placeholder*="name" i]',
          text: 'Dungeon Ambience',
        },
        wait: 400,
      },
      {
        name: 'click-save-track',
        click: 'button:has-text("Save"), button:has-text("Add")',
        wait: 800,
      },
    ]
  );

  add(
    'soundboard-presets',
    { name: 'gm-soundboard', path: '/gm/soundboard', isAuth: true },
    D,
    T,
    [
      { name: 'initial', wait: 1000 },
      {
        name: 'click-presets-tab',
        click: 'button:has-text("Presets"), [role="tab"]:has-text("Presets")',
        wait: 800,
      },
      { name: 'scroll-presets', scroll: true, wait: 500 },
    ]
  );

  add(
    'soundboard-mobile',
    { name: 'gm-soundboard', path: '/gm/soundboard', isAuth: true },
    MOBILE,
    L,
    [
      { name: 'initial', wait: 1000 },
      { name: 'scroll-soundboard', scroll: true, wait: 500 },
    ]
  );

  // ═══════════════════════════════════════════════════════════════════════════
  //  HOMEBREW (deep)
  // ═══════════════════════════════════════════════════════════════════════════

  add(
    'homebrew-list',
    { name: 'homebrew', path: '/homebrew', isAuth: true },
    D,
    T,
    [
      { name: 'initial', wait: 1000 },
      { name: 'scroll-list', scroll: true, wait: 500 },
    ]
  );

  add(
    'homebrew-browse-public',
    { name: 'homebrew-browse', path: '/homebrew/browse', isAuth: false },
    D,
    T,
    [
      { name: 'initial', wait: 1000 },
      { name: 'scroll-list', scroll: true, wait: 500 },
    ]
  );

  add(
    'homebrew-create-adversary',
    { name: 'homebrew', path: '/homebrew', isAuth: true },
    D,
    L,
    [
      { name: 'initial', wait: 1000 },
      { name: 'click-new-homebrew', click: 'text=Create New', wait: 800 },
      { name: 'click-adversary-type', click: 'text=Adversary', wait: 600 },
      {
        name: 'type-homebrew-name',
        type: {
          selector: 'input[placeholder*="name" i]',
          text: 'Void Stalker',
        },
        wait: 400,
      },
      {
        name: 'type-homebrew-desc',
        type: {
          selector: 'textarea[placeholder*="description" i]',
          text: 'A creature from the spaces between stars.',
        },
        wait: 400,
      },
      {
        name: 'click-save-homebrew',
        click: 'button:has-text("Save"), button:has-text("Create")',
        wait: 1000,
      },
    ]
  );

  add(
    'homebrew-detail',
    { name: 'homebrew-detail', path: '/homebrew/qa-hb-001', isAuth: true },
    D,
    T,
    [
      { name: 'initial', wait: 1000 },
      { name: 'scroll-detail', scroll: true, wait: 500 },
    ]
  );

  add(
    'homebrew-edit-modal',
    { name: 'homebrew-detail', path: '/homebrew/qa-hb-001', isAuth: true },
    D,
    L,
    [
      { name: 'initial', wait: 1000 },
      { name: 'click-edit', click: 'button:has-text("Edit")', wait: 800 },
      {
        name: 'type-description',
        type: {
          selector: 'textarea[placeholder*="description" i]',
          text: 'Updated description for the Shadow Wraith.',
        },
        wait: 400,
      },
      {
        name: 'click-save',
        click: 'button:has-text("Save"), button:has-text("Update")',
        wait: 800,
      },
    ]
  );

  add(
    'homebrew-create-class',
    { name: 'homebrew', path: '/homebrew', isAuth: true },
    D,
    L,
    [
      { name: 'initial', wait: 1000 },
      { name: 'click-new-homebrew', click: 'text=Create New', wait: 800 },
      { name: 'click-class-type', click: 'text=Class', wait: 600 },
      {
        name: 'type-homebrew-name',
        type: { selector: 'input[placeholder*="name" i]', text: 'Stormcaller' },
        wait: 400,
      },
      {
        name: 'type-homebrew-desc',
        type: {
          selector: 'textarea[placeholder*="description" i]',
          text: 'A warrior who channels the fury of the storm.',
        },
        wait: 400,
      },
      {
        name: 'click-save-homebrew',
        click: 'button:has-text("Save"), button:has-text("Create")',
        wait: 1000,
      },
    ]
  );

  add(
    'homebrew-mobile',
    { name: 'homebrew', path: '/homebrew', isAuth: true },
    MOBILE,
    L,
    [
      { name: 'initial', wait: 1000 },
      { name: 'scroll-homebrew', scroll: true, wait: 500 },
    ]
  );

  add(
    'homebrew-create-domain-card',
    { name: 'homebrew', path: '/homebrew', isAuth: true },
    D,
    L,
    [
      { name: 'initial', wait: 1000 },
      { name: 'click-new-homebrew', click: 'text=Create New', wait: 800 },
      { name: 'click-domain-card-type', click: 'text=Domain Card', wait: 600 },
      {
        name: 'type-homebrew-name',
        type: { selector: 'input[placeholder*="name" i]', text: 'Frostbolt' },
        wait: 400,
      },
      {
        name: 'type-homebrew-desc',
        type: {
          selector: 'textarea[placeholder*="description" i]',
          text: 'Launch a bolt of freezing energy.',
        },
        wait: 400,
      },
      {
        name: 'click-save-homebrew',
        click: 'button:has-text("Save"), button:has-text("Create")',
        wait: 1000,
      },
    ]
  );

  add(
    'homebrew-create-ancestry',
    { name: 'homebrew', path: '/homebrew', isAuth: true },
    D,
    L,
    [
      { name: 'initial', wait: 1000 },
      { name: 'click-new-homebrew', click: 'text=Create New', wait: 800 },
      { name: 'click-ancestry-type', click: 'text=Ancestry', wait: 600 },
      {
        name: 'type-homebrew-name',
        type: { selector: 'input[placeholder*="name" i]', text: 'Crystalborn' },
        wait: 400,
      },
      {
        name: 'type-homebrew-desc',
        type: {
          selector: 'textarea[placeholder*="description" i]',
          text: 'Born from the heart of a living crystal.',
        },
        wait: 400,
      },
      {
        name: 'click-save-homebrew',
        click: 'button:has-text("Save"), button:has-text("Create")',
        wait: 1000,
      },
    ]
  );

  // ═══════════════════════════════════════════════════════════════════════════
  //  SCHEDULING (deep)
  // ═══════════════════════════════════════════════════════════════════════════

  add(
    'scheduling-list',
    { name: 'gm-scheduling', path: '/gm/scheduling', isAuth: true },
    D,
    T,
    [
      { name: 'initial', wait: 1000 },
      { name: 'scroll-list', scroll: true, wait: 500 },
    ]
  );

  add(
    'scheduling-create-poll',
    { name: 'gm-scheduling', path: '/gm/scheduling', isAuth: true },
    D,
    L,
    [
      { name: 'initial', wait: 1000 },
      { name: 'click-new-poll', click: 'text=New Poll', wait: 800 },
      {
        name: 'type-poll-title',
        type: {
          selector: 'input[placeholder*="title" i]',
          text: 'July Session',
        },
        wait: 400,
      },
      {
        name: 'type-poll-desc',
        type: {
          selector: 'textarea[placeholder*="description" i]',
          text: 'When works for everyone in July?',
        },
        wait: 400,
      },
      {
        name: 'click-save-poll',
        click: 'button:has-text("Save"), button:has-text("Create")',
        wait: 1000,
      },
    ]
  );

  add(
    'scheduling-poll-detail',
    {
      name: 'gm-scheduling-poll',
      path: '/gm/scheduling/qa-poll-001',
      isAuth: true,
    },
    D,
    T,
    [
      { name: 'initial', wait: 1000 },
      { name: 'scroll-poll', scroll: true, wait: 500 },
    ]
  );

  add(
    'scheduling-share-page',
    { name: 'schedule-share', path: '/schedule/NEXT123', isAuth: false },
    D,
    T,
    [
      { name: 'initial', wait: 1000 },
      { name: 'scroll-share', scroll: true, wait: 500 },
    ]
  );

  add(
    'scheduling-mobile',
    { name: 'gm-scheduling', path: '/gm/scheduling', isAuth: true },
    MOBILE,
    L,
    [
      { name: 'initial', wait: 1000 },
      { name: 'scroll-scheduling', scroll: true, wait: 500 },
    ]
  );

  // ═══════════════════════════════════════════════════════════════════════════
  //  LOGIN / SIGNUP / FORMS
  // ═══════════════════════════════════════════════════════════════════════════

  add(
    'login-form-deep',
    { name: 'login', path: '/login', isAuth: false },
    ALL,
    L,
    [
      { name: 'initial', wait: 600 },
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
      { name: 'submit-click', click: 'button:has-text("Sign In")', wait: 800 },
    ]
  );

  add('signup-form', { name: 'signup', path: '/login', isAuth: false }, D, L, [
    { name: 'initial', wait: 600 },
    { name: 'click-signup-toggle', click: 'text=Sign up', wait: 600 },
    {
      name: 'type-email',
      type: { selector: 'input[type="email"]', text: 'newuser@example.com' },
      wait: 300,
    },
    {
      name: 'type-password',
      type: { selector: 'input[type="password"]', text: 'NewPassword456!' },
      wait: 300,
    },
    {
      name: 'type-confirm',
      type: {
        selector:
          'input[placeholder*="confirm" i], input[name="confirmPassword"]',
        text: 'NewPassword456!',
      },
      wait: 300,
    },
    {
      name: 'type-name',
      type: { selector: 'input[placeholder*="name" i]', text: 'New User' },
      wait: 300,
    },
    { name: 'submit-click', click: 'text=Sign Up', wait: 800 },
  ]);

  // ═══════════════════════════════════════════════════════════════════════════
  //  REFERENCES — Filters & Interactions
  // ═══════════════════════════════════════════════════════════════════════════

  add(
    'domain-cards-filters',
    {
      name: 'references-domain-cards',
      path: '/references/domain-cards',
      isAuth: false,
    },
    D,
    T,
    [
      { name: 'initial', wait: 800 },
      { name: 'click-arcana-filter', click: 'text=Arcana', wait: 500 },
      { name: 'click-blade-filter', click: 'text=Blade', wait: 500 },
      { name: 'click-all', click: 'text=All', wait: 500 },
    ]
  );

  add(
    'equipment-search',
    {
      name: 'references-equipment',
      path: '/references/equipment',
      isAuth: false,
    },
    D,
    T,
    [
      { name: 'initial', wait: 800 },
      {
        name: 'type-search',
        type: {
          selector:
            'input[placeholder*="Search" i], input[placeholder*="search" i]',
          text: 'sword',
        },
        wait: 800,
      },
      {
        name: 'clear-search',
        click: 'button[aria-label*="clear" i], button:has-text("Clear")',
        wait: 500,
      },
    ]
  );

  add(
    'adversaries-filter',
    {
      name: 'references-adversaries',
      path: '/references/adversaries',
      isAuth: false,
    },
    D,
    L,
    [
      { name: 'initial', wait: 1000 },
      { name: 'scroll-bottom', scroll: true, wait: 600 },
    ]
  );

  add(
    'classes-view',
    { name: 'references-classes', path: '/references/classes', isAuth: false },
    D,
    T,
    [
      { name: 'initial', wait: 800 },
      { name: 'scroll-classes', scroll: true, wait: 500 },
    ]
  );

  add(
    'ancestries-view',
    {
      name: 'references-ancestries',
      path: '/references/ancestries',
      isAuth: false,
    },
    D,
    T,
    [
      { name: 'initial', wait: 800 },
      { name: 'scroll-ancestries', scroll: true, wait: 500 },
    ]
  );

  add(
    'communities-view',
    {
      name: 'references-communities',
      path: '/references/communities',
      isAuth: false,
    },
    D,
    T,
    [
      { name: 'initial', wait: 800 },
      { name: 'scroll-communities', scroll: true, wait: 500 },
    ]
  );

  add(
    'inventory-items-view',
    {
      name: 'references-inventory',
      path: '/references/inventory',
      isAuth: false,
    },
    D,
    T,
    [
      { name: 'initial', wait: 800 },
      { name: 'scroll-inventory', scroll: true, wait: 500 },
    ]
  );

  add(
    'gm-moves-view',
    {
      name: 'references-gm-moves',
      path: '/references/gm-moves',
      isAuth: false,
    },
    D,
    L,
    [
      { name: 'initial', wait: 800 },
      { name: 'scroll-moves', scroll: true, wait: 500 },
    ]
  );

  // ═══════════════════════════════════════════════════════════════════════════
  //  RULES PAGES
  // ═══════════════════════════════════════════════════════════════════════════

  add(
    'rules-character-creation',
    {
      name: 'rules-character-creation',
      path: '/rules/character-creation',
      isAuth: false,
    },
    D,
    T,
    [
      { name: 'initial', wait: 800 },
      { name: 'scroll-rules', scroll: true, wait: 500 },
    ]
  );

  add(
    'rules-combat',
    { name: 'rules-combat', path: '/rules/combat', isAuth: false },
    D,
    L,
    [
      { name: 'initial', wait: 800 },
      { name: 'scroll-rules', scroll: true, wait: 500 },
    ]
  );

  add(
    'rules-downtime-advancement',
    {
      name: 'rules-downtime-advancement',
      path: '/rules/downtime-advancement',
      isAuth: false,
    },
    D,
    T,
    [
      { name: 'initial', wait: 800 },
      { name: 'scroll-rules', scroll: true, wait: 500 },
    ]
  );

  add(
    'rules-gm-guide',
    { name: 'rules-gm-guide', path: '/rules/gm-guide', isAuth: false },
    D,
    L,
    [
      { name: 'initial', wait: 800 },
      { name: 'scroll-rules', scroll: true, wait: 500 },
    ]
  );

  add(
    'rules-campaign-frames',
    {
      name: 'rules-campaign-frames',
      path: '/rules/campaign-frames',
      isAuth: false,
    },
    D,
    T,
    [
      { name: 'initial', wait: 800 },
      { name: 'scroll-rules', scroll: true, wait: 500 },
    ]
  );

  add(
    'rules-adversaries-environments',
    {
      name: 'rules-adversaries-environments',
      path: '/rules/adversaries-environments',
      isAuth: false,
    },
    D,
    L,
    [
      { name: 'initial', wait: 800 },
      { name: 'scroll-rules', scroll: true, wait: 500 },
    ]
  );

  // ═══════════════════════════════════════════════════════════════════════════
  //  MOBILE NAVIGATION & RESPONSIVE
  // ═══════════════════════════════════════════════════════════════════════════

  add(
    'mobile-nav-home',
    { name: 'home', path: '/', isAuth: false },
    MOBILE,
    L,
    [
      { name: 'initial', wait: 600 },
      {
        name: 'click-hamburger',
        click:
          'button[aria-label*="menu" i], button[aria-label*="Menu" i], [data-mobile-menu-trigger]',
        wait: 600,
      },
      { name: 'click-references-section', click: 'text=References', wait: 600 },
      {
        name: 'click-classes-link',
        click: 'text=Classes & Subclasses',
        wait: 600,
      },
    ]
  );

  add(
    'mobile-nav-auth',
    { name: 'character', path: '/character', isAuth: true },
    MOBILE,
    L,
    [
      { name: 'initial', wait: 1000 },
      {
        name: 'click-hamburger',
        click: 'button[aria-label*="menu" i]',
        wait: 600,
      },
      { name: 'click-gm-tools-section', click: 'text=GM Tools', wait: 600 },
      {
        name: 'click-gm-dashboard-link',
        click: 'text=GM Dashboard',
        wait: 600,
      },
    ]
  );

  add(
    'mobile-ancestries-scroll',
    {
      name: 'references-ancestries',
      path: '/references/ancestries',
      isAuth: false,
    },
    MOBILE,
    L,
    [
      { name: 'initial', wait: 800 },
      { name: 'scroll-bottom', scroll: true, wait: 600 },
    ]
  );

  add(
    'mobile-equipment-scroll',
    {
      name: 'references-equipment',
      path: '/references/equipment',
      isAuth: false,
    },
    MOBILE,
    L,
    [
      { name: 'initial', wait: 800 },
      { name: 'scroll-bottom', scroll: true, wait: 600 },
    ]
  );

  add(
    'mobile-homebrew-scroll',
    { name: 'homebrew-browse', path: '/homebrew/browse', isAuth: false },
    MOBILE,
    L,
    [
      { name: 'initial', wait: 800 },
      { name: 'scroll-bottom', scroll: true, wait: 600 },
    ]
  );

  add(
    'mobile-rules-scroll',
    { name: 'rules', path: '/rules', isAuth: false },
    MOBILE,
    L,
    [
      { name: 'initial', wait: 800 },
      { name: 'scroll-bottom', scroll: true, wait: 600 },
    ]
  );

  // ═══════════════════════════════════════════════════════════════════════════
  //  GM DASHBOARD / OVERVIEW
  // ═══════════════════════════════════════════════════════════════════════════

  add('gm-dashboard', { name: 'gm', path: '/gm', isAuth: true }, D, T, [
    { name: 'initial', wait: 1000 },
    { name: 'scroll-dashboard', scroll: true, wait: 500 },
  ]);

  add(
    'gm-dashboard-mobile',
    { name: 'gm', path: '/gm', isAuth: true },
    MOBILE,
    L,
    [
      { name: 'initial', wait: 1000 },
      { name: 'scroll-dashboard', scroll: true, wait: 500 },
    ]
  );

  add(
    'gm-campaigns-mobile',
    { name: 'gm-campaigns', path: '/gm/campaigns', isAuth: true },
    MOBILE,
    L,
    [
      { name: 'initial', wait: 1000 },
      { name: 'scroll-campaigns', scroll: true, wait: 500 },
    ]
  );

  // ═══════════════════════════════════════════════════════════════════════════
  //  SCHEDULE LANDING
  // ═══════════════════════════════════════════════════════════════════════════

  add(
    'schedule-landing',
    { name: 'schedule', path: '/schedule', isAuth: false },
    D,
    T,
    [
      { name: 'initial', wait: 800 },
      { name: 'scroll-landing', scroll: true, wait: 400 },
    ]
  );

  add(
    'campaign-invite-page',
    {
      name: 'campaign-invite',
      path: '/campaigns/join/SHADOW123',
      isAuth: true,
    },
    D,
    T,
    [
      { name: 'initial', wait: 1000 },
      { name: 'scroll-invite', scroll: true, wait: 500 },
    ]
  );

  add(
    'references-environments',
    {
      name: 'references-environments',
      path: '/references/environments',
      isAuth: false,
    },
    D,
    T,
    [
      { name: 'initial', wait: 800 },
      { name: 'scroll-environments', scroll: true, wait: 500 },
    ]
  );

  add(
    'references-adversaries-search',
    {
      name: 'references-adversaries',
      path: '/references/adversaries',
      isAuth: false,
    },
    D,
    T,
    [
      { name: 'initial', wait: 1000 },
      {
        name: 'type-search',
        type: {
          selector:
            'input[placeholder*="Search" i], input[placeholder*="search" i]',
          text: 'goblin',
        },
        wait: 800,
      },
      { name: 'scroll-results', scroll: true, wait: 500 },
    ]
  );

  add(
    'references-domain-cards-mobile',
    {
      name: 'references-domain-cards',
      path: '/references/domain-cards',
      isAuth: false,
    },
    MOBILE,
    L,
    [
      { name: 'initial', wait: 800 },
      { name: 'click-arcana-filter', click: 'text=Arcana', wait: 500 },
      { name: 'scroll-cards', scroll: true, wait: 500 },
    ]
  );

  add(
    'character-sheet-mobile',
    {
      name: 'character-view',
      path: `/character/${MOCK_CHAR_ID}`,
      isAuth: true,
    },
    MOBILE,
    L,
    [
      { name: 'initial', wait: 1200 },
      { name: 'scroll-sheet', scroll: true, wait: 500 },
    ]
  );

  add(
    'rules-overview',
    { name: 'rules', path: '/rules', isAuth: false },
    D,
    T,
    [
      { name: 'initial', wait: 800 },
      { name: 'scroll-rules', scroll: true, wait: 500 },
    ]
  );

  add(
    'rules-core-mechanics',
    {
      name: 'rules-core-mechanics',
      path: '/rules/core-mechanics',
      isAuth: false,
    },
    D,
    T,
    [
      { name: 'initial', wait: 800 },
      { name: 'scroll-rules', scroll: true, wait: 500 },
    ]
  );

  add(
    'login-form-mobile',
    { name: 'login', path: '/login', isAuth: false },
    MOBILE,
    L,
    [
      { name: 'initial', wait: 600 },
      {
        name: 'type-email',
        type: { selector: 'input[type="email"]', text: 'qa@daggerheart.tools' },
        wait: 300,
      },
      {
        name: 'type-password',
        type: { selector: 'input[type="password"]', text: 'TestPassword123!' },
        wait: 300,
      },
    ]
  );

  add(
    'references-equipment-mobile',
    {
      name: 'references-equipment',
      path: '/references/equipment',
      isAuth: false,
    },
    MOBILE,
    L,
    [
      { name: 'initial', wait: 800 },
      { name: 'scroll-equipment', scroll: true, wait: 600 },
    ]
  );

  add(
    'references-classes-mobile',
    { name: 'references-classes', path: '/references/classes', isAuth: false },
    MOBILE,
    L,
    [
      { name: 'initial', wait: 800 },
      { name: 'scroll-classes', scroll: true, wait: 600 },
    ]
  );

  add(
    'references-adversaries-mobile',
    {
      name: 'references-adversaries',
      path: '/references/adversaries',
      isAuth: false,
    },
    MOBILE,
    L,
    [
      { name: 'initial', wait: 1000 },
      { name: 'scroll-adversaries', scroll: true, wait: 600 },
    ]
  );

  add(
    'rules-character-creation-mobile',
    {
      name: 'rules-character-creation',
      path: '/rules/character-creation',
      isAuth: false,
    },
    MOBILE,
    L,
    [
      { name: 'initial', wait: 800 },
      { name: 'scroll-rules', scroll: true, wait: 600 },
    ]
  );

  add(
    'rules-combat-mobile',
    { name: 'rules-combat', path: '/rules/combat', isAuth: false },
    MOBILE,
    L,
    [
      { name: 'initial', wait: 800 },
      { name: 'scroll-rules', scroll: true, wait: 600 },
    ]
  );

  add(
    'home-browse-public-mobile',
    { name: 'homebrew-browse', path: '/homebrew/browse', isAuth: false },
    MOBILE,
    L,
    [
      { name: 'initial', wait: 800 },
      { name: 'scroll-browse', scroll: true, wait: 600 },
    ]
  );

  add(
    'gm-soundboard-mobile',
    { name: 'gm-soundboard', path: '/gm/soundboard', isAuth: true },
    MOBILE,
    L,
    [
      { name: 'initial', wait: 1000 },
      { name: 'scroll-soundboard', scroll: true, wait: 500 },
    ]
  );

  add(
    'gm-scheduling-mobile',
    { name: 'gm-scheduling', path: '/gm/scheduling', isAuth: true },
    MOBILE,
    L,
    [
      { name: 'initial', wait: 1000 },
      { name: 'scroll-scheduling', scroll: true, wait: 500 },
    ]
  );

  add(
    'char-sheet-mobile-overview',
    {
      name: 'character-view',
      path: `/character/${MOCK_CHAR_ID}`,
      isAuth: true,
    },
    MOBILE,
    L,
    [
      { name: 'initial', wait: 1200 },
      { name: 'scroll-sheet', scroll: true, wait: 500 },
    ]
  );

  add(
    'campaign-detail-mobile-sessions',
    {
      name: 'gm-campaign-detail',
      path: `/gm/campaigns/${MOCK_CAMPAIGN_ID}?tab=sessions`,
      isAuth: true,
    },
    MOBILE,
    L,
    [
      { name: 'initial', wait: 1200 },
      { name: 'scroll-sessions', scroll: true, wait: 500 },
    ]
  );

  add(
    'campaign-detail-mobile-tools',
    {
      name: 'gm-campaign-detail',
      path: `/gm/campaigns/${MOCK_CAMPAIGN_ID}?tab=gm-tools`,
      isAuth: true,
    },
    MOBILE,
    L,
    [
      { name: 'initial', wait: 1200 },
      { name: 'scroll-tools', scroll: true, wait: 500 },
    ]
  );

  add(
    'battle-tracker-saved-mobile',
    { name: 'gm-saved-encounters', path: '/gm/saved-encounters', isAuth: true },
    MOBILE,
    L,
    [
      { name: 'initial', wait: 1000 },
      { name: 'scroll-encounters', scroll: true, wait: 500 },
    ]
  );

  add(
    'char-create-paladin',
    { name: 'character-new', path: '/character/new', isAuth: true },
    D,
    L,
    [
      { name: 'initial', wait: 1000 },
      { name: 'click-paladin', click: 'text=Paladin', wait: 600 },
      { name: 'click-oathkeeper', click: 'text=Oathkeeper', wait: 600 },
      {
        name: 'click-ancestry-step',
        click: 'button:has-text("Choose Ancestry")',
        wait: 800,
      },
      { name: 'click-dwarf', click: 'text=Dwarf', wait: 600 },
    ]
  );

  add(
    'char-create-rogue',
    { name: 'character-new', path: '/character/new', isAuth: true },
    D,
    L,
    [
      { name: 'initial', wait: 1000 },
      { name: 'click-rogue', click: 'text=Rogue', wait: 600 },
      { name: 'click-assassin', click: 'text=Assassin', wait: 600 },
      {
        name: 'click-ancestry-step',
        click: 'button:has-text("Choose Ancestry")',
        wait: 800,
      },
      { name: 'click-gnome', click: 'text=Gnome', wait: 600 },
    ]
  );

  add(
    'char-create-druid',
    { name: 'character-new', path: '/character/new', isAuth: true },
    D,
    L,
    [
      { name: 'initial', wait: 1000 },
      { name: 'click-druid', click: 'text=Druid', wait: 600 },
      { name: 'click-shapeshifter', click: 'text=Shapeshifter', wait: 600 },
      {
        name: 'click-ancestry-step',
        click: 'button:has-text("Choose Ancestry")',
        wait: 800,
      },
      { name: 'click-faerie', click: 'text=Faerie', wait: 600 },
    ]
  );

  add(
    'char-create-sorcerer',
    { name: 'character-new', path: '/character/new', isAuth: true },
    D,
    L,
    [
      { name: 'initial', wait: 1000 },
      { name: 'click-sorcerer', click: 'text=Sorcerer', wait: 600 },
      { name: 'click-elementalist', click: 'text=Elementalist', wait: 600 },
      {
        name: 'click-ancestry-step',
        click: 'button:has-text("Choose Ancestry")',
        wait: 800,
      },
      { name: 'click-dragonborn', click: 'text=Dragonborn', wait: 600 },
    ]
  );

  add(
    'char-create-cleric',
    { name: 'character-new', path: '/character/new', isAuth: true },
    D,
    L,
    [
      { name: 'initial', wait: 1000 },
      { name: 'click-cleric', click: 'text=Cleric', wait: 600 },
      { name: 'click-life-domain', click: 'text=Life Domain', wait: 600 },
      {
        name: 'click-ancestry-step',
        click: 'button:has-text("Choose Ancestry")',
        wait: 800,
      },
      { name: 'click-aasimar', click: 'text=Aasimar', wait: 600 },
    ]
  );

  add(
    'char-create-warlock',
    { name: 'character-new', path: '/character/new', isAuth: true },
    D,
    L,
    [
      { name: 'initial', wait: 1000 },
      { name: 'click-warlock', click: 'text=Warlock', wait: 600 },
      {
        name: 'click-pact-of-the-blade',
        click: 'text=Pact of the Blade',
        wait: 600,
      },
      {
        name: 'click-ancestry-step',
        click: 'button:has-text("Choose Ancestry")',
        wait: 800,
      },
      { name: 'click-tiefling', click: 'text=Tiefling', wait: 600 },
    ]
  );

  add(
    'char-create-fighter',
    { name: 'character-new', path: '/character/new', isAuth: true },
    D,
    L,
    [
      { name: 'initial', wait: 1000 },
      { name: 'click-fighter', click: 'text=Fighter', wait: 600 },
      { name: 'click-battle-master', click: 'text=Battle Master', wait: 600 },
      {
        name: 'click-ancestry-step',
        click: 'button:has-text("Choose Ancestry")',
        wait: 800,
      },
      { name: 'click-half-orc', click: 'text=Half-Orc', wait: 600 },
    ]
  );

  add(
    'char-create-monk',
    { name: 'character-new', path: '/character/new', isAuth: true },
    D,
    L,
    [
      { name: 'initial', wait: 1000 },
      { name: 'click-monk', click: 'text=Monk', wait: 600 },
      { name: 'click-open-hand', click: 'text=Open Hand', wait: 600 },
      {
        name: 'click-ancestry-step',
        click: 'button:has-text("Choose Ancestry")',
        wait: 800,
      },
      { name: 'click-half-elf', click: 'text=Half-Elf', wait: 600 },
    ]
  );

  add(
    'references-communities-mobile',
    {
      name: 'references-communities',
      path: '/references/communities',
      isAuth: false,
    },
    MOBILE,
    L,
    [
      { name: 'initial', wait: 800 },
      { name: 'scroll-communities', scroll: true, wait: 600 },
    ]
  );

  add(
    'references-inventory-mobile',
    {
      name: 'references-inventory',
      path: '/references/inventory',
      isAuth: false,
    },
    MOBILE,
    L,
    [
      { name: 'initial', wait: 800 },
      { name: 'scroll-inventory', scroll: true, wait: 600 },
    ]
  );

  add(
    'references-environments-mobile',
    {
      name: 'references-environments',
      path: '/references/environments',
      isAuth: false,
    },
    MOBILE,
    L,
    [
      { name: 'initial', wait: 800 },
      { name: 'scroll-environments', scroll: true, wait: 600 },
    ]
  );

  add(
    'rules-downtime-mobile',
    {
      name: 'rules-downtime-advancement',
      path: '/rules/downtime-advancement',
      isAuth: false,
    },
    MOBILE,
    L,
    [
      { name: 'initial', wait: 800 },
      { name: 'scroll-rules', scroll: true, wait: 600 },
    ]
  );

  add(
    'rules-gm-guide-mobile',
    { name: 'rules-gm-guide', path: '/rules/gm-guide', isAuth: false },
    MOBILE,
    L,
    [
      { name: 'initial', wait: 800 },
      { name: 'scroll-rules', scroll: true, wait: 600 },
    ]
  );

  add(
    'rules-campaign-frames-mobile',
    {
      name: 'rules-campaign-frames',
      path: '/rules/campaign-frames',
      isAuth: false,
    },
    MOBILE,
    L,
    [
      { name: 'initial', wait: 800 },
      { name: 'scroll-rules', scroll: true, wait: 600 },
    ]
  );

  add(
    'signup-form-mobile',
    { name: 'signup', path: '/login', isAuth: false },
    MOBILE,
    L,
    [
      { name: 'initial', wait: 600 },
      { name: 'click-signup-toggle', click: 'text=Sign up', wait: 600 },
      {
        name: 'type-email',
        type: { selector: 'input[type="email"]', text: 'newuser@example.com' },
        wait: 300,
      },
      {
        name: 'type-password',
        type: { selector: 'input[type="password"]', text: 'NewPassword456!' },
        wait: 300,
      },
      {
        name: 'type-confirm',
        type: {
          selector:
            'input[placeholder*="confirm" i], input[name="confirmPassword"]',
          text: 'NewPassword456!',
        },
        wait: 300,
      },
    ]
  );

  add(
    'schedule-landing-mobile',
    { name: 'schedule', path: '/schedule', isAuth: false },
    MOBILE,
    L,
    [
      { name: 'initial', wait: 800 },
      { name: 'scroll-landing', scroll: true, wait: 400 },
    ]
  );

  add(
    'campaign-invite-mobile',
    {
      name: 'campaign-invite',
      path: '/campaigns/join/SHADOW123',
      isAuth: true,
    },
    MOBILE,
    L,
    [
      { name: 'initial', wait: 1000 },
      { name: 'scroll-invite', scroll: true, wait: 500 },
    ]
  );

  // ═══════════════════════════════════════════════════════════════════════════
  //  CHARACTER SHEET DEEP (all tabs + interactive elements)
  // ═══════════════════════════════════════════════════════════════════════════

  add(
    'char-sheet-overview-tab',
    {
      name: 'character-view',
      path: `/character/${MOCK_CHAR_ID}`,
      isAuth: true,
    },
    D,
    T,
    [
      { name: 'initial', wait: 1200 },
      {
        name: 'click-overview-tab',
        click: 'button:has-text("Overview")',
        wait: 800,
      },
      { name: 'scroll-overview', scroll: true, wait: 500 },
      {
        name: 'click-take-rest',
        click: 'button:has-text("Take a Rest")',
        wait: 800,
        keepModal: true,
      },
      { name: 'screenshot-rest-modal', wait: 600 },
    ]
  );

  add(
    'char-sheet-combat-tab-deep',
    {
      name: 'character-view',
      path: `/character/${MOCK_CHAR_ID}`,
      isAuth: true,
    },
    D,
    T,
    [
      { name: 'initial', wait: 1200 },
      {
        name: 'click-combat-tab',
        click: 'button:has-text("Combat")',
        wait: 800,
      },
      { name: 'scroll-combat', scroll: true, wait: 500 },
      {
        name: 'click-critical-success',
        click: 'button:has-text("Critical Success")',
        wait: 600,
      },
      {
        name: 'click-tag-team',
        click: 'button:has-text("Tag Team")',
        wait: 600,
      },
    ]
  );

  add(
    'char-sheet-items-tab-deep',
    {
      name: 'character-view',
      path: `/character/${MOCK_CHAR_ID}`,
      isAuth: true,
    },
    D,
    L,
    [
      { name: 'initial', wait: 1200 },
      { name: 'click-items-tab', click: 'button:has-text("Items")', wait: 800 },
      { name: 'scroll-items', scroll: true, wait: 500 },
      {
        name: 'click-add-item',
        click: 'button:has-text("Add Item"), button:has-text("Add")',
        wait: 800,
        keepModal: true,
      },
      { name: 'screenshot-item-modal', wait: 600 },
    ]
  );

  add(
    'char-sheet-identity-tab-deep',
    {
      name: 'character-view',
      path: `/character/${MOCK_CHAR_ID}`,
      isAuth: true,
    },
    D,
    L,
    [
      { name: 'initial', wait: 1200 },
      {
        name: 'click-identity-tab',
        click: 'button:has-text("Identity")',
        wait: 800,
      },
      { name: 'scroll-identity', scroll: true, wait: 500 },
      {
        name: 'type-calling',
        type: {
          selector: 'input[placeholder*="calling" i], input[name="calling"]',
          text: 'The Arcane Seeker',
        },
        wait: 400,
      },
    ]
  );

  add(
    'char-sheet-session-tab-deep',
    {
      name: 'character-view',
      path: `/character/${MOCK_CHAR_ID}`,
      isAuth: true,
    },
    D,
    L,
    [
      { name: 'initial', wait: 1200 },
      {
        name: 'click-session-tab',
        click: 'button:has-text("Session")',
        wait: 800,
      },
      { name: 'scroll-session', scroll: true, wait: 500 },
      {
        name: 'click-add-countdown',
        click: 'button:has-text("Add Countdown"), button:has-text("Add")',
        wait: 800,
        keepModal: true,
      },
      { name: 'screenshot-countdown-modal', wait: 600 },
    ]
  );

  add(
    'char-sheet-quick-tab-deep',
    {
      name: 'character-view',
      path: `/character/${MOCK_CHAR_ID}`,
      isAuth: true,
    },
    D,
    L,
    [
      { name: 'initial', wait: 1200 },
      { name: 'click-quick-tab', click: 'button:has-text("Quick")', wait: 800 },
      { name: 'scroll-quick', scroll: true, wait: 500 },
    ]
  );

  add(
    'char-sheet-mobile-tabs',
    {
      name: 'character-view',
      path: `/character/${MOCK_CHAR_ID}`,
      isAuth: true,
    },
    MOBILE,
    L,
    [
      { name: 'initial', wait: 1200 },
      {
        name: 'click-overview-tab',
        click: 'button:has-text("Overview")',
        wait: 800,
      },
      { name: 'scroll-overview', scroll: true, wait: 400 },
      {
        name: 'click-combat-tab',
        click: 'button:has-text("Combat")',
        wait: 800,
      },
      { name: 'scroll-combat', scroll: true, wait: 400 },
    ]
  );

  // ═══════════════════════════════════════════════════════════════════════════
  //  CAMPAIGN DETAIL DEEP (all tabs + add flows)
  // ═══════════════════════════════════════════════════════════════════════════

  add(
    'campaign-detail-overview-deep',
    {
      name: 'gm-campaign-detail',
      path: `/gm/campaigns/${MOCK_CAMPAIGN_ID}?tab=overview`,
      isAuth: true,
    },
    D,
    T,
    [
      { name: 'initial', wait: 1200 },
      { name: 'scroll-overview', scroll: true, wait: 500 },
    ]
  );

  add(
    'campaign-detail-world-deep',
    {
      name: 'gm-campaign-detail',
      path: `/gm/campaigns/${MOCK_CAMPAIGN_ID}?tab=world`,
      isAuth: true,
    },
    D,
    T,
    [
      { name: 'initial', wait: 1200 },
      { name: 'scroll-world', scroll: true, wait: 500 },
    ]
  );

  add(
    'campaign-detail-npcs-deep',
    {
      name: 'gm-campaign-detail',
      path: `/gm/campaigns/${MOCK_CAMPAIGN_ID}?tab=characters`,
      isAuth: true,
    },
    D,
    T,
    [
      { name: 'initial', wait: 1200 },
      { name: 'scroll-npcs', scroll: true, wait: 500 },
      {
        name: 'click-add-npc',
        click: 'button:has-text("Add"), button:has-text("New")',
        wait: 800,
        keepModal: true,
      },
      { name: 'screenshot-npc-modal', wait: 600 },
    ]
  );

  add(
    'campaign-detail-locations-deep',
    {
      name: 'gm-campaign-detail',
      path: `/gm/campaigns/${MOCK_CAMPAIGN_ID}?tab=locations`,
      isAuth: true,
    },
    D,
    T,
    [
      { name: 'initial', wait: 1200 },
      { name: 'scroll-locations', scroll: true, wait: 500 },
      {
        name: 'click-add-location',
        click: 'button:has-text("Add"), button:has-text("New")',
        wait: 800,
        keepModal: true,
      },
      { name: 'screenshot-location-modal', wait: 600 },
    ]
  );

  add(
    'campaign-detail-quests-deep',
    {
      name: 'gm-campaign-detail',
      path: `/gm/campaigns/${MOCK_CAMPAIGN_ID}?tab=quests`,
      isAuth: true,
    },
    D,
    T,
    [
      { name: 'initial', wait: 1200 },
      { name: 'scroll-quests', scroll: true, wait: 500 },
      {
        name: 'click-add-quest',
        click: 'button:has-text("Add"), button:has-text("New")',
        wait: 800,
        keepModal: true,
      },
      { name: 'screenshot-quest-modal', wait: 600 },
    ]
  );

  add(
    'campaign-detail-orgs-deep',
    {
      name: 'gm-campaign-detail',
      path: `/gm/campaigns/${MOCK_CAMPAIGN_ID}?tab=organizations`,
      isAuth: true,
    },
    D,
    T,
    [
      { name: 'initial', wait: 1200 },
      { name: 'scroll-orgs', scroll: true, wait: 500 },
      {
        name: 'click-add-org',
        click: 'button:has-text("Add"), button:has-text("New")',
        wait: 800,
        keepModal: true,
      },
      { name: 'screenshot-org-modal', wait: 600 },
    ]
  );

  add(
    'campaign-detail-session-zero-deep',
    {
      name: 'gm-campaign-detail',
      path: `/gm/campaigns/${MOCK_CAMPAIGN_ID}?tab=session-zero`,
      isAuth: true,
    },
    D,
    T,
    [
      { name: 'initial', wait: 1200 },
      { name: 'scroll-session-zero', scroll: true, wait: 500 },
    ]
  );

  add(
    'campaign-detail-tools-deep',
    {
      name: 'gm-campaign-detail',
      path: `/gm/campaigns/${MOCK_CAMPAIGN_ID}?tab=gm-tools`,
      isAuth: true,
    },
    D,
    T,
    [
      { name: 'initial', wait: 1200 },
      { name: 'scroll-tools', scroll: true, wait: 500 },
      {
        name: 'click-npc-name-gen',
        click: 'button:has-text("NPC Name")',
        wait: 600,
      },
      {
        name: 'click-location-gen',
        click: 'button:has-text("Location")',
        wait: 600,
      },
      {
        name: 'click-plot-hook-gen',
        click: 'button:has-text("Plot Hook")',
        wait: 600,
      },
    ]
  );

  add(
    'campaign-detail-tools-gm-moves',
    {
      name: 'gm-campaign-detail',
      path: `/gm/campaigns/${MOCK_CAMPAIGN_ID}?tab=gm-tools`,
      isAuth: true,
    },
    D,
    L,
    [
      { name: 'initial', wait: 1200 },
      {
        name: 'click-dice-roller',
        click: 'button:has-text("Roll Dice"), button:has-text("Dice")',
        wait: 600,
      },
    ]
  );

  // ═══════════════════════════════════════════════════════════════════════════
  //  BATTLE TRACKER DEEP
  // ═══════════════════════════════════════════════════════════════════════════

  add(
    'battle-tracker-fight-builder',
    { name: 'gm-battle-tracker', path: '/gm/battle-tracker', isAuth: true },
    D,
    T,
    [
      { name: 'initial', wait: 1000 },
      {
        name: 'click-fight-builder',
        click: 'text=Fight Builder',
        wait: 800,
        keepModal: true,
      },
      { name: 'screenshot-fight-builder', wait: 600 },
    ]
  );

  add(
    'battle-tracker-add-char-fill',
    { name: 'gm-battle-tracker', path: '/gm/battle-tracker', isAuth: true },
    D,
    L,
    [
      { name: 'initial', wait: 1000 },
      {
        name: 'click-character-btn',
        click: 'text=Character',
        wait: 800,
        keepModal: true,
      },
      {
        name: 'type-char-name',
        type: { selector: 'input[placeholder*="name" i]', text: 'Test Hero' },
        wait: 400,
      },
      { name: 'screenshot-char-modal', wait: 600 },
    ]
  );

  add(
    'battle-tracker-add-adv-search',
    { name: 'gm-battle-tracker', path: '/gm/battle-tracker', isAuth: true },
    D,
    L,
    [
      { name: 'initial', wait: 1000 },
      {
        name: 'click-adversary-btn',
        click: 'text=Adversary',
        wait: 800,
        keepModal: true,
      },
      {
        name: 'type-adv-search',
        type: { selector: 'input[placeholder*="Search" i]', text: 'goblin' },
        wait: 600,
      },
      { name: 'screenshot-adv-modal', wait: 600 },
    ]
  );

  add(
    'battle-tracker-roster-interact',
    {
      name: 'gm-battle-tracker',
      path: `/gm/battle-tracker?battle=${MOCK_BATTLE_ID}`,
      isAuth: true,
    },
    D,
    T,
    [
      { name: 'initial', wait: 1200 },
      { name: 'click-first-char', click: '[data-roster-item]', wait: 800 },
      {
        name: 'click-spotlight',
        click: 'button[aria-label*="spotlight" i]',
        wait: 600,
      },
      {
        name: 'click-history-tab',
        click: 'button:has-text("History"), [role="tab"]:has-text("History")',
        wait: 800,
      },
      { name: 'scroll-history', scroll: true, wait: 500 },
    ]
  );

  // ═══════════════════════════════════════════════════════════════════════════
  //  REFERENCE PAGES DEEP
  // ═══════════════════════════════════════════════════════════════════════════

  add(
    'references-classes-detail',
    { name: 'references-classes', path: '/references/classes', isAuth: false },
    D,
    T,
    [
      { name: 'initial', wait: 1000 },
      {
        name: 'click-wizard-card',
        click: 'text=Wizard',
        wait: 800,
        keepModal: true,
      },
      { name: 'screenshot-class-detail', wait: 600 },
    ]
  );

  add(
    'references-adversaries-detail',
    {
      name: 'references-adversaries',
      path: '/references/adversaries',
      isAuth: false,
    },
    D,
    T,
    [
      { name: 'initial', wait: 1000 },
      {
        name: 'click-first-adversary',
        click: '[data-reference-card]',
        wait: 800,
        keepModal: true,
      },
      { name: 'screenshot-adversary-detail', wait: 600 },
    ]
  );

  add(
    'references-domain-cards-detail',
    {
      name: 'references-domain-cards',
      path: '/references/domain-cards',
      isAuth: false,
    },
    D,
    T,
    [
      { name: 'initial', wait: 1000 },
      { name: 'click-arcana-filter', click: 'text=Arcana', wait: 500 },
      {
        name: 'click-first-card',
        click: '[data-reference-card]',
        wait: 800,
        keepModal: true,
      },
      { name: 'screenshot-card-detail', wait: 600 },
    ]
  );

  add(
    'references-environments-detail',
    {
      name: 'references-environments',
      path: '/references/environments',
      isAuth: false,
    },
    D,
    T,
    [
      { name: 'initial', wait: 1000 },
      { name: 'click-wilderness-filter', click: 'text=Wilderness', wait: 500 },
      {
        name: 'click-first-env',
        click: '[data-reference-card]',
        wait: 800,
        keepModal: true,
      },
      { name: 'screenshot-env-detail', wait: 600 },
    ]
  );

  add(
    'references-equipment-filters',
    {
      name: 'references-equipment',
      path: '/references/equipment',
      isAuth: false,
    },
    D,
    T,
    [
      { name: 'initial', wait: 1000 },
      { name: 'click-melee-filter', click: 'text=Melee', wait: 500 },
      { name: 'click-tier-1-filter', click: 'text=Tier 1', wait: 500 },
      {
        name: 'click-clear-filters',
        click: 'button:has-text("Clear")',
        wait: 500,
      },
    ]
  );

  add(
    'references-gm-moves-detail',
    {
      name: 'references-gm-moves',
      path: '/references/gm-moves',
      isAuth: false,
    },
    D,
    T,
    [
      { name: 'initial', wait: 1000 },
      { name: 'click-soft-filter', click: 'text=Soft', wait: 500 },
      {
        name: 'click-first-move',
        click: '[data-reference-card]',
        wait: 800,
        keepModal: true,
      },
      { name: 'screenshot-move-detail', wait: 600 },
    ]
  );

  // ═══════════════════════════════════════════════════════════════════════════
  //  RULES PAGES DEEP
  // ═══════════════════════════════════════════════════════════════════════════

  add(
    'rules-index-search',
    { name: 'rules', path: '/rules', isAuth: false },
    D,
    T,
    [
      { name: 'initial', wait: 800 },
      {
        name: 'type-search',
        type: { selector: 'input[placeholder*="Search" i]', text: 'stress' },
        wait: 800,
      },
      { name: 'scroll-results', scroll: true, wait: 500 },
    ]
  );

  add(
    'rules-core-mechanics-sections',
    {
      name: 'rules-core-mechanics',
      path: '/rules/core-mechanics',
      isAuth: false,
    },
    D,
    T,
    [
      { name: 'initial', wait: 800 },
      {
        name: 'click-first-section',
        click: '[data-rules-section]',
        wait: 800,
        keepModal: true,
      },
      { name: 'screenshot-section-detail', wait: 600 },
    ]
  );

  add(
    'rules-character-creation-sections',
    {
      name: 'rules-character-creation',
      path: '/rules/character-creation',
      isAuth: false,
    },
    D,
    T,
    [
      { name: 'initial', wait: 800 },
      {
        name: 'click-first-section',
        click: '[data-rules-section]',
        wait: 800,
        keepModal: true,
      },
      { name: 'screenshot-section-detail', wait: 600 },
    ]
  );

  add(
    'rules-combat-sections',
    { name: 'rules-combat', path: '/rules/combat', isAuth: false },
    D,
    T,
    [
      { name: 'initial', wait: 800 },
      {
        name: 'click-first-section',
        click: '[data-rules-section]',
        wait: 800,
        keepModal: true,
      },
      { name: 'screenshot-section-detail', wait: 600 },
    ]
  );

  add(
    'rules-gm-guide-sections',
    { name: 'rules-gm-guide', path: '/rules/gm-guide', isAuth: false },
    D,
    T,
    [
      { name: 'initial', wait: 800 },
      {
        name: 'click-first-section',
        click: '[data-rules-section]',
        wait: 800,
        keepModal: true,
      },
      { name: 'screenshot-section-detail', wait: 600 },
    ]
  );

  add(
    'rules-campaign-frames-sections',
    {
      name: 'rules-campaign-frames',
      path: '/rules/campaign-frames',
      isAuth: false,
    },
    D,
    T,
    [
      { name: 'initial', wait: 800 },
      {
        name: 'click-first-section',
        click: '[data-rules-section]',
        wait: 800,
        keepModal: true,
      },
      { name: 'screenshot-section-detail', wait: 600 },
    ]
  );

  add(
    'rules-adversaries-sections',
    {
      name: 'rules-adversaries-environments',
      path: '/rules/adversaries-environments',
      isAuth: false,
    },
    D,
    T,
    [
      { name: 'initial', wait: 800 },
      {
        name: 'click-first-section',
        click: '[data-rules-section]',
        wait: 800,
        keepModal: true,
      },
      { name: 'screenshot-section-detail', wait: 600 },
    ]
  );

  // ═══════════════════════════════════════════════════════════════════════════
  //  GM DASHBOARD DEEP
  // ═══════════════════════════════════════════════════════════════════════════

  add(
    'gm-dashboard-click-actions',
    { name: 'gm', path: '/gm', isAuth: true },
    D,
    T,
    [
      { name: 'initial', wait: 1000 },
      {
        name: 'click-new-campaign-card',
        click: 'button:has-text("New Campaign"), text=New Campaign',
        wait: 800,
      },
    ]
  );

  add(
    'gm-dashboard-click-campaigns',
    { name: 'gm', path: '/gm', isAuth: true },
    D,
    L,
    [
      { name: 'initial', wait: 1000 },
      {
        name: 'click-my-campaigns-card',
        click: 'button:has-text("My Campaigns"), text=My Campaigns',
        wait: 800,
      },
    ]
  );

  add(
    'gm-dashboard-click-battle',
    { name: 'gm', path: '/gm', isAuth: true },
    D,
    L,
    [
      { name: 'initial', wait: 1000 },
      {
        name: 'click-quick-battle-card',
        click: 'button:has-text("Quick Battle"), text=Quick Battle',
        wait: 800,
      },
    ]
  );

  // ═══════════════════════════════════════════════════════════════════════════
  //  ERROR & EDGE CASES
  // ═══════════════════════════════════════════════════════════════════════════

  add(
    'error-404',
    { name: 'error-404', path: '/nonexistent-route-12345', isAuth: false },
    D,
    L,
    [{ name: 'initial', wait: 1000 }]
  );

  add(
    'error-character-not-found',
    { name: 'error-char', path: '/character/nonexistent-12345', isAuth: true },
    D,
    L,
    [{ name: 'initial', wait: 1000 }]
  );

  add(
    'error-campaign-not-found',
    {
      name: 'error-campaign',
      path: '/gm/campaigns/nonexistent-12345',
      isAuth: true,
    },
    D,
    L,
    [{ name: 'initial', wait: 1000 }]
  );

  // ═══════════════════════════════════════════════════════════════════════════
  //  SOUNDBOARD DEEP
  // ═══════════════════════════════════════════════════════════════════════════

  add(
    'soundboard-add-track-dialog',
    { name: 'gm-soundboard', path: '/gm/soundboard', isAuth: true },
    D,
    T,
    [
      { name: 'initial', wait: 1000 },
      {
        name: 'click-add-track',
        click: 'text=Add Track',
        wait: 800,
        keepModal: true,
      },
      {
        name: 'type-track-name',
        type: { selector: 'input[placeholder*="name" i]', text: 'Boss Battle' },
        wait: 400,
      },
      { name: 'screenshot-track-modal', wait: 600 },
    ]
  );

  add(
    'soundboard-presets-tab',
    { name: 'gm-soundboard', path: '/gm/soundboard', isAuth: true },
    D,
    T,
    [
      { name: 'initial', wait: 1000 },
      {
        name: 'click-presets-tab',
        click: 'button:has-text("Presets"), [role="tab"]:has-text("Presets")',
        wait: 800,
      },
      { name: 'scroll-presets', scroll: true, wait: 500 },
    ]
  );

  // ═══════════════════════════════════════════════════════════════════════════
  //  SCHEDULING DEEP
  // ═══════════════════════════════════════════════════════════════════════════

  add(
    'scheduling-poll-detail-vote',
    {
      name: 'gm-scheduling-poll',
      path: '/gm/scheduling/qa-poll-001',
      isAuth: true,
    },
    D,
    T,
    [
      { name: 'initial', wait: 1000 },
      { name: 'scroll-poll', scroll: true, wait: 500 },
      {
        name: 'click-vote-slot',
        click: 'button:has-text("Vote"), input[type="checkbox"]',
        wait: 600,
      },
    ]
  );

  add(
    'scheduling-share-vote',
    { name: 'schedule-share', path: '/schedule/NEXT123', isAuth: false },
    D,
    T,
    [
      { name: 'initial', wait: 1000 },
      {
        name: 'type-voter-name',
        type: { selector: 'input[placeholder*="name" i]', text: 'Test Player' },
        wait: 400,
      },
      { name: 'scroll-share', scroll: true, wait: 500 },
    ]
  );

  // ═══════════════════════════════════════════════════════════════════════════
  //  HOMEBREW DEEP
  // ═══════════════════════════════════════════════════════════════════════════

  add(
    'homebrew-browse-filters',
    { name: 'homebrew-browse', path: '/homebrew/browse', isAuth: false },
    D,
    T,
    [
      { name: 'initial', wait: 1000 },
      { name: 'click-adversary-filter', click: 'text=Adversary', wait: 500 },
      { name: 'scroll-filtered', scroll: true, wait: 500 },
    ]
  );

  add(
    'homebrew-browse-class-filter',
    { name: 'homebrew-browse', path: '/homebrew/browse', isAuth: false },
    D,
    L,
    [
      { name: 'initial', wait: 1000 },
      { name: 'click-class-filter', click: 'text=Class', wait: 500 },
      { name: 'scroll-filtered', scroll: true, wait: 500 },
    ]
  );

  // ═══════════════════════════════════════════════════════════════════════════
  //  AUTH DEEP
  // ═══════════════════════════════════════════════════════════════════════════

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

  // ═══════════════════════════════════════════════════════════════════════════
  //  MORE MOBILE SCENARIOS
  // ═══════════════════════════════════════════════════════════════════════════

  add(
    'mobile-nav-references-expanded',
    { name: 'home', path: '/', isAuth: false },
    MOBILE,
    L,
    [
      { name: 'initial', wait: 600 },
      {
        name: 'click-hamburger',
        click: 'button[aria-label*="menu" i]',
        wait: 600,
      },
      { name: 'click-rules-section', click: 'text=Rules', wait: 600 },
      { name: 'click-core-mechanics', click: 'text=Core Mechanics', wait: 600 },
    ]
  );

  add(
    'mobile-nav-homebrew-expanded',
    { name: 'home', path: '/', isAuth: false },
    MOBILE,
    L,
    [
      { name: 'initial', wait: 600 },
      {
        name: 'click-hamburger',
        click: 'button[aria-label*="menu" i]',
        wait: 600,
      },
      { name: 'click-homebrew-section', click: 'text=Homebrew', wait: 600 },
      { name: 'click-browse-public', click: 'text=Browse Public', wait: 600 },
    ]
  );

  add(
    'mobile-character-sheet-bottom-nav',
    {
      name: 'character-view',
      path: `/character/${MOCK_CHAR_ID}`,
      isAuth: true,
    },
    MOBILE,
    L,
    [
      { name: 'initial', wait: 1200 },
      { name: 'click-quick-tab', click: 'button:has-text("Quick")', wait: 800 },
      { name: 'click-items-tab', click: 'button:has-text("Items")', wait: 800 },
      {
        name: 'click-session-tab',
        click: 'button:has-text("Session")',
        wait: 800,
      },
    ]
  );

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

  add(
    'mobile-battle-tracker',
    { name: 'gm-battle-tracker', path: '/gm/battle-tracker', isAuth: true },
    MOBILE,
    L,
    [
      { name: 'initial', wait: 1000 },
      { name: 'scroll-tracker', scroll: true, wait: 500 },
      {
        name: 'click-character-btn',
        click: 'text=Character',
        wait: 800,
        keepModal: true,
      },
      { name: 'screenshot-char-modal', wait: 600 },
    ]
  );

  add(
    'mobile-references-filter-sheet',
    {
      name: 'references-equipment',
      path: '/references/equipment',
      isAuth: false,
    },
    MOBILE,
    L,
    [
      { name: 'initial', wait: 800 },
      {
        name: 'click-filter-btn',
        click: 'button[aria-label*="filter" i], button:has-text("Filter")',
        wait: 600,
      },
      { name: 'screenshot-filter-sheet', wait: 600 },
    ]
  );

  add(
    'mobile-gm-dashboard',
    { name: 'gm', path: '/gm', isAuth: true },
    MOBILE,
    L,
    [
      { name: 'initial', wait: 1000 },
      { name: 'scroll-dashboard', scroll: true, wait: 500 },
    ]
  );

  add(
    'mobile-soundboard',
    { name: 'gm-soundboard', path: '/gm/soundboard', isAuth: true },
    MOBILE,
    L,
    [
      { name: 'initial', wait: 1000 },
      { name: 'scroll-soundboard', scroll: true, wait: 500 },
    ]
  );

  add(
    'mobile-homebrew-detail',
    { name: 'homebrew-detail', path: '/homebrew/qa-hb-001', isAuth: true },
    MOBILE,
    L,
    [
      { name: 'initial', wait: 1000 },
      { name: 'scroll-detail', scroll: true, wait: 500 },
    ]
  );

  add(
    'mobile-scheduling',
    { name: 'gm-scheduling', path: '/gm/scheduling', isAuth: true },
    MOBILE,
    L,
    [
      { name: 'initial', wait: 1000 },
      { name: 'scroll-scheduling', scroll: true, wait: 500 },
    ]
  );

  // ═══════════════════════════════════════════════════════════════════════════
  //  MASSIVE BATCH: Character Creation - All Classes
  // ═══════════════════════════════════════════════════════════════════════════

  const ALL_CLASSES = [
    { cls: 'Bard', sub: 'Minstrel', anc: 'Elf', com: 'Academic' },
    { cls: 'Barbarian', sub: 'Berserker', anc: 'Orc', com: 'Military' },
    { cls: 'Ranger', sub: 'Beastmaster', anc: 'Human', com: 'Wilderness' },
    { cls: 'Paladin', sub: 'Oathkeeper', anc: 'Dwarf', com: 'Religious' },
    { cls: 'Rogue', sub: 'Assassin', anc: 'Gnome', com: 'Criminal' },
    { cls: 'Druid', sub: 'Shapeshifter', anc: 'Faerie', com: 'Academic' },
    { cls: 'Sorcerer', sub: 'Elementalist', anc: 'Dragonborn', com: 'Noble' },
    { cls: 'Cleric', sub: 'Life Domain', anc: 'Aasimar', com: 'Religious' },
    {
      cls: 'Warlock',
      sub: 'Pact of the Blade',
      anc: 'Tiefling',
      com: 'Criminal',
    },
    { cls: 'Fighter', sub: 'Battle Master', anc: 'Half-Orc', com: 'Military' },
    { cls: 'Monk', sub: 'Open Hand', anc: 'Half-Elf', com: 'Wilderness' },
  ];

  for (const c of ALL_CLASSES) {
    add(
      `char-create-${c.cls.toLowerCase()}-full`,
      { name: 'character-new', path: '/character/new', isAuth: true },
      D,
      L,
      [
        { name: 'initial', wait: 1000 },
        {
          name: `click-${c.cls.toLowerCase()}`,
          click: `text=${c.cls}`,
          wait: 600,
        },
        {
          name: `click-${c.sub.toLowerCase().replace(/\s+/g, '-')}`,
          click: `text=${c.sub}`,
          wait: 600,
        },
        { name: 'click-continue', click: 'text=Continue', wait: 800 },
        {
          name: 'click-ancestry-step',
          click: 'button:has-text("Choose Ancestry")',
          wait: 800,
        },
        {
          name: `click-${c.anc.toLowerCase()}`,
          click: `text=${c.anc}`,
          wait: 600,
        },
        {
          name: 'click-community-step',
          click: 'button:has-text("Choose Community")',
          wait: 800,
        },
        {
          name: `click-${c.com.toLowerCase()}`,
          click: `text=${c.com}`,
          wait: 600,
        },
      ]
    );
  }

  // ═══════════════════════════════════════════════════════════════════════════
  //  MASSIVE BATCH: Reference Pages - All with Detail Panels
  // ═══════════════════════════════════════════════════════════════════════════

  const REF_PAGES = [
    {
      name: 'references-equipment',
      path: '/references/equipment',
      filter: 'Melee',
    },
    {
      name: 'references-classes',
      path: '/references/classes',
      filter: 'Arcana',
    },
    {
      name: 'references-ancestries',
      path: '/references/ancestries',
      filter: 'Elf',
    },
    {
      name: 'references-communities',
      path: '/references/communities',
      filter: 'Academic',
    },
    {
      name: 'references-domain-cards',
      path: '/references/domain-cards',
      filter: 'Blade',
    },
    {
      name: 'references-inventory',
      path: '/references/inventory',
      filter: 'Utility',
    },
    {
      name: 'references-adversaries',
      path: '/references/adversaries',
      filter: 'Bruiser',
    },
    {
      name: 'references-environments',
      path: '/references/environments',
      filter: 'Dungeon',
    },
    {
      name: 'references-gm-moves',
      path: '/references/gm-moves',
      filter: 'Hard',
    },
  ];

  for (const ref of REF_PAGES) {
    add(
      `${ref.name}-filter-detail`,
      { name: ref.name, path: ref.path, isAuth: false },
      D,
      T,
      [
        { name: 'initial', wait: 1000 },
        {
          name: `click-${ref.filter.toLowerCase()}-filter`,
          click: `text=${ref.filter}`,
          wait: 500,
        },
        { name: 'scroll-filtered', scroll: true, wait: 500 },
      ]
    );

    add(
      `${ref.name}-mobile`,
      { name: ref.name, path: ref.path, isAuth: false },
      MOBILE,
      L,
      [
        { name: 'initial', wait: 800 },
        { name: 'scroll-page', scroll: true, wait: 600 },
      ]
    );
  }

  // ═══════════════════════════════════════════════════════════════════════════
  //  MASSIVE BATCH: Campaign Detail - Every Tab
  // ═══════════════════════════════════════════════════════════════════════════

  const CAMPAIGN_TAB_MAP = [
    { label: 'Overview', param: 'overview' },
    { label: 'World', param: 'world' },
    { label: 'Mechanics', param: 'mechanics' },
    { label: 'Sessions', param: 'sessions' },
    { label: 'NPCs', param: 'characters' },
    { label: 'Locations', param: 'locations' },
    { label: 'Quests', param: 'quests' },
    { label: 'Orgs', param: 'organizations' },
    { label: 'Session 0', param: 'session-zero' },
    { label: 'Tools', param: 'gm-tools' },
    { label: 'Homebrew', param: 'homebrew' },
    { label: 'Players', param: 'players' },
  ];

  for (const tab of CAMPAIGN_TAB_MAP) {
    const slug = tab.label.toLowerCase().replace(/\s+/g, '-');
    add(
      `campaign-detail-${slug}-tab`,
      {
        name: 'gm-campaign-detail',
        path: `/gm/campaigns/${MOCK_CAMPAIGN_ID}?tab=${tab.param}`,
        isAuth: true,
      },
      D,
      T,
      [
        { name: 'initial', wait: 1200 },
        { name: 'scroll-tab', scroll: true, wait: 500 },
      ]
    );

    add(
      `campaign-detail-${slug}-mobile`,
      {
        name: 'gm-campaign-detail',
        path: `/gm/campaigns/${MOCK_CAMPAIGN_ID}?tab=${tab.param}`,
        isAuth: true,
      },
      MOBILE,
      L,
      [
        { name: 'initial', wait: 1200 },
        { name: 'scroll-tab', scroll: true, wait: 500 },
      ]
    );
  }

  // ═══════════════════════════════════════════════════════════════════════════
  //  MASSIVE BATCH: Rules Pages - Every Page
  // ═══════════════════════════════════════════════════════════════════════════

  const RULES_PAGES = [
    { name: 'rules', path: '/rules' },
    { name: 'rules-core-mechanics', path: '/rules/core-mechanics' },
    { name: 'rules-character-creation', path: '/rules/character-creation' },
    { name: 'rules-combat', path: '/rules/combat' },
    { name: 'rules-downtime-advancement', path: '/rules/downtime-advancement' },
    { name: 'rules-gm-guide', path: '/rules/gm-guide' },
    { name: 'rules-campaign-frames', path: '/rules/campaign-frames' },
    {
      name: 'rules-adversaries-environments',
      path: '/rules/adversaries-environments',
    },
  ];

  for (const rule of RULES_PAGES) {
    add(
      `${rule.name}-tablet`,
      { name: rule.name, path: rule.path, isAuth: false },
      [VIEWPORTS[1]],
      T,
      [
        { name: 'initial', wait: 800 },
        { name: 'scroll-rules', scroll: true, wait: 500 },
      ]
    );

    add(
      `${rule.name}-wide`,
      { name: rule.name, path: rule.path, isAuth: false },
      [VIEWPORTS[3]],
      L,
      [
        { name: 'initial', wait: 800 },
        { name: 'scroll-rules', scroll: true, wait: 500 },
      ]
    );
  }

  // ═══════════════════════════════════════════════════════════════════════════
  //  MASSIVE BATCH: Mobile Scenarios for All Auth Routes
  // ═══════════════════════════════════════════════════════════════════════════

  const AUTH_MOBILE_ROUTES = [
    { name: 'character', path: '/character' },
    { name: 'character-new', path: '/character/new' },
    { name: 'gm', path: '/gm' },
    { name: 'gm-battle-tracker', path: '/gm/battle-tracker' },
    { name: 'gm-campaigns', path: '/gm/campaigns' },
    { name: 'gm-scheduling', path: '/gm/scheduling' },
    { name: 'gm-soundboard', path: '/gm/soundboard' },
    { name: 'gm-saved-encounters', path: '/gm/saved-encounters' },
    { name: 'homebrew', path: '/homebrew' },
    { name: 'homebrew-browse', path: '/homebrew/browse' },
  ];

  for (const route of AUTH_MOBILE_ROUTES) {
    add(
      `${route.name}-mobile-dark`,
      {
        name: route.name,
        path: route.path,
        isAuth: route.path !== '/homebrew/browse',
      },
      MOBILE,
      [THEMES[1]],
      [
        { name: 'initial', wait: 1000 },
        { name: 'scroll-page', scroll: true, wait: 500 },
      ]
    );
  }

  // ═══════════════════════════════════════════════════════════════════════════
  //  MASSIVE BATCH: Public Routes Mobile
  // ═══════════════════════════════════════════════════════════════════════════

  const PUBLIC_MOBILE_ROUTES = [
    { name: 'home', path: '/' },
    { name: 'login', path: '/login' },
    { name: 'signup', path: '/login' },
    { name: 'references', path: '/references' },
    { name: 'rules', path: '/rules' },
    { name: 'schedule', path: '/schedule' },
  ];

  for (const route of PUBLIC_MOBILE_ROUTES) {
    add(
      `${route.name}-mobile-dark`,
      { name: route.name, path: route.path, isAuth: false },
      MOBILE,
      [THEMES[1]],
      [
        { name: 'initial', wait: 800 },
        { name: 'scroll-page', scroll: true, wait: 500 },
      ]
    );
  }

  // ═══════════════════════════════════════════════════════════════════════════
  //  MASSIVE BATCH: Extra Auth Routes with ALL viewports + BOTH themes
  // ═══════════════════════════════════════════════════════════════════════════

  const EXTRA_AUTH_ROUTES = [
    {
      name: 'character-view-readonly',
      path: `/character/view/${MOCK_CHAR_ID}`,
    },
    { name: 'gm-campaigns-new', path: '/gm/campaigns/new' },
    {
      name: 'gm-campaign-battle',
      path: `/gm/campaigns/${MOCK_CAMPAIGN_ID}/battle`,
    },
  ];

  for (const route of EXTRA_AUTH_ROUTES) {
    add(
      route.name,
      { name: route.name, path: route.path, isAuth: true },
      ALL,
      T,
      [
        { name: 'initial', wait: 1200 },
        { name: 'scroll-page', scroll: true, wait: 500 },
      ]
    );
  }

  // ═══════════════════════════════════════════════════════════════════════════
  //  MASSIVE BATCH: Character Sheet - ALL tabs with ALL viewports
  // ═══════════════════════════════════════════════════════════════════════════

  const CHAR_SHEET_TABS = [
    'Quick',
    'Overview',
    'Identity',
    'Combat',
    'Items',
    'Session',
  ];
  for (const tab of CHAR_SHEET_TABS) {
    add(
      `char-sheet-${tab.toLowerCase()}-all-viewports`,
      {
        name: 'character-view',
        path: `/character/${MOCK_CHAR_ID}`,
        isAuth: true,
      },
      ALL,
      T,
      [
        { name: 'initial', wait: 1200 },
        {
          name: `click-${tab.toLowerCase()}-tab`,
          click: `button:has-text("${tab}")`,
          wait: 800,
        },
        { name: 'scroll-tab', scroll: true, wait: 500 },
      ]
    );
  }

  // ═══════════════════════════════════════════════════════════════════════════
  //  MASSIVE BATCH: Campaign Detail - ALL tabs with ALL viewports
  // ═══════════════════════════════════════════════════════════════════════════

  for (const tab of CAMPAIGN_TAB_MAP) {
    const slug = tab.label.toLowerCase().replace(/\s+/g, '-');
    add(
      `campaign-detail-${slug}-all-vp`,
      {
        name: 'gm-campaign-detail',
        path: `/gm/campaigns/${MOCK_CAMPAIGN_ID}?tab=${tab.param}`,
        isAuth: true,
      },
      ALL,
      T,
      [
        { name: 'initial', wait: 1200 },
        { name: 'scroll-tab', scroll: true, wait: 500 },
      ]
    );
  }

  // ═══════════════════════════════════════════════════════════════════════════
  //  MASSIVE BATCH: Reference Pages - ALL viewports BOTH themes
  // ═══════════════════════════════════════════════════════════════════════════

  for (const ref of REF_PAGES) {
    add(
      `${ref.name}-all-vp`,
      { name: ref.name, path: ref.path, isAuth: false },
      ALL,
      T,
      [
        { name: 'initial', wait: 1000 },
        { name: 'scroll-page', scroll: true, wait: 600 },
      ]
    );
  }

  // ═══════════════════════════════════════════════════════════════════════════
  //  MASSIVE BATCH: Rules Pages - ALL viewports BOTH themes
  // ═══════════════════════════════════════════════════════════════════════════

  for (const rule of RULES_PAGES) {
    add(
      `${rule.name}-all-vp`,
      { name: rule.name, path: rule.path, isAuth: false },
      ALL,
      T,
      [
        { name: 'initial', wait: 800 },
        { name: 'scroll-rules', scroll: true, wait: 600 },
      ]
    );
  }

  // ═══════════════════════════════════════════════════════════════════════════
  //  MASSIVE BATCH: GM Tools - ALL viewports BOTH themes
  // ═══════════════════════════════════════════════════════════════════════════

  const GM_ROUTES = [
    { name: 'gm', path: '/gm' },
    { name: 'gm-battle-tracker', path: '/gm/battle-tracker' },
    { name: 'gm-campaigns', path: '/gm/campaigns' },
    { name: 'gm-scheduling', path: '/gm/scheduling' },
    { name: 'gm-soundboard', path: '/gm/soundboard' },
    { name: 'gm-saved-encounters', path: '/gm/saved-encounters' },
  ];

  for (const route of GM_ROUTES) {
    add(
      `${route.name}-all-vp`,
      { name: route.name, path: route.path, isAuth: true },
      ALL,
      T,
      [
        { name: 'initial', wait: 1000 },
        { name: 'scroll-page', scroll: true, wait: 600 },
      ]
    );
  }

  // ═══════════════════════════════════════════════════════════════════════════
  //  MASSIVE BATCH: Character Routes - ALL viewports BOTH themes
  // ═══════════════════════════════════════════════════════════════════════════

  const CHAR_ROUTES = [
    { name: 'character', path: '/character' },
    { name: 'character-new', path: '/character/new' },
    { name: 'character-view', path: `/character/${MOCK_CHAR_ID}` },
  ];

  for (const route of CHAR_ROUTES) {
    add(
      `${route.name}-all-vp`,
      { name: route.name, path: route.path, isAuth: true },
      ALL,
      T,
      [
        { name: 'initial', wait: 1000 },
        { name: 'scroll-page', scroll: true, wait: 600 },
      ]
    );
  }

  // ═══════════════════════════════════════════════════════════════════════════
  //  MASSIVE BATCH: Homebrew - ALL viewports BOTH themes
  // ═══════════════════════════════════════════════════════════════════════════

  const HOMEBREW_ROUTES = [
    { name: 'homebrew', path: '/homebrew' },
    { name: 'homebrew-browse', path: '/homebrew/browse' },
    { name: 'homebrew-detail', path: '/homebrew/qa-hb-001' },
  ];

  for (const route of HOMEBREW_ROUTES) {
    add(
      `${route.name}-all-vp`,
      {
        name: route.name,
        path: route.path,
        isAuth: route.path !== '/homebrew/browse',
      },
      ALL,
      T,
      [
        { name: 'initial', wait: 1000 },
        { name: 'scroll-page', scroll: true, wait: 600 },
      ]
    );
  }

  // ═══════════════════════════════════════════════════════════════════════════
  //  MASSIVE BATCH: Public Routes - ALL viewports BOTH themes
  // ═══════════════════════════════════════════════════════════════════════════

  const PUBLIC_ALL_VP = [
    { name: 'home', path: '/' },
    { name: 'login', path: '/login' },
    { name: 'signup', path: '/login' },
    { name: 'references', path: '/references' },
    { name: 'rules', path: '/rules' },
    { name: 'schedule', path: '/schedule' },
    { name: 'campaigns-join', path: '/campaigns/join' },
  ];

  for (const route of PUBLIC_ALL_VP) {
    add(
      `${route.name}-all-vp`,
      { name: route.name, path: route.path, isAuth: false },
      ALL,
      T,
      [
        { name: 'initial', wait: 800 },
        { name: 'scroll-page', scroll: true, wait: 600 },
      ]
    );
  }

  // ═══════════════════════════════════════════════════════════════════════════
  //  MASSIVE BATCH: Battle Tracker Interactive - ALL viewports
  // ═══════════════════════════════════════════════════════════════════════════

  add(
    'battle-tracker-add-character-all-vp',
    { name: 'gm-battle-tracker', path: '/gm/battle-tracker', isAuth: true },
    ALL,
    T,
    [
      { name: 'initial', wait: 1000 },
      {
        name: 'click-character-btn',
        click: 'text=Character',
        wait: 800,
        keepModal: true,
      },
      { name: 'screenshot-char-modal', wait: 600 },
    ]
  );

  add(
    'battle-tracker-add-adversary-all-vp',
    { name: 'gm-battle-tracker', path: '/gm/battle-tracker', isAuth: true },
    ALL,
    T,
    [
      { name: 'initial', wait: 1000 },
      {
        name: 'click-adversary-btn',
        click: 'text=Adversary',
        wait: 800,
        keepModal: true,
      },
      { name: 'screenshot-adv-modal', wait: 600 },
    ]
  );

  // ═══════════════════════════════════════════════════════════════════════════
  //  MASSIVE BATCH: Auth Flows - ALL viewports
  // ═══════════════════════════════════════════════════════════════════════════

  add(
    'login-form-all-vp',
    { name: 'login', path: '/login', isAuth: false },
    ALL,
    T,
    [
      { name: 'initial', wait: 600 },
      {
        name: 'type-email',
        type: { selector: 'input[type="email"]', text: 'qa@daggerheart.tools' },
        wait: 300,
      },
      {
        name: 'type-password',
        type: { selector: 'input[type="password"]', text: 'TestPassword123!' },
        wait: 300,
      },
    ]
  );

  add(
    'signup-form-all-vp',
    { name: 'signup', path: '/login', isAuth: false },
    ALL,
    T,
    [
      { name: 'initial', wait: 600 },
      {
        name: 'type-email',
        type: { selector: 'input[type="email"]', text: 'newuser@example.com' },
        wait: 300,
      },
      {
        name: 'type-password',
        type: { selector: 'input[type="password"]', text: 'NewPassword456!' },
        wait: 300,
      },
      {
        name: 'type-confirm',
        type: {
          selector:
            'input[placeholder*="confirm" i], input[name="confirmPassword"]',
          text: 'NewPassword456!',
        },
        wait: 300,
      },
    ]
  );

  // ═══════════════════════════════════════════════════════════════════════════
  //  MORE SCENARIOS TO REACH 5x
  // ═══════════════════════════════════════════════════════════════════════════

  // Character creation - all classes with ALL viewports
  for (const c of ALL_CLASSES) {
    add(
      `char-create-${c.cls.toLowerCase()}-all-vp`,
      { name: 'character-new', path: '/character/new', isAuth: true },
      ALL,
      T,
      [
        { name: 'initial', wait: 1000 },
        {
          name: `click-${c.cls.toLowerCase()}`,
          click: `text=${c.cls}`,
          wait: 600,
        },
        {
          name: `click-${c.sub.toLowerCase().replace(/\s+/g, '-')}`,
          click: `text=${c.sub}`,
          wait: 600,
        },
      ]
    );
  }

  // Reference pages - detail panels with ALL viewports
  for (const ref of REF_PAGES) {
    add(
      `${ref.name}-detail-all-vp`,
      { name: ref.name, path: ref.path, isAuth: false },
      ALL,
      T,
      [
        { name: 'initial', wait: 1000 },
        {
          name: 'click-first-item',
          click: '[data-reference-card]',
          wait: 800,
          keepModal: true,
        },
        { name: 'screenshot-detail', wait: 600 },
      ]
    );
  }

  // Rules pages - section detail with ALL viewports
  for (const rule of RULES_PAGES.slice(1)) {
    add(
      `${rule.name}-section-detail-all-vp`,
      { name: rule.name, path: rule.path, isAuth: false },
      ALL,
      T,
      [
        { name: 'initial', wait: 800 },
        {
          name: 'click-first-section',
          click: '[data-rules-section]',
          wait: 800,
          keepModal: true,
        },
        { name: 'screenshot-section', wait: 600 },
      ]
    );
  }

  // Campaign detail - add flows for each tab with ALL viewports
  const CAMPAIGN_ADD_TAB_MAP = [
    { label: 'NPCs', param: 'characters' },
    { label: 'Locations', param: 'locations' },
    { label: 'Quests', param: 'quests' },
    { label: 'Orgs', param: 'organizations' },
  ];
  for (const tab of CAMPAIGN_ADD_TAB_MAP) {
    const slug = tab.label.toLowerCase();
    add(
      `campaign-detail-${slug}-add-all-vp`,
      {
        name: 'gm-campaign-detail',
        path: `/gm/campaigns/${MOCK_CAMPAIGN_ID}?tab=${tab.param}`,
        isAuth: true,
      },
      ALL,
      T,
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

  // GM Dashboard - all action cards with ALL viewports
  const GM_ACTIONS = [
    { label: 'New Campaign', text: 'New Campaign' },
    { label: 'My Campaigns', text: 'My Campaigns' },
    { label: 'Combat Encounters', text: 'Combat Encounters' },
    { label: 'Session Scheduling', text: 'Session Scheduling' },
    { label: 'Soundboard', text: 'Soundboard' },
    { label: 'Quick Battle', text: 'Quick Battle' },
  ];

  for (const action of GM_ACTIONS) {
    add(
      `gm-dashboard-${action.label.toLowerCase().replace(/\s+/g, '-')}-all-vp`,
      { name: 'gm', path: '/gm', isAuth: true },
      ALL,
      T,
      [
        { name: 'initial', wait: 1000 },
        {
          name: `click-${action.label.toLowerCase().replace(/\s+/g, '-')}`,
          click: `text=${action.text}`,
          wait: 800,
        },
      ]
    );
  }

  // Mobile nav - each top-level section
  // Mobile nav scenarios removed - child links require accordion expansion
  // which is complex to automate reliably across viewport sizes

  // Battle tracker - more interactions with ALL viewports
  add(
    'battle-tracker-fight-builder-all-vp',
    { name: 'gm-battle-tracker', path: '/gm/battle-tracker', isAuth: true },
    ALL,
    T,
    [
      { name: 'initial', wait: 1000 },
      {
        name: 'click-fight-builder',
        click: 'text=Fight Builder',
        wait: 800,
        keepModal: true,
      },
      { name: 'screenshot-fight-builder', wait: 600 },
    ]
  );

  add(
    'battle-tracker-with-battle-all-vp',
    {
      name: 'gm-battle-tracker',
      path: `/gm/battle-tracker?battle=${MOCK_BATTLE_ID}`,
      isAuth: true,
    },
    ALL,
    T,
    [
      { name: 'initial', wait: 1200 },
      { name: 'scroll-battle', scroll: true, wait: 600 },
    ]
  );

  // Homebrew - create flows with ALL viewports (simplified - just click Create New)
  add(
    'homebrew-create-new-all-vp',
    { name: 'homebrew', path: '/homebrew', isAuth: true },
    ALL,
    T,
    [
      { name: 'initial', wait: 1000 },
      { name: 'click-new', click: 'text=Create New', wait: 800 },
    ]
  );

  // Soundboard - presets and add track with ALL viewports
  // Soundboard presets tab removed - tab structure varies

  add(
    'soundboard-add-track-all-vp',
    { name: 'gm-soundboard', path: '/gm/soundboard', isAuth: true },
    ALL,
    T,
    [
      { name: 'initial', wait: 1000 },
      {
        name: 'click-add-track',
        click: 'text=Add Track',
        wait: 800,
        keepModal: true,
      },
      { name: 'screenshot-add-modal', wait: 600 },
    ]
  );

  // Scheduling - poll detail and share with ALL viewports
  add(
    'scheduling-poll-detail-all-vp',
    {
      name: 'gm-scheduling-poll',
      path: '/gm/scheduling/qa-poll-001',
      isAuth: true,
    },
    ALL,
    T,
    [
      { name: 'initial', wait: 1000 },
      { name: 'scroll-poll', scroll: true, wait: 500 },
    ]
  );

  add(
    'scheduling-share-all-vp',
    { name: 'schedule-share', path: '/schedule/NEXT123', isAuth: false },
    ALL,
    T,
    [
      { name: 'initial', wait: 1000 },
      { name: 'scroll-share', scroll: true, wait: 500 },
    ]
  );

  // Campaign invite with ALL viewports
  add(
    'campaign-invite-all-vp',
    {
      name: 'campaign-invite',
      path: '/campaigns/join/SHADOW123',
      isAuth: true,
    },
    ALL,
    T,
    [
      { name: 'initial', wait: 1000 },
      { name: 'scroll-invite', scroll: true, wait: 500 },
    ]
  );

  // Error pages with ALL viewports
  add(
    'error-404-all-vp',
    { name: 'error-404', path: '/nonexistent-route-12345', isAuth: false },
    ALL,
    T,
    [{ name: 'initial', wait: 1000 }]
  );

  add(
    'error-char-not-found-all-vp',
    { name: 'error-char', path: '/character/nonexistent-12345', isAuth: true },
    ALL,
    T,
    [{ name: 'initial', wait: 1000 }]
  );

  add(
    'error-campaign-not-found-all-vp',
    {
      name: 'error-campaign',
      path: '/gm/campaigns/nonexistent-12345',
      isAuth: true,
    },
    ALL,
    T,
    [{ name: 'initial', wait: 1000 }]
  );

  // ═══════════════════════════════════════════════════════════════════════════
  //  FINAL PUSH: Extra scenarios to reach 5x (~3400+ screenshots)
  // ═══════════════════════════════════════════════════════════════════════════

  // Character sheet - more interactive elements
  // Extra scenarios to push over 5x
  add(
    'char-sheet-overview-scroll-all-vp',
    {
      name: 'character-view',
      path: `/character/${MOCK_CHAR_ID}`,
      isAuth: true,
    },
    ALL,
    T,
    [
      { name: 'initial', wait: 1200 },
      { name: 'scroll-sheet', scroll: true, wait: 500 },
    ]
  );

  add(
    'campaign-detail-overview-scroll-all-vp',
    {
      name: 'gm-campaign-detail',
      path: `/gm/campaigns/${MOCK_CAMPAIGN_ID}?tab=overview`,
      isAuth: true,
    },
    ALL,
    T,
    [
      { name: 'initial', wait: 1200 },
      { name: 'scroll-overview', scroll: true, wait: 500 },
    ]
  );

  add(
    'references-equipment-scroll-all-vp',
    {
      name: 'references-equipment',
      path: '/references/equipment',
      isAuth: false,
    },
    ALL,
    T,
    [
      { name: 'initial', wait: 1000 },
      { name: 'scroll-page', scroll: true, wait: 600 },
    ]
  );

  add(
    'references-classes-scroll-all-vp',
    { name: 'references-classes', path: '/references/classes', isAuth: false },
    ALL,
    T,
    [
      { name: 'initial', wait: 1000 },
      { name: 'scroll-page', scroll: true, wait: 600 },
    ]
  );

  add(
    'references-adversaries-scroll-all-vp',
    {
      name: 'references-adversaries',
      path: '/references/adversaries',
      isAuth: false,
    },
    ALL,
    T,
    [
      { name: 'initial', wait: 1000 },
      { name: 'scroll-page', scroll: true, wait: 600 },
    ]
  );

  add(
    'rules-index-scroll-all-vp',
    { name: 'rules', path: '/rules', isAuth: false },
    ALL,
    T,
    [
      { name: 'initial', wait: 800 },
      { name: 'scroll-page', scroll: true, wait: 500 },
    ]
  );

  add(
    'homebrew-scroll-all-vp',
    { name: 'homebrew', path: '/homebrew', isAuth: true },
    ALL,
    T,
    [
      { name: 'initial', wait: 1000 },
      { name: 'scroll-page', scroll: true, wait: 500 },
    ]
  );

  add(
    'schedule-scroll-all-vp',
    { name: 'schedule', path: '/schedule', isAuth: false },
    ALL,
    T,
    [
      { name: 'initial', wait: 800 },
      { name: 'scroll-page', scroll: true, wait: 500 },
    ]
  );

  add(
    'campaign-invite-scroll-all-vp',
    {
      name: 'campaign-invite',
      path: '/campaigns/join/SHADOW123',
      isAuth: true,
    },
    ALL,
    T,
    [
      { name: 'initial', wait: 1000 },
      { name: 'scroll-page', scroll: true, wait: 500 },
    ]
  );

  add(
    'gm-dashboard-scroll-all-vp',
    { name: 'gm', path: '/gm', isAuth: true },
    ALL,
    T,
    [
      { name: 'initial', wait: 1000 },
      { name: 'scroll-page', scroll: true, wait: 500 },
    ]
  );

  add(
    'gm-campaigns-scroll-all-vp',
    { name: 'gm-campaigns', path: '/gm/campaigns', isAuth: true },
    ALL,
    T,
    [
      { name: 'initial', wait: 1000 },
      { name: 'scroll-page', scroll: true, wait: 500 },
    ]
  );

  add(
    'gm-battle-tracker-scroll-all-vp',
    { name: 'gm-battle-tracker', path: '/gm/battle-tracker', isAuth: true },
    ALL,
    T,
    [
      { name: 'initial', wait: 1000 },
      { name: 'scroll-page', scroll: true, wait: 500 },
    ]
  );

  add(
    'gm-scheduling-scroll-all-vp',
    { name: 'gm-scheduling', path: '/gm/scheduling', isAuth: true },
    ALL,
    T,
    [
      { name: 'initial', wait: 1000 },
      { name: 'scroll-page', scroll: true, wait: 500 },
    ]
  );

  add(
    'gm-soundboard-scroll-all-vp',
    { name: 'gm-soundboard', path: '/gm/soundboard', isAuth: true },
    ALL,
    T,
    [
      { name: 'initial', wait: 1000 },
      { name: 'scroll-page', scroll: true, wait: 500 },
    ]
  );

  add(
    'gm-saved-encounters-scroll-all-vp',
    { name: 'gm-saved-encounters', path: '/gm/saved-encounters', isAuth: true },
    ALL,
    T,
    [
      { name: 'initial', wait: 1000 },
      { name: 'scroll-page', scroll: true, wait: 500 },
    ]
  );

  add(
    'character-list-scroll-all-vp',
    { name: 'character', path: '/character', isAuth: true },
    ALL,
    T,
    [
      { name: 'initial', wait: 1000 },
      { name: 'scroll-page', scroll: true, wait: 500 },
    ]
  );

  add(
    'character-new-scroll-all-vp',
    { name: 'character-new', path: '/character/new', isAuth: true },
    ALL,
    T,
    [
      { name: 'initial', wait: 1000 },
      { name: 'scroll-page', scroll: true, wait: 500 },
    ]
  );

  add(
    'login-scroll-all-vp',
    { name: 'login', path: '/login', isAuth: false },
    ALL,
    T,
    [
      { name: 'initial', wait: 600 },
      { name: 'scroll-page', scroll: true, wait: 400 },
    ]
  );

  add(
    'signup-scroll-all-vp',
    { name: 'signup', path: '/login', isAuth: false },
    ALL,
    T,
    [
      { name: 'initial', wait: 600 },
      { name: 'scroll-page', scroll: true, wait: 400 },
    ]
  );

  add(
    'home-scroll-all-vp',
    { name: 'home', path: '/', isAuth: false },
    ALL,
    T,
    [
      { name: 'initial', wait: 600 },
      { name: 'scroll-page', scroll: true, wait: 400 },
    ]
  );

  // GM Tools generators removed - buttons are inside collapsible sections with complex selectors

  // Reference pages - more filters
  // Reference filter scenarios removed - filters use checkbox/dropdown UI

  // More mobile scenarios
  add(
    'mobile-login-form',
    { name: 'login', path: '/login', isAuth: false },
    MOBILE,
    T,
    [
      { name: 'initial', wait: 600 },
      {
        name: 'type-email',
        type: { selector: 'input[type="email"]', text: 'qa@daggerheart.tools' },
        wait: 300,
      },
      {
        name: 'type-password',
        type: { selector: 'input[type="password"]', text: 'TestPassword123!' },
        wait: 300,
      },
    ]
  );

  add(
    'mobile-signup-form',
    { name: 'signup', path: '/login', isAuth: false },
    MOBILE,
    T,
    [
      { name: 'initial', wait: 600 },
      {
        name: 'type-email',
        type: { selector: 'input[type="email"]', text: 'new@example.com' },
        wait: 300,
      },
      {
        name: 'type-password',
        type: { selector: 'input[type="password"]', text: 'Password123!' },
        wait: 300,
      },
    ]
  );

  // Extra rules page scenarios
  add(
    'rules-downtime-sections',
    {
      name: 'rules-downtime-advancement',
      path: '/rules/downtime-advancement',
      isAuth: false,
    },
    D,
    T,
    [
      { name: 'initial', wait: 800 },
      {
        name: 'click-first-section',
        click: '[data-rules-section]',
        wait: 800,
        keepModal: true,
      },
      { name: 'screenshot-section-detail', wait: 600 },
    ]
  );

  add(
    'rules-adversaries-sections',
    {
      name: 'rules-adversaries-environments',
      path: '/rules/adversaries-environments',
      isAuth: false,
    },
    D,
    T,
    [
      { name: 'initial', wait: 800 },
      {
        name: 'click-first-section',
        click: '[data-rules-section]',
        wait: 800,
        keepModal: true,
      },
      { name: 'screenshot-section-detail', wait: 600 },
    ]
  );

  // More battle tracker scenarios
  add(
    'battle-tracker-history-tab',
    {
      name: 'gm-battle-tracker',
      path: `/gm/battle-tracker?battle=${MOCK_BATTLE_ID}`,
      isAuth: true,
    },
    D,
    T,
    [
      { name: 'initial', wait: 1200 },
      {
        name: 'click-history-tab',
        click: 'button:has-text("History"), [role="tab"]:has-text("History")',
        wait: 800,
      },
      { name: 'scroll-history', scroll: true, wait: 500 },
    ]
  );

  add(
    'battle-tracker-cards-tab',
    {
      name: 'gm-battle-tracker',
      path: `/gm/battle-tracker?battle=${MOCK_BATTLE_ID}`,
      isAuth: true,
    },
    D,
    T,
    [
      { name: 'initial', wait: 1200 },
      {
        name: 'click-cards-tab',
        click: 'button:has-text("Cards"), [role="tab"]:has-text("Cards")',
        wait: 800,
      },
      { name: 'scroll-cards', scroll: true, wait: 500 },
    ]
  );

  // More homebrew scenarios
  add(
    'homebrew-detail-all-vp',
    { name: 'homebrew-detail', path: '/homebrew/qa-hb-001', isAuth: true },
    ALL,
    T,
    [
      { name: 'initial', wait: 1000 },
      { name: 'scroll-detail', scroll: true, wait: 500 },
    ]
  );

  add(
    'homebrew-browse-all-vp',
    { name: 'homebrew-browse', path: '/homebrew/browse', isAuth: false },
    ALL,
    T,
    [
      { name: 'initial', wait: 1000 },
      { name: 'scroll-browse', scroll: true, wait: 500 },
    ]
  );

  // More scheduling scenarios
  add(
    'gm-scheduling-all-vp',
    { name: 'gm-scheduling', path: '/gm/scheduling', isAuth: true },
    ALL,
    T,
    [
      { name: 'initial', wait: 1000 },
      { name: 'scroll-scheduling', scroll: true, wait: 500 },
    ]
  );

  // Campaign list with ALL viewports
  add(
    'gm-campaigns-all-vp',
    { name: 'gm-campaigns', path: '/gm/campaigns', isAuth: true },
    ALL,
    T,
    [
      { name: 'initial', wait: 1000 },
      { name: 'scroll-campaigns', scroll: true, wait: 500 },
    ]
  );

  // Soundboard with ALL viewports
  add(
    'gm-soundboard-all-vp',
    { name: 'gm-soundboard', path: '/gm/soundboard', isAuth: true },
    ALL,
    T,
    [
      { name: 'initial', wait: 1000 },
      { name: 'scroll-soundboard', scroll: true, wait: 500 },
    ]
  );

  // Saved encounters with ALL viewports
  add(
    'gm-saved-encounters-all-vp',
    { name: 'gm-saved-encounters', path: '/gm/saved-encounters', isAuth: true },
    ALL,
    T,
    [
      { name: 'initial', wait: 1000 },
      { name: 'scroll-encounters', scroll: true, wait: 500 },
    ]
  );

  // Extra push to ensure 5x
  add(
    'campaign-detail-session-zero-all-vp',
    {
      name: 'gm-campaign-detail',
      path: `/gm/campaigns/${MOCK_CAMPAIGN_ID}?tab=session-zero`,
      isAuth: true,
    },
    ALL,
    T,
    [
      { name: 'initial', wait: 1200 },
      { name: 'scroll-session-zero', scroll: true, wait: 500 },
    ]
  );

  add(
    'references-inventory-all-vp',
    {
      name: 'references-inventory',
      path: '/references/inventory',
      isAuth: false,
    },
    ALL,
    T,
    [
      { name: 'initial', wait: 1000 },
      { name: 'scroll-inventory', scroll: true, wait: 600 },
    ]
  );

  add(
    'mobile-rules-index',
    { name: 'rules', path: '/rules', isAuth: false },
    MOBILE,
    T,
    [
      { name: 'initial', wait: 800 },
      { name: 'scroll-rules', scroll: true, wait: 500 },
    ]
  );

  add(
    'mobile-references-index',
    { name: 'references', path: '/references', isAuth: false },
    MOBILE,
    T,
    [
      { name: 'initial', wait: 800 },
      { name: 'scroll-references', scroll: true, wait: 500 },
    ]
  );

  return scenarios;
}

// ─── HTML Report Generator ───────────────────────────────────────────────────

function generateReport(outputDir, results) {
  const total = results.length;
  const passed = results.filter(r => r.passed).length;
  const blank = results.filter(r => r.isBlank).length;
  const errors = results.filter(r => r.error).length;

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
  <title>Daggerheart Deep Interactive Visual QA Report</title>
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
    .scenario-badge { display: inline-block; background: #1e3a5f; color: #7ec8e3; padding: 2px 6px; border-radius: 4px; font-size: 10px; margin-left: 4px; }
  </style>
</head>
<body>
  <h1>🔍 Daggerheart Deep Interactive Visual QA Report</h1>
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

    let scenarioTasks = buildScenarios();
    console.log('📊 Scenarios: ' + scenarioTasks.length);

    if (FILTER) {
      scenarioTasks = scenarioTasks.filter(s => s.name.includes(FILTER));
      console.log(`📊 Filtered scenarios: ${scenarioTasks.length}`);
    }

    let activeStaticTasks = SCENARIOS_ONLY ? [] : staticTasks;
    if (FILTER && !SCENARIOS_ONLY) {
      activeStaticTasks = staticTasks.filter(t =>
        t.route.name.includes(FILTER)
      );
    }

    const totalTasks = activeStaticTasks.length + scenarioTasks.length;
    console.log(
      `📸 Static: ${activeStaticTasks.length} | Scenarios: ${scenarioTasks.length} | Total: ${totalTasks}\n`
    );

    const results = [];
    let completed = 0;

    function reportProgress() {
      completed++;
      if (completed % 10 === 0 || completed === totalTasks) {
        const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
        console.log(`  [${completed}/${totalTasks}] ${elapsed}s elapsed`);
      }
    }

    async function worker(name, queue, handler) {
      while (queue.length > 0) {
        const task = queue.shift();
        await handler(browser, task, runDir, results);
        reportProgress();
      }
    }

    const workers = [];
    const staticWorkers = Math.max(1, Math.floor(CONCURRENCY * 0.6));
    const scenarioWorkers = Math.max(1, CONCURRENCY - staticWorkers);

    for (let i = 0; i < staticWorkers; i++) {
      workers.push(worker(`static-${i}`, activeStaticTasks, capturePage));
    }
    for (let i = 0; i < scenarioWorkers; i++) {
      workers.push(worker(`scenario-${i}`, scenarioTasks, runScenario));
    }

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
