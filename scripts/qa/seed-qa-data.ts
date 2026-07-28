/**
 * Seed QA demo accounts with realistic data via the app's own API shapes.
 *
 * Accounts (provisioned by scripts/qa/seed-qa-users.sql):
 *   qa-gm@daggerheart-qa.invalid      / QaSeed!2026gm
 *   qa-player1@daggerheart-qa.invalid / QaSeed!2026p1
 *   qa-player2@daggerheart-qa.invalid / QaSeed!2026p2
 *   qa@daggerheart.local              / QaTestPass123!  (pre-existing browser-QA account)
 *
 * Idempotent: each user deletes their OWN seeded rows first, then re-seeds.
 * Never touches other users' data (rls-qa-b stays alone).
 *
 * Run: pnpm qa:seed
 */
import fs from 'node:fs';
import path from 'node:path';

import type { User } from '@supabase/supabase-js';

import type {
  CampaignLocation,
  CampaignNPC,
  CampaignOrganization,
  CampaignQuest,
  SessionNote,
} from '@/lib/schemas/campaign';

// ---------------------------------------------------------------------------
// Env bootstrap — must run BEFORE importing app modules (they read
// NEXT_PUBLIC_SUPABASE_* at module scope; .env provides VITE_* fallbacks).
// ---------------------------------------------------------------------------
function loadDotEnv(cwd = process.cwd()): void {
  const envPath = path.join(cwd, '.env');
  if (!fs.existsSync(envPath)) return;
  for (const line of fs.readFileSync(envPath, 'utf8').split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq <= 0) continue;
    const key = trimmed.slice(0, eq).trim();
    let value = trimmed.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (process.env[key] === undefined) process.env[key] = value;
  }
}

loadDotEnv();
process.env.NEXT_PUBLIC_SUPABASE_URL ??= process.env.VITE_SUPABASE_URL;
process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??=
  process.env.VITE_SUPABASE_ANON_KEY;

// ---------------------------------------------------------------------------
// App modules (dynamic import so env is set first)
// ---------------------------------------------------------------------------
const { supabase } = await import('@/lib/supabase');
const { generateId } = await import('@/lib/utils');
const { createDefaultCharacter } = await import('@/lib/api/defaults');
const { mapCharacterToDbRow } = await import('@/lib/api/characters');
const { upsertRulesProgressEntry } = await import('@/lib/api/rules-progress');
const { createCampaign, updateCampaign } =
  await import('@/features/campaigns/campaign-storage/campaign-crud');
const { addNPC } = await import('@/features/campaigns/campaign-storage/npcs');
const { addQuest } =
  await import('@/features/campaigns/campaign-storage/quests');
const { addLocation } =
  await import('@/features/campaigns/campaign-storage/locations');
const { addOrganization } =
  await import('@/features/campaigns/campaign-storage/organizations');
const { addSession } =
  await import('@/features/campaigns/campaign-storage/sessions');
const { joinCampaignByInviteCode } =
  await import('@/features/campaigns/campaign-storage/invites');
const { createStandaloneBattle } =
  await import('@/features/campaigns/campaign-storage/standalone-battles');
const { createHomebrewContent } =
  await import('@/features/homebrew/homebrew-storage-crud');
const { createSoundboardTrack, createSoundboardPreset } =
  await import('@/features/soundboard/soundboard-storage');
const { createSchedulingPoll } =
  await import('@/features/scheduling/scheduling-storage');

// ---------------------------------------------------------------------------
// Accounts
// ---------------------------------------------------------------------------
const QA_GM = {
  email: 'qa-gm@daggerheart-qa.invalid',
  password: 'QaSeed!2026gm',
};
const QA_P1 = {
  email: 'qa-player1@daggerheart-qa.invalid',
  password: 'QaSeed!2026p1',
};
const QA_P2 = {
  email: 'qa-player2@daggerheart-qa.invalid',
  password: 'QaSeed!2026p2',
};
const QA_LEGACY = { email: 'qa@daggerheart.local', password: 'QaTestPass123!' };

