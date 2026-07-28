-- Row-count proof for QA seed (run via scripts/supabase-management-query.mjs)
WITH qa_users AS (
  SELECT id, email FROM auth.users
  WHERE email IN (
    'qa-gm@daggerheart-qa.invalid',
    'qa-player1@daggerheart-qa.invalid',
    'qa-player2@daggerheart-qa.invalid',
    'qa@daggerheart.local'
  )
)
SELECT u.email, t.table_name, t.row_count
FROM qa_users u
CROSS JOIN LATERAL (
  VALUES
    ('characters', (SELECT count(*) FROM characters WHERE user_id = u.id)),
    ('campaigns (as gm)', (SELECT count(*) FROM campaigns WHERE gm_id = u.id)),
    ('homebrew_content', (SELECT count(*) FROM homebrew_content WHERE owner_id = u.id)),
    ('homebrew_collections', (SELECT count(*) FROM homebrew_collections WHERE owner_id = u.id)),
    ('homebrew_stars', (SELECT count(*) FROM homebrew_stars WHERE user_id = u.id)),
    ('soundboard_tracks', (SELECT count(*) FROM soundboard_tracks WHERE gm_id = u.id)),
    ('soundboard_presets', (SELECT count(*) FROM soundboard_presets WHERE gm_id = u.id)),
    ('scheduling_polls', (SELECT count(*) FROM scheduling_polls WHERE gm_id = u.id)),
    ('standalone_battles', (SELECT count(*) FROM standalone_battles WHERE owner_id = u.id)),
    ('rules_reading_progress', (SELECT count(*) FROM rules_reading_progress WHERE user_id = u.id))
) AS t(table_name, row_count)
WHERE t.row_count > 0
ORDER BY u.email, t.table_name;
