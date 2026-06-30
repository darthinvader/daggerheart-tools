-- Phase D: device + HLC metadata for conflict messaging and diagnostics.
ALTER TABLE characters
  ADD COLUMN IF NOT EXISTS sync_metadata JSONB NOT NULL DEFAULT '{}'::jsonb;

COMMENT ON COLUMN characters.sync_metadata IS
  'Last-write metadata: { hlc: { wallTime, logical, deviceId }, deviceLabel, editedAt }';
