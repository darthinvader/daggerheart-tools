#!/usr/bin/env node
/**
 * Live API + RLS security QA against the linked Supabase project.
 *
 * Verifies the consolidated migration stack (000_reset -> 003_policies):
 *   - anon role cannot read/write private user data
 *   - public homebrew visibility rules (anon + non-owner)
 *   - cross-user isolation (user B cannot touch user A's rows)
 *   - WITH CHECK enforcement (cannot forge user_id/owner_id)
 *   - storage bucket policies (public read, authenticated write)
 *   - homebrew revision history RLS (public content history world-readable)
 *
 * Requires .env: VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY.
 * Authenticated tests sign in as the QA user (QA_EMAIL/QA_PASSWORD or
 * VITE_DEV_AUTH_EMAIL/VITE_DEV_AUTH_PASSWORD). Cross-user tests sign up a
 * throwaway user; they are skipped if email confirmation is enforced.
 *
 * Run: node scripts/qa/security-rls-qa.mjs
 */
import { createClient } from '@supabase/supabase-js';

import { loadDotEnv } from '../load-dotenv.mjs';

loadDotEnv();

const url = process.env.VITE_SUPABASE_URL;
const anonKey = process.env.VITE_SUPABASE_ANON_KEY;
if (!url || !anonKey) {
  console.error('Missing VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY in .env');
  process.exit(1);
}

const results = [];
function check(name, pass, detail = '') {
  results.push({ name, pass });
  console.log(`${pass ? '  ✓' : '  ✗ FAIL'} ${name}${detail ? ` — ${detail}` : ''}`);
}

const newAnonClient = () =>
  createClient(url, anonKey, { auth: { persistSession: false } });

/** Tables that must never expose rows to anonymous callers. */
const PRIVATE_TABLES = [
  'characters',
  'campaigns',
  'standalone_battles',
  'rules_reading_progress',
  'soundboard_tracks',
  'soundboard_presets',
  'group_checks',
  'group_check_rolls',
  'scheduling_polls',
  'homebrew_collections',
  'homebrew_collection_items',
  'homebrew_comments',
  // homebrew_stars is NOT in this list: its SELECT policy
  // (can_view_homebrew_content) intentionally lets anon see stars on PUBLIC
  // homebrew, so a zero-row probe breaks once seeded public content is
  // starred. It gets a dedicated property-based check below instead.
  'homebrew_collaborators',
  'homebrew_character_links',
  'campaign_npcs',
  'campaign_quests',
  'campaign_sessions',
  'campaign_locations',
  'campaign_organizations',
];

async function expectEmpty(client, table) {
  const { data, error } = await client.from(table).select('*').limit(5);
  check(
    `anon SELECT ${table} → no rows`,
    !error && Array.isArray(data) && data.length === 0,
    error ? `error: ${error.message}` : `${data?.length} rows`
  );
}

const anon = newAnonClient();

// ---------------------------------------------------------------------------
console.log('\n[1] Anonymous read denial (private tables)');
// ---------------------------------------------------------------------------
for (const table of PRIVATE_TABLES) {
  await expectEmpty(anon, table);
}

// homebrew_stars: anon must never see stars on non-public content (stars on
// public homebrew are visible by design — see 003_policies.sql).
{
  const { data: stars, error: starsErr } = await anon
    .from('homebrew_stars')
    .select('homebrew_id');
  const { data: publicHb } = await anon
    .from('homebrew_content')
    .select('id')
    .eq('visibility', 'public');
  const publicIds = new Set((publicHb ?? []).map(r => r.id));
  const leaked = (stars ?? []).filter(s => !publicIds.has(s.homebrew_id));
  check(
    'anon SELECT homebrew_stars → only stars on public content',
    !starsErr && leaked.length === 0,
    starsErr
      ? `error: ${starsErr.message}`
      : `${leaked.length} star(s) on non-public content`
  );
}

// ---------------------------------------------------------------------------
console.log('\n[2] Anonymous write denial');
// ---------------------------------------------------------------------------
{
  const { error } = await anon
    .from('characters')
    .insert({ user_id: crypto.randomUUID() });
  check('anon INSERT characters → rejected', Boolean(error), error?.message);

  const { error: hbErr } = await anon.from('homebrew_content').insert({
    owner_id: crypto.randomUUID(),
    content_type: 'adversary',
    name: 'anon-forged',
  });
  check('anon INSERT homebrew_content → rejected', Boolean(hbErr), hbErr?.message);
}

