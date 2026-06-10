-- Upgrade combatGridLayout in quick_view from 48-col to 100-col canonical storage.

CREATE OR REPLACE FUNCTION migrate_combat_grid_layout_to_100(layout jsonb)
RETURNS jsonb
LANGUAGE plpgsql
IMMUTABLE
AS $$
DECLARE
  item jsonb;
  max_extent int := 0;
  factor numeric := 1;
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

  IF max_extent <= 12 THEN
    factor := 100.0 / 12.0;
  ELSIF max_extent <= 24 THEN
    factor := 100.0 / 24.0;
  ELSIF max_extent <= 48 THEN
    factor := 100.0 / 48.0;
  ELSE
    factor := 1;
  END IF;

  IF factor = 1 THEN
    RETURN layout;
  END IF;

  FOR item IN SELECT value FROM jsonb_array_elements(layout)
  LOOP
    migrated := item
      || jsonb_build_object(
        'x', ROUND(COALESCE((item->>'x')::numeric, 0) * factor)::int,
        'y', ROUND(COALESCE((item->>'y')::numeric, 0) * factor)::int,
        'w', GREATEST(1, ROUND(COALESCE((item->>'w')::numeric, 1) * factor)::int),
        'h', GREATEST(1, ROUND(COALESCE((item->>'h')::numeric, 1) * factor)::int)
      );

    IF item ? 'minW' THEN
      migrated := migrated || jsonb_build_object(
        'minW',
        GREATEST(1, ROUND(COALESCE((item->>'minW')::numeric, 1) * factor)::int)
      );
    END IF;

    IF item ? 'minH' THEN
      migrated := migrated || jsonb_build_object(
        'minH',
        GREATEST(1, ROUND(COALESCE((item->>'minH')::numeric, 1) * factor)::int)
      );
    END IF;

    result := result || jsonb_build_array(migrated);
  END LOOP;

  RETURN result;
END;
$$;

UPDATE characters
SET quick_view = quick_view
  || jsonb_build_object(
    'combatGridLayout',
    migrate_combat_grid_layout_to_100(quick_view->'combatGridLayout')
  )
WHERE quick_view ? 'combatGridLayout'
  AND jsonb_typeof(quick_view->'combatGridLayout') = 'array'
  AND jsonb_array_length(quick_view->'combatGridLayout') > 0;
