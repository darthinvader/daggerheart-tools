-- Optimistic locking for character sync (offline outbox flush).
ALTER TABLE characters
  ADD COLUMN IF NOT EXISTS client_revision INTEGER NOT NULL DEFAULT 0;

COMMENT ON COLUMN characters.client_revision IS
  'Incremented on each successful update; used for offline sync conflict detection.';

CREATE OR REPLACE FUNCTION bump_character_client_revision()
RETURNS TRIGGER AS $$
BEGIN
  NEW.client_revision = COALESCE(OLD.client_revision, 0) + 1;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS characters_bump_client_revision ON characters;
CREATE TRIGGER characters_bump_client_revision
  BEFORE UPDATE ON characters
  FOR EACH ROW
  EXECUTE FUNCTION bump_character_client_revision();