// ---------------------------------------------------------------------------
console.log('\n[3] Storage bucket policies');
// ---------------------------------------------------------------------------
{
  // 1x1 PNG — bucket only allows image/* and audio/* mime types, so use a
  // permitted type: rejection here must come from auth, not the mime filter.
  const png = new Blob(
    [Uint8Array.from(atob('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=='), c => c.charCodeAt(0))],
    { type: 'image/png' }
  );
  const { error } = await anon.storage
    .from('game-assets')
    .upload(`qa/anon-${Date.now()}.png`, png, { contentType: 'image/png' });
  check('anon storage upload → rejected', Boolean(error), error?.message);

  const { error: listErr } = await anon.storage.from('game-assets').list();
  check('anon storage list (public bucket) → allowed', !listErr, listErr?.message);
}

// ---------------------------------------------------------------------------
console.log('\n[4] Authenticated user A (QA login) — seed rows');
// ---------------------------------------------------------------------------
const email =
  process.env.QA_EMAIL?.trim() ||
  process.env.VITE_DEV_AUTH_EMAIL?.trim() ||
  'qa@daggerheart.local';
const password =
  process.env.QA_PASSWORD ||
  process.env.VITE_DEV_AUTH_PASSWORD ||
  'QaTestPass123!';

const clientA = newAnonClient();
const { data: authA, error: authAErr } = await clientA.auth.signInWithPassword(
  { email, password }
);
if (authAErr || !authA.session) {
  console.error(`\nCannot sign in as QA user (${email}): ${authAErr?.message}`);
  console.error('Authenticated + cross-user tests cannot run.');
  summarize(1);
}
const userA = authA.user.id;
console.log(`  signed in as ${email} (${userA})`);

const seed = { characterId: null, campaignId: null, homebrewId: null };

{
  const { data, error } = await clientA
    .from('characters')
    .insert({ user_id: userA })
    .select('id')
    .single();
  seed.characterId = data?.id ?? null;
  check('A INSERT own character', !error && Boolean(seed.characterId), error?.message);

  const { data: camp, error: campErr } = await clientA
    .from('campaigns')
    .insert({ gm_id: userA, name: 'RLS QA campaign' })
    .select('id')
    .single();
  seed.campaignId = camp?.id ?? null;
  check('A INSERT own campaign', !campErr && Boolean(seed.campaignId), campErr?.message);

  const { data: hb, error: hbErr } = await clientA
    .from('homebrew_content')
    .insert({
      owner_id: userA,
      content_type: 'adversary',
      name: 'RLS QA private adversary',
      visibility: 'private',
      content: {},
    })
    .select('id')
    .single();
  seed.homebrewId = hb?.id ?? null;
  check('A INSERT private homebrew', !hbErr && Boolean(seed.homebrewId), hbErr?.message);

  const { error: progErr } = await clientA
    .from('rules_reading_progress')
    .upsert({
      user_id: userA,
      track: 'player',
      page_id: 'rls-qa',
      section_id: 'rls-qa',
    });
  check('A UPSERT rules_reading_progress', !progErr, progErr?.message);

  const png = new Blob(
    [Uint8Array.from(atob('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=='), c => c.charCodeAt(0))],
    { type: 'image/png' }
  );
  seed.uploadPath = `qa/userA-${Date.now()}.png`;
  const { error: upErr } = await clientA.storage
    .from('game-assets')
    .upload(seed.uploadPath, png, { contentType: 'image/png' });
  check('A storage upload (authenticated) → allowed', !upErr, upErr?.message);
}

// ---------------------------------------------------------------------------
console.log('\n[5] Anon visibility of seeded rows');
// ---------------------------------------------------------------------------
{
  const { data } = await anon
    .from('homebrew_content')
    .select('id, visibility')
    .eq('id', seed.homebrewId ?? '');
  check(
    'anon cannot see A’s private homebrew',
    Array.isArray(data) && data.length === 0
  );

  const { data: chars } = await anon
    .from('characters')
    .select('id')
    .eq('id', seed.characterId ?? '');
  check('anon cannot see A’s character', Array.isArray(chars) && chars.length === 0);
}

// ---------------------------------------------------------------------------
console.log('\n[6] Cross-user isolation (user B)');
// ---------------------------------------------------------------------------
const clientB = newAnonClient();
// User B is a throwaway confirmed account created out-of-band via the
// Management API (hosted projects enforce email confirmation, so signUp
// yields no session here). See .planning/db-reset/grants-and-userB.sql.
const emailB =
  process.env.QA_B_EMAIL?.trim() || 'rls-qa-b@daggerheart-qa.invalid';
const passwordB = process.env.QA_B_PASSWORD || 'RlsQaB!2026x';
const { data: authB, error: authBErr } = await clientB.auth.signInWithPassword(
  { email: emailB, password: passwordB }
);

