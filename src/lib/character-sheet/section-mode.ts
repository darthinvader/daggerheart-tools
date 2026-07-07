import type { CharacterSectionId } from './sections';

/** Sheet section context — build-time maintenance vs at-table play. */
export type SheetSectionMode = 'build' | 'play';

/**
 * Explicit edit surface — replaces ambiguous play/build for policy checks.
 *
 * - combat / rest — direct controls only, no edit links or build modals
 * - build-inline — fields visible in section; section content is the editor
 * - build-modal — unavoidable pickers (equipment catalog, card picker, level-up)
 * - readonly — view only
 */
export type EditSurface =
  | 'combat'
  | 'rest'
  | 'build-inline'
  | 'build-modal'
  | 'readonly';

export interface SheetDisplayModeProps {
  /** At-table: direct controls only */
  playMode?: boolean;
  /** Between-sessions maintenance: full editors in section */
  buildMode?: boolean;
}

export interface EditSurfaceContext extends SheetDisplayModeProps {
  readOnly?: boolean;
  sectionId?: CharacterSectionId;
}

const COMBAT_SECTION_IDS = new Set<CharacterSectionId>(['combat', 'quick']);
const REST_SECTION_IDS = new Set<CharacterSectionId>(['rest']);

export function resolveEditSurface(ctx: EditSurfaceContext): EditSurface {
  if (ctx.readOnly) return 'readonly';
  if (ctx.sectionId) {
    if (COMBAT_SECTION_IDS.has(ctx.sectionId)) return 'combat';
    if (REST_SECTION_IDS.has(ctx.sectionId)) return 'rest';
  }
  if (ctx.playMode) return 'combat';
  if (ctx.buildMode) return 'build-inline';
  return 'build-inline';
}

export function resolveDisplayMode(
  props: SheetDisplayModeProps,
  defaultMode: SheetSectionMode = 'build'
): SheetSectionMode {
  if (props.playMode) return 'play';
  if (props.buildMode) return 'build';
  return defaultMode;
}

/** Combat: current vitals only; build: max vitals and all resource fields. */
export function allowsDirectCounter(
  surface: EditSurface,
  field: 'current' | 'max' = 'current'
): boolean {
  if (surface === 'readonly' || surface === 'rest') return false;
  if (surface === 'combat') return field === 'current';
  return true;
}

/** Combat: features, equipment, cards, and conditions — toggle only. */
export function allowsToggleOnly(surface: EditSurface): boolean {
  return surface === 'combat';
}

/** Combat: trait marks and duality rolls — not score edits. */
export function allowsTraitMarks(surface: EditSurface): boolean {
  return surface === 'combat';
}

export function allowsTraitScoreEdit(surface: EditSurface): boolean {
  return surface === 'build-inline' || surface === 'build-modal';
}

export function allowsEditModalForSurface(surface: EditSurface): boolean {
  return surface === 'build-inline' || surface === 'build-modal';
}

/** Sidebar replaces per-panel edit links — never show footer/inline section links. */
export function showsSectionEditLink(_surface: EditSurface): boolean {
  return false;
}

export function allowsEditModal(
  props: SheetDisplayModeProps & {
    readOnly?: boolean;
    sectionId?: CharacterSectionId;
  }
): boolean {
  return allowsEditModalForSurface(resolveEditSurface(props));
}

export interface SheetEditPlacementContext extends SheetDisplayModeProps {
  readOnly?: boolean;
  hideHeader?: boolean;
  compact?: boolean;
  sectionId?: CharacterSectionId;
  /** Parent supplied `onChange` — required for any edit affordance */
  canChange?: boolean;
}

export function showsHeaderEditButton(ctx: SheetEditPlacementContext): boolean {
  return (
    allowsEditModal(ctx) && !ctx.hideHeader && !ctx.compact && !!ctx.canChange
  );
}

/**
 * Inline edit button — deprecated for play/combat surfaces.
 * Build-inline sections render editors directly; modals use header triggers.
 */
export function showsInlineEditButton(ctx: SheetEditPlacementContext): boolean {
  if (ctx.readOnly || ctx.compact || !ctx.canChange) return false;
  // Embedded studio panels hide the section title but still need modal pickers.
  if (ctx.hideHeader && allowsEditModal(ctx)) return true;
  const surface = resolveEditSurface(ctx);
  if (
    surface === 'combat' ||
    surface === 'rest' ||
    surface === 'readonly' ||
    surface === 'build-inline'
  ) {
    return false;
  }
  return false;
}