const CAMPAIGN_NAME = 'Witherwild — QA Demo Campaign';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
async function signIn(email: string, password: string): Promise<User> {
  await supabase.auth.signOut();
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });
  if (error || !data.user) {
    throw new Error(
      `sign-in failed for ${email}: ${error?.message ?? 'no user'}`
    );
  }
  console.log(`\n== ${email} (${data.user.id})`);
  return data.user;
}

async function deleteOwn(
  table: string,
  column: string,
  userId: string
): Promise<void> {
  const { error } = await supabase.from(table).delete().eq(column, userId);
  if (error) throw new Error(`cleanup ${table}: ${error.message}`);
}

async function cleanupOwnRows(userId: string, isGm: boolean): Promise<void> {
  await deleteOwn('characters', 'user_id', userId);
  await deleteOwn('homebrew_collections', 'owner_id', userId);
  await deleteOwn('homebrew_content', 'owner_id', userId);
  await deleteOwn('homebrew_stars', 'user_id', userId);
  await deleteOwn('soundboard_tracks', 'gm_id', userId);
  await deleteOwn('soundboard_presets', 'gm_id', userId);
  await deleteOwn('scheduling_polls', 'gm_id', userId);
  await deleteOwn('standalone_battles', 'owner_id', userId);
  await deleteOwn('rules_reading_progress', 'user_id', userId);
  if (isGm) {
    const { error } = await supabase
      .from('campaigns')
      .delete()
      .eq('gm_id', userId)
      .like('name', '%QA%');
    if (error) throw new Error(`cleanup campaigns: ${error.message}`);
  }
  console.log('  ✅ cleanup: own rows deleted');
}

interface CharacterSeed {
  name: string;
  pronouns: string;
  ancestry: string;
  community: string;
  calling: string;
  description: string;
  level: number;
  evasion: number;
  goldHandfuls: number;
}

async function seedCharacter(
  userId: string,
  seed: CharacterSeed
): Promise<{ id: string; name: string }> {
  const record = createDefaultCharacter(generateId());
  record.isNewCharacter = false;
  record.identity = {
    ...record.identity,
    name: seed.name,
    pronouns: seed.pronouns,
    ancestry: seed.ancestry,
    community: seed.community,
    calling: seed.calling,
    description: seed.description,
  };
  record.progression = { ...record.progression, currentLevel: seed.level };
  record.resources = {
    ...record.resources,
    evasion: seed.evasion,
    gold: {
      ...record.resources.gold,
      handfuls: seed.goldHandfuls,
    },
  };
  const row = mapCharacterToDbRow({ ...record, userId });
  const { error } = await supabase.from('characters').insert(row);
  if (error) throw new Error(`insert character ${seed.name}: ${error.message}`);
  console.log(
    `  ✅ character: ${seed.name} (lvl ${seed.level} ${seed.calling})`
  );
  return { id: record.id, name: seed.name };
}

// Campaign JSONB entities have many schema-defaulted fields; the storage
// helpers only spread + stamp ids, so seed the interesting fields and cast.
type NewNPC = Omit<CampaignNPC, 'id' | 'createdAt' | 'updatedAt'>;
type NewQuest = Omit<CampaignQuest, 'id' | 'createdAt' | 'updatedAt'>;
type NewLocation = Omit<CampaignLocation, 'id' | 'createdAt' | 'updatedAt'>;
type NewOrganization = Omit<
  CampaignOrganization,
  'id' | 'createdAt' | 'updatedAt'
>;
type NewSession = Omit<SessionNote, 'id' | 'createdAt' | 'updatedAt'>;

