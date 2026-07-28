-- ============================================================================
-- RESET - Complete Database Reset
-- ============================================================================
-- WARNING: This will delete ALL data and schema objects in the public schema!
-- Run this ONLY on development databases.
--
-- After this script, apply the consolidated migrations in order:
--   001_schema.sql -> 002_functions.sql -> 003_policies.sql
-- ============================================================================

-- Drop and recreate the public schema (removes every table, function,
-- trigger, type, and view in one shot; also detaches tables from the
-- supabase_realtime publication).
DROP SCHEMA public CASCADE;
CREATE SCHEMA public;

-- Restore Supabase default schema grants
GRANT ALL ON SCHEMA public TO postgres;
GRANT USAGE ON SCHEMA public TO anon;
GRANT USAGE ON SCHEMA public TO authenticated;
GRANT USAGE ON SCHEMA public TO service_role;

-- Clear migration history if the tracking table exists
DO $$
BEGIN
  IF to_regclass('supabase_migrations.schema_migrations') IS NOT NULL THEN
    DELETE FROM supabase_migrations.schema_migrations;
  END IF;
END $$;

-- Remove the legacy dice-box-assets storage bucket (replaced by game-assets
-- in 003_policies.sql). Best-effort: Supabase's storage.protect_delete()
-- trigger blocks direct SQL deletes from storage tables on hosted projects,
-- so failures here must never abort the reset.
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_namespace WHERE nspname = 'storage') THEN
    BEGIN
      DELETE FROM storage.objects WHERE bucket_id = 'dice-box-assets';
      DELETE FROM storage.buckets WHERE id = 'dice-box-assets';
    EXCEPTION WHEN OTHERS THEN
      RAISE NOTICE 'Skipping dice-box-assets cleanup: %', SQLERRM;
    END;
  END IF;
END $$;

-- ============================================================================
-- Database is now empty. Run 001_schema.sql next.
-- ============================================================================
