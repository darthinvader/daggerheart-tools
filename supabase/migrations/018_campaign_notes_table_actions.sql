-- Campaign notes (GM-facing) and custom table action shortcuts on characters
ALTER TABLE characters ADD COLUMN IF NOT EXISTS campaign_notes TEXT NOT NULL DEFAULT '';
ALTER TABLE characters ADD COLUMN IF NOT EXISTS table_actions JSONB NOT NULL DEFAULT '[]'::jsonb;