// ---------------------------------------------------------------------------
// GM seed
// ---------------------------------------------------------------------------
async function seedGm(): Promise<{ campaignId: string; inviteCode: string }> {
  const gm = await signIn(QA_GM.email, QA_GM.password);
  await cleanupOwnRows(gm.id, true);

  await seedCharacter(gm.id, {
    name: 'Bramble Thornewhisper',
    pronouns: 'they/them',
    ancestry: 'Fungril',
    community: 'Loreborne',
    calling: 'Druid',
    description:
      'A soft-spoken fungril druid who tends the Witherwild marshes and keeps the party alive more by stubbornness than skill.',
    level: 2,
    evasion: 10,
    goldHandfuls: 3,
  });

  const campaign = await createCampaign('witherwild', CAMPAIGN_NAME);
  console.log(`  ✅ campaign: ${campaign.name} (${campaign.id})`);
  if (!campaign.inviteCode) throw new Error('campaign has no invite code');
  await updateCampaign(campaign.id, { status: 'active' });

  await addNPC(campaign.id, {
    name: 'Marta Fenwick',
    titleRole: 'Hedge Witch of the Fanewick',
    disposition: 'friendly',
    role: 'ally',
    status: 'active',
    description:
      'An elderly human herbalist with a crow on her shoulder and a hut on stilts above the mire.',
    motivation: 'Wants the Withering stopped before it reaches her garden.',
    secrets: 'Knows the plague is spread by a corrupted treant, not by chance.',
  } as NewNPC);
  console.log('  ✅ npc: Marta Fenwick');

  await addNPC(campaign.id, {
    name: 'Captain Aldric Voss',
    titleRole: 'Watch-Captain of Haven',
    disposition: 'cautious',
    role: 'neutral',
    status: 'active',
    description:
      'A scarred ridgeborne veteran who runs the refugee checkpoints into Haven.',
    motivation: 'Keep Haven safe at any cost — even cruel ones.',
  } as NewNPC);
  console.log('  ✅ npc: Captain Aldric Voss');

  await addNPC(campaign.id, {
    name: 'The Pale Rootfather',
    titleRole: 'Corrupted Treant',
    disposition: 'hostile',
    role: 'villain',
    status: 'active',
    description:
      'A once-noble treant whose heartwood now bleeds grey sap; source of the Withering.',
    motivation: 'Spread the Withering so all the forest "shares his peace".',
    secrets: 'A shard of a fallen star is lodged in his heartwood.',
  } as NewNPC);
  console.log('  ✅ npc: The Pale Rootfather');

  await addQuest(campaign.id, {
    title: 'Trace the Grey Sap',
    status: 'active',
    type: 'main',
    priority: 'high',
    description:
      'Follow the withered waterways upstream to find what is poisoning the Fanewick.',
    objectives: [
      { id: generateId(), text: 'Map the withered creeks', completed: true },
      {
        id: generateId(),
        text: 'Confront the source at the old grove',
        completed: false,
      },
    ],
    rewards: ['2 Fear cleared', 'A bag of gold'],
  } as NewQuest);
  console.log('  ✅ quest: Trace the Grey Sap');

  await addQuest(campaign.id, {
    title: 'The Missing Fungal Tithe',
    status: 'available',
    type: 'side',
    priority: 'medium',
    description:
      'The fungril elders say the seasonal tithe caravan never arrived from the deep groves.',
  } as NewQuest);
  console.log('  ✅ quest: The Missing Fungal Tithe');

  await addLocation(campaign.id, {
    name: 'Haven',
    type: 'city',
    description:
      'The last walled city untouched by the Withering, swollen with refugees.',
    atmosphere: 'Woodsmoke, suspicion, and too many mouths to feed.',
    currentState: 'Checkpoints at every gate; tensions rising.',
  } as NewLocation);
  console.log('  ✅ location: Haven');

  await addLocation(campaign.id, {
    name: 'The Fanewick Mire',
    type: 'wilderness',
    description:
      'A vast reed-marsh where the grey sap first appeared, lit at night by ghost-lantern fungi.',
    atmosphere: 'Croaking silence; the insects are gone.',
  } as NewLocation);
  console.log('  ✅ location: The Fanewick Mire');

  await addOrganization(campaign.id, {
    name: 'The Verdant Concord',
    type: 'religious',
    description:
      'A loose circle of druids and wardens sworn to hold back the Withering.',
    goalsObjectives: 'Find the source of the corruption and burn it out.',
  } as NewOrganization);
  console.log('  ✅ organization: The Verdant Concord');

  await addSession(campaign.id, {
    sessionNumber: 1,
    title: 'Ashes at the Gate',
    date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    status: 'completed',
    summary:
      'The party escorted a refugee family through the checkpoint, earned Marta’s trust, and found grey sap on the creek banks.',
    keyHighlights: [
      'Kessa talked the checkpoint guard down without a roll',
      'First sighting of a withered stag',
    ],
  } as NewSession);
  console.log('  ✅ session: Ashes at the Gate');

  // Homebrew: 2 public, 1 draft, 1 private
  const publicAdversary = await createHomebrewContent({
    contentType: 'adversary',
    visibility: 'public',
    name: 'Bogrot Ogre',
    description:
      'A hulking ogre half-digested by the Withering, swinging a rotted tree trunk.',
    tags: ['witherwild', 'qa-demo'],
    content: {
      name: 'Bogrot Ogre',
      tier: '2',
      role: 'Bruiser',
      description:
        'Grey sap weeps from its cracked hide; each step sinks into the mire.',
      motivesAndTactics: 'Smash, grab, drag victims into the bog.',
      difficulty: 14,
      thresholds: { major: 9, severe: 17, massive: 26 },
      hp: 8,
      stress: 5,
      attack: {
        modifier: '+3',
        name: 'Rotted Trunk',
        range: 'Very Close',
        damage: '2d10+4 phy',
      },
      experiences: ['Bog Ambusher +2'],
      features: [
        'Relentless (2): Can be spotlighted up to two times per GM turn.',
      ],
    },
  });
  console.log(`  ✅ homebrew (public adversary): ${publicAdversary.name}`);

  await createHomebrewContent({
    contentType: 'domain_card',
    visibility: 'public',
    name: 'Thornlash',
    description:
      'A Bone-domain spell that whips the enemy with barbed, fast-growing brambles.',
    tags: ['bone', 'spell', 'qa-demo'],
    content: {
      name: 'Thornlash',
      level: 2,
      domain: 'Bone',
      type: 'Spell',
      recallCost: 1,
      description:
        'Make a Spellcast Roll against a target within Close range. On a success, brambles erupt for 2d6+2 physical damage and the target is Restrained until they break free with a successful Attack Roll.',
    },
  });
  console.log('  ✅ homebrew (public domain_card): Thornlash');

  await createHomebrewContent({
    contentType: 'adversary',
    visibility: 'draft',
    name: 'Mireling Swarm (WIP)',
    description: 'Draft: a skittering horde of drowned reed-things.',
    tags: ['witherwild', 'qa-demo'],
    content: {
      name: 'Mireling Swarm',
      tier: '1',
      role: 'Horde',
      description: 'A chittering mass of drowned reed-things.',
      motivesAndTactics: 'Swarm, drag down, scatter.',
      difficulty: 10,
      thresholds: { major: 5, severe: 10 },
      hp: 5,
      stress: 3,
      attack: {
        modifier: '-1',
        name: 'Clawing Mass',
        range: 'Very Close',
        damage: '1d6+1 phy',
      },
      experiences: [],
      features: [],
    },
  });
  console.log('  ✅ homebrew (draft): Mireling Swarm (WIP)');

  await createHomebrewContent({
    contentType: 'domain_card',
    visibility: 'private',
    name: 'Fensight (notes only)',
    description: 'Private scribbles for a scrying-through-mist ability.',
    tags: ['qa-demo'],
    content: {
      name: 'Fensight',
      level: 1,
      domain: 'Sage',
      type: 'Ability',
      recallCost: 0,
      description:
        'Spend a Hope to see through mist, fog, or murky water within Far range for one scene.',
    },
  });
  console.log('  ✅ homebrew (private): Fensight (notes only)');

  const { error: collectionError } = await supabase
    .from('homebrew_collections')
    .insert({
      owner_id: gm.id,
      name: 'QA Witherwild Bestiary',
      description: 'Creatures and cards for the QA demo campaign.',
    });
  if (collectionError) {
    throw new Error(`homebrew collection: ${collectionError.message}`);
  }
  console.log('  ✅ homebrew collection: QA Witherwild Bestiary');

  // Soundboard
  const trackRain = await createSoundboardTrack({
    name: 'Rain on the Mire',
    url: 'https://www.youtube.com/watch?v=mPZkdNFkNps',
    source: 'youtube',
    category: 'ambient',
    campaignId: campaign.id,
    tags: ['rain', 'marsh'],
    volume: 0.4,
    loop: true,
  });
  console.log('  ✅ soundboard track: Rain on the Mire');
  const trackBattle = await createSoundboardTrack({
    name: 'Tense Drums',
    url: 'https://www.youtube.com/watch?v=A48Qqpwk3ok',
    source: 'youtube',
    category: 'music',
    campaignId: campaign.id,
    tags: ['combat'],
    volume: 0.6,
    loop: true,
  });
  console.log('  ✅ soundboard track: Tense Drums');
  const trackRoar = await createSoundboardTrack({
    name: 'Ogre Roar',
    url: 'https://upload.wikimedia.org/wikipedia/commons/transcoded/c/c5/Lion_raring_more.ogg/Lion_raring_more.ogg.mp3',
    source: 'direct',
    category: 'sfx',
    campaignId: campaign.id,
    tags: ['monster'],
    volume: 0.8,
    loop: false,
  });
  console.log('  ✅ soundboard track: Ogre Roar');

  await createSoundboardPreset({
    name: 'Bog Ambush',
    description: 'Rain bed + tense drums, roar on standby.',
    campaignId: campaign.id,
    tracks: [
      { trackId: trackRain.id, volume: 0.4, loop: true },
      { trackId: trackBattle.id, volume: 0.55, loop: true },
      { trackId: trackRoar.id, volume: 0.8, loop: false },
    ],
  });
  console.log('  ✅ soundboard preset: Bog Ambush');

  // Scheduling poll — three evening slots over the next week
  const day = 24 * 60 * 60 * 1000;
  const slot = (daysOut: number, hour: number, label: string) => {
    const start = new Date(Date.now() + daysOut * day);
    start.setHours(hour, 0, 0, 0);
    const end = new Date(start.getTime() + 3 * 60 * 60 * 1000);
    return {
      startTime: start.toISOString(),
      endTime: end.toISOString(),
      label,
    };
  };
  await createSchedulingPoll({
    title: 'Session 2 — When works?',
    description: 'Picking the next Witherwild session. All times local.',
    quorum: 2,
    campaignId: campaign.id,
    slots: [
      slot(2, 19, 'Weeknight A'),
      slot(4, 19, 'Weeknight B'),
      slot(6, 13, 'Weekend afternoon'),
    ],
  });
  console.log('  ✅ scheduling poll: Session 2 (3 slots)');

  // Standalone battle
  await createStandaloneBattle({
    name: 'Goblin Ambush QA',
    characters: [],
    adversaries: [],
    environments: [],
    spotlight: null,
    spotlightHistory: [],
    spotlightHistoryTimeline: [],
    rollHistory: [],
    currentRound: 1,
    fearPool: 2,
    useMassiveThreshold: false,
    notes: 'QA seed: 3 goblins behind the fallen log on the north road.',
    status: 'planning',
  });
  console.log('  ✅ standalone battle: Goblin Ambush QA');

  // Rules reading progress (GM track)
  const gmReads: Array<[string, string]> = [
    ['gm-guide', 'gm-principles'],
    ['gm-guide', 'making-moves'],
    ['gm-guide', 'fear-economy'],
    ['adversaries-environments', 'stat-blocks'],
  ];
  for (const [pageId, sectionId] of gmReads) {
    await upsertRulesProgressEntry(gm.id, 'gm', pageId, sectionId, Date.now());
  }
  console.log(`  ✅ rules progress: ${gmReads.length} gm entries`);

  return { campaignId: campaign.id, inviteCode: campaign.inviteCode };
}

