/** Sheet section context — build-time maintenance vs at-table play. */
export type SheetSectionMode = 'build' | 'play';

export interface SheetDisplayModeProps {
  /** At-table: inline controls; maintenance edit via inline button */
  playMode?: boolean;
  /** Between-sessions maintenance: full editors in section header */
  buildMode?: boolean;
}

/** Resolve play vs build from explicit props (defaults to build). */
export function resolveDisplayMode(
  props: SheetDisplayModeProps,
  defaultMode: SheetSectionMode = 'build'
): SheetSectionMode {
  if (props.playMode) return 'play';
  if (props.buildMode) return 'build';
  return defaultMode;
}

/** Map legacy `mode` prop to play/build flags. */
export function modeToDisplayProps(
  mode: SheetSectionMode
): SheetDisplayModeProps {
  return mode === 'play' ? { playMode: true } : { buildMode: true };
}

/** Whether a display should expose its full edit modal / picker. */
export function allowsEditModal(
  props: SheetDisplayModeProps & { readOnly?: boolean }
): boolean {
  const mode = resolveDisplayMode(props);
  return !props.readOnly && mode === 'build';
}

export interface SheetEditPlacementContext extends SheetDisplayModeProps {
  readOnly?: boolean;
  hideHeader?: boolean;
  compact?: boolean;
  /** Parent supplied `onChange` — required for any edit affordance */
  canChange?: boolean;
}

/** Header edit trigger — build mode with visible section title. */
export function showsHeaderEditButton(ctx: SheetEditPlacementContext): boolean {
  return (
    allowsEditModal(ctx) && !ctx.hideHeader && !ctx.compact && !!ctx.canChange
  );
}

/**
 * Inline maintenance edit — play mode or nested build blocks (hideHeader).
 * Opens the full editor without leaving the at-table flow.
 */
export function showsInlineEditButton(ctx: SheetEditPlacementContext): boolean {
  if (ctx.readOnly || ctx.compact || !ctx.canChange) return false;
  const mode = resolveDisplayMode(ctx);
  if (mode === 'play') return true;
  return Boolean(ctx.hideHeader) && allowsEditModal(ctx);
}
