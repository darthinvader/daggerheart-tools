-- Campaign JSONB richness check for the QA demo campaign
SELECT
  name,
  status,
  invite_code,
  jsonb_array_length(players) AS players,
  (SELECT string_agg(p->>'characterName', ', ') FROM jsonb_array_elements(players) p) AS player_characters,
  jsonb_array_length(npcs) AS npcs,
  jsonb_array_length(quests) AS quests,
  jsonb_array_length(locations) AS locations,
  jsonb_array_length(organizations) AS organizations,
  jsonb_array_length(sessions) AS sessions
FROM campaigns
WHERE name LIKE '%QA%' AND deleted_at IS NULL;