// ---------------------------------------------------------------------------
// Player seeds
// ---------------------------------------------------------------------------
async function seedPlayer1(inviteCode: string): Promise<void> {
  const p1 = await signIn(QA_P1.email, QA_P1.password);
  await cleanupOwnRows(p1.id, false);

  const kessa = await seedCharacter(p1.id, {
    name: 'Kessa Vane',
    pronouns: 'she/her',
    ancestry: 'Faun',
    community: 'Orderborne',
    calling: 'Rogue',
    description:
      'A quick-talking faun syndicate runner who smuggles medicine past the Haven checkpoints.',
    level: 2,
    evasion: 12,
    goldHandfuls: 5,
  });
  await seedCharacter(p1.id, {
    name: 'Old Tommar Reed',
    pronouns: 'he/him',
    ancestry: 'Human',
    community: 'Ridgeborne',
    calling: 'Guardian',
    description:
      'A retired watchman who came out of retirement when the grey sap reached his village.',
    level: 1,
    evasion: 9,
    goldHandfuls: 1,
  });

  await joinCampaignByInviteCode({
    inviteCode,
    playerName: 'QA Player One',
    characterId: kessa.id,
    characterName: kessa.name,
  });
  console.log('  ✅ joined campaign via invite (Kessa Vane)');

  // Star the GM's public adversary (readable to all authenticated users)
  const { data: publicItems, error: starLookupError } = await supabase
    .from('homebrew_content')
    .select('id, name')
    .eq('visibility', 'public')
    .eq('name', 'Bogrot Ogre')
    .limit(1);
  if (starLookupError) throw new Error(starLookupError.message);
  const bogrot = publicItems?.[0];
  if (!bogrot) throw new Error('public Bogrot Ogre not found for starring');
  const { error: starError } = await supabase
    .from('homebrew_stars')
    .insert({ homebrew_id: bogrot.id, user_id: p1.id });
  if (starError) throw new Error(`star homebrew: ${starError.message}`);
  console.log('  ✅ starred public homebrew: Bogrot Ogre');

  const p1Reads: Array<[string, string]> = [
    ['core-mechanics', 'flow'],
    ['core-mechanics', 'duality'],
    ['core-mechanics', 'action-rolls'],
    ['combat', 'attacks'],
    ['character-creation', 'session-zero'],
  ];
  for (const [pageId, sectionId] of p1Reads) {
    await upsertRulesProgressEntry(
      p1.id,
      'player',
      pageId,
      sectionId,
      Date.now()
    );
  }
  console.log(`  ✅ rules progress: ${p1Reads.length} player entries`);
}