if (authBErr || !authB.session) {
  console.log(`  (skipped — cannot sign in user B: ${authBErr?.message})`);
} else {
  const userB = authB.user.id;
  console.log(`  signed in as throwaway user B (${userB})`);

  const { data: chars } = await clientB.from('characters').select('id');
  check(
    'B SELECT characters → cannot see A’s rows',
    Array.isArray(chars) && !chars.some(r => r.id === seed.characterId)
  );

  const { data: upd, error: updErr } = await clientB
    .from('characters')
    .update({ identity: { name: 'pwned' } })
    .eq('id', seed.characterId ?? '')
    .select('id');
  check(
    'B UPDATE A’s character → no effect',
    !updErr && Array.isArray(upd) && upd.length === 0
  );

  const { data: del, error: delErr } = await clientB
    .from('characters')
    .delete()
    .eq('id', seed.characterId ?? '')
    .select('id');
  check(
    'B DELETE A’s character → no effect',
    !delErr && Array.isArray(del) && del.length === 0
  );

  const { error: forgeErr } = await clientB
    .from('characters')
    .insert({ user_id: userA });
  check(
    'B INSERT character with user_id=A → rejected (WITH CHECK)',
    Boolean(forgeErr),
    forgeErr?.message
  );

  const { data: camps } = await clientB.from('campaigns').select('id');
  check(
    'B SELECT campaigns → cannot see A’s campaign',
    Array.isArray(camps) && !camps.some(r => r.id === seed.campaignId)
  );

  const { data: hb } = await clientB
    .from('homebrew_content')
    .select('id')
    .eq('id', seed.homebrewId ?? '');
  check(
    'B cannot see A’s private homebrew',
    Array.isArray(hb) && hb.length === 0
  );

  const { data: prog } = await clientB
    .from('rules_reading_progress')
    .select('user_id');
  check(
    'B SELECT rules_reading_progress → cannot see A’s rows',
    Array.isArray(prog) && !prog.some(r => r.user_id === userA)
  );

  const { error: forgeHbErr } = await clientB
    .from('homebrew_content')
    .insert({
      owner_id: userA,
      content_type: 'adversary',
      name: 'forged-owner',
    });
  check(
    'B INSERT homebrew with owner_id=A → rejected',
    Boolean(forgeHbErr),
    forgeHbErr?.message
  );

  await clientB.auth.signOut();
}

// ---------------------------------------------------------------------------
console.log('\n[7] Public homebrew visibility + revision history');
// ---------------------------------------------------------------------------
{
  const { error } = await clientA
    .from('homebrew_content')
    .update({ visibility: 'public', description: 'released' })
    .eq('id', seed.homebrewId ?? '');
  check('A publishes homebrew (visibility=public)', !error, error?.message);

  const { data: anonHb } = await anon
    .from('homebrew_content')
    .select('id, visibility')
    .eq('id', seed.homebrewId ?? '');
  check(
    'anon CAN see public homebrew',
    Array.isArray(anonHb) && anonHb.length === 1
  );

  // The publish UPDATE above should have recorded a revision via trigger.
  const { data: revs } = await anon
    .from('homebrew_revisions')
    .select('id')
    .eq('homebrew_id', seed.homebrewId ?? '');
  check(
    'anon CAN read revision history of public content',
    Array.isArray(revs) && revs.length >= 1,
    `${revs?.length ?? 0} revisions`
  );

  const { error: anonRevIns } = await anon
    .from('homebrew_revisions')
    .insert({
      homebrew_id: seed.homebrewId,
      created_by: crypto.randomUUID(),
      snapshot: {},
    });
  check(
    'anon INSERT homebrew_revisions → rejected',
    Boolean(anonRevIns),
    anonRevIns?.message
  );
}

// ---------------------------------------------------------------------------
console.log('\n[8] Cleanup (delete seeded rows as A)');
// ---------------------------------------------------------------------------
{
  const { error: e1 } = await clientA
    .from('homebrew_content')
    .delete()
    .eq('id', seed.homebrewId ?? '');
  check('A DELETE own homebrew', !e1, e1?.message);

  const { error: e2 } = await clientA
    .from('campaigns')
    .delete()
    .eq('id', seed.campaignId ?? '');
  check('A DELETE own campaign', !e2, e2?.message);

  const { error: e3 } = await clientA
    .from('characters')
    .delete()
    .eq('id', seed.characterId ?? '');
  check('A DELETE own character', !e3, e3?.message);

  await clientA
    .from('rules_reading_progress')
    .delete()
    .eq('user_id', userA)
    .eq('page_id', 'rls-qa');

  if (seed.uploadPath) {
    await clientA.storage.from('game-assets').remove([seed.uploadPath]);
  }

  await clientA.auth.signOut();
}

function summarize(code) {
  const failed = results.filter(r => !r.pass);
  console.log(
    `\n${failed.length === 0 ? '✅ ALL PASS' : '❌ FAILURES'} — ${results.length - failed.length}/${results.length} checks passed`
  );
  if (failed.length > 0) {
    for (const f of failed) console.log(`  ✗ ${f.name}`);
  }
  process.exit(failed.length === 0 ? code : 1);
}

summarize(0);
