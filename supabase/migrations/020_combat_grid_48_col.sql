-- Upgrade combatGridLayout in quick_view from 24-col to 48-col canonical storage.

CREATE OR REPLACE FUNCTION migrate_combat_grid_layout_to_48(layout jsonb)
RETURNS jsonb
LANGUAGE plpgsql
IMMUTABLE
AS $$
DECLARE
  item jsonb;
  max_extent int := 0;
  factor int := 1;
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
    factor := 4;
  ELSIF max_extent <= 24 THEN
    factor := 2;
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
        'x', COALESCE((item->>'x')::int, 0) * factor,
        'y', COALESCE((item->>'y')::int, 0) * factor,
        'w', GREATEST(1, COALESCE((item->>'w')::int, 1) * factor),
        'h', GREATEST(1, COALESCE((item->>'h')::int, 1) * factor)
      );

    IF item ? 'minW' THEN
      migrated := migrated || jsonb_build_object(
        'minW',
        GREATEST(1, COALESCE((item->>'minW')::int, 1) * factor)
      );
    END IF;

    IF item ? 'minH' THEN
      migrated := migrated || jsonb_build_object(
        'minH',
        GREATEST(1, COALESCE((item->>'minH')::int, 1) * factor)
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
    migrate_combat_grid_layout_to_48(quick_view->'combatGridLayout')
  )
  || CASE
    WHEN quick_view ? 'combatGridFreeLayout' THEN '{}'::jsonb
    ELSE jsonb_build_object('combatGridFreeLayout', false)
  END
WHERE quick_view ? 'combatGridLayout'
  AND jsonb_typeof(quick_view->'combatGridLayout') = 'array'
  AND jsonb_array_length(quick_view->'combatGridLayout') > 0;