async function seedPlayer2(inviteCode: string): Promise<void> {
  const p2 = await signIn(QA_P2.email, QA_P2.password);
  await cleanupOwnRows(p2.id, false);

  const marlow = await seedCharacter(p2.id, {
    name: 'Sister Marlow',
    pronouns: 'she/her',
    ancestry: 'Clank',
    community: 'Loreborne',
    calling: 'Seraph',
    description:
      'A soft-voiced clank seraph of the Verdant Concord, built for war, sworn to healing.',
    level: 2,
    evasion: 10,
    goldHandfuls: 2,
  });

  await joinCampaignByInviteCode({
    inviteCode,
    playerName: 'QA Player Two',
    characterId: marlow.id,
    characterName: marlow.name,
  });
  console.log('  ✅ joined campaign via invite (Sister Marlow)');
}

async function seedLegacyQa(inviteCode: string): Promise<void> {
  const qa = await signIn(QA_LEGACY.email, QA_LEGACY.password);
  await deleteOwn('characters', 'user_id', qa.id);
  console.log('  ✅ cleanup: own characters deleted');

  const smoke = await seedCharacter(qa.id, {
    name: 'QA Smoke Test',
    pronouns: 'they/them',
    ancestry: 'Elf',
    community: 'Wanderborne',
    calling: 'Wizard',
    description:
      'Reusable browser-QA character for scripts/qa/* — safe to mutate.',
    level: 1,
    evasion: 10,
    goldHandfuls: 2,
  });

  await joinCampaignByInviteCode({
    inviteCode,
    playerName: 'QA Smoke',
    characterId: smoke.id,
    characterName: smoke.name,
  });
  console.log('  ✅ joined campaign via invite (QA Smoke Test)');
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------
try {
  console.log('Seeding QA demo data…');
  const { inviteCode } = await seedGm();
  await seedPlayer1(inviteCode);
  await seedPlayer2(inviteCode);
  await seedLegacyQa(inviteCode);
  await supabase.auth.signOut();
  console.log('\n🌱 QA seed complete.');
} catch (error) {
  console.error(
    `\n💥 QA seed failed: ${error instanceof Error ? error.message : String(error)}`
  );
  process.exit(1);
}
