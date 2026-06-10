-- Upgrade characters.quick_view combat grid preferences:
-- - Migrate combatGridLayout from legacy 12-col to 24-col storage (double coords when max extent <= 12)
-- - Backfill combatGridDensity, combatGridShelved, combatGridPanelAccents, combatGridPanelChrome defaults
-- - Migrate combatGridPanelAccents into combatGridPanelChrome.accent entries

CREATE OR REPLACE FUNCTION migrate_combat_grid_layout_to_24(layout jsonb)
RETURNS jsonb
LANGUAGE plpgsql
IMMUTABLE
AS $$
DECLARE
  item jsonb;
  max_extent int := 0;
  needs_double boolean := false;
  result jsonb := '[]'::jsonb;
  migrated jsonb;
BEGIN
  IF layout IS NULL OR jsonb_typeof(layout) <> 'array' OR jsonb_array_length(layout) = 0 THEN
    RETURN layout;
  END IF;

  FOR item IN SELECT value FROM jsonb_array_elements(layout)
  LOOP
    max_extent := GREATEST(
      max_extent,
      COALESCE((item->>'x')::int, 0) + COALESCE((item->>'w')::int, 1)
    );
  END LOOP;

  needs_double := max_extent <= 12;

  FOR item IN SELECT value FROM jsonb_array_elements(layout)
  LOOP
    IF needs_double THEN
      migrated := item
        || jsonb_build_object(
          'x', COALESCE((item->>'x')::int, 0) * 2,
          'y', COALESCE((item->>'y')::int, 0) * 2,
          'w', GREATEST(1, COALESCE((item->>'w')::int, 1) * 2),
          'h', GREATEST(1, COALESCE((item->>'h')::int, 1) * 2)
        );

      IF item ? 'minW' THEN
        migrated := migrated || jsonb_build_object(
          'minW',
          GREATEST(1, COALESCE((item->>'minW')::int, 1) * 2)
        );
      END IF;

      IF item ? 'minH' THEN
        migrated := migrated || jsonb_build_object(
          'minH',
          GREATEST(1, COALESCE((item->>'minH')::int, 1) * 2)
        );
      END IF;
    ELSE
      migrated := item;
    END IF;

    result := result || jsonb_build_array(migrated);
  END LOOP;

  RETURN result;
END;
$$;

CREATE OR REPLACE FUNCTION migrate_combat_grid_panel_chrome(qv jsonb)
RETURNS jsonb
LANGUAGE plpgsql
IMMUTABLE
AS $$
DECLARE
  chrome jsonb := COALESCE(qv->'combatGridPanelChrome', '{}'::jsonb);
  accents jsonb := COALESCE(qv->'combatGridPanelAccents', '{}'::jsonb);
  panel_id text;
  accent_value text;
  existing jsonb;
BEGIN
  IF jsonb_typeof(accents) <> 'object' THEN
    RETURN chrome;
  END IF;

  FOR panel_id, accent_value IN
    SELECT key, value #>> '{}' FROM jsonb_each(accents)
  LOOP
    IF accent_value IS NULL OR accent_value = 'default' THEN
      CONTINUE;
    END IF;

    existing := COALESCE(chrome->panel_id, '{}'::jsonb);
    IF NOT (existing ? 'accent') THEN
      chrome := jsonb_set(
        chrome,
        ARRAY[panel_id],
        existing || jsonb_build_object('accent', accent_value),
        true
      );
    END IF;
  END LOOP;

  RETURN chrome;
END;
$$;

CREATE OR REPLACE FUNCTION upgrade_quick_view_combat_grid(qv jsonb)
RETURNS jsonb
LANGUAGE plpgsql
IMMUTABLE
AS $$
DECLARE
  upgraded jsonb := COALESCE(qv, '{}'::jsonb);
BEGIN
  IF upgraded ? 'combatGridLayout' THEN
    upgraded := jsonb_set(
      upgraded,
      '{combatGridLayout}',
      migrate_combat_grid_layout_to_24(upgraded->'combatGridLayout'),
      true
    );
  END IF;

  IF NOT (upgraded ? 'combatGridDensity') THEN
    upgraded := upgraded || jsonb_build_object('combatGridDensity', 'coarse');
  END IF;

  IF NOT (upgraded ? 'combatGridShelved') THEN
    upgraded := upgraded || jsonb_build_object('combatGridShelved', '[]'::jsonb);
  END IF;

  IF NOT (upgraded ? 'combatGridPanelAccents') THEN
    upgraded := upgraded || jsonb_build_object('combatGridPanelAccents', '{}'::jsonb);
  END IF;

  upgraded := jsonb_set(
    upgraded,
    '{combatGridPanelChrome}',
    migrate_combat_grid_panel_chrome(upgraded),
    true
  );

  RETURN upgraded;
END;
$$;

UPDATE characters
SET quick_view = upgrade_quick_view_combat_grid(quick_view)
WHERE quick_view IS NOT NULL;

COMMENT ON FUNCTION migrate_combat_grid_layout_to_24(jsonb) IS
  'Doubles combat grid layout coordinates when stored in legacy 12-column space.';

COMMENT ON FUNCTION upgrade_quick_view_combat_grid(jsonb) IS
  'One-shot upgrade for characters.quick_view combat grid prefs (layout 24-col, chrome defaults).';
