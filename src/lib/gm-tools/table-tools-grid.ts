import type { GmToolLayout, GmToolSectionId } from './filter-tools';

/** Section chrome — mirrors character-sheet grid section accents. */
export const GM_TABLE_TOOLS_SECTION_ACCENTS: Record<GmToolSectionId, string> = {
  prep: 'oklch(0.75 0.14 75)',
  table: 'oklch(0.62 0.18 295)',
  generators: 'oklch(0.68 0.16 25)',
  reference: 'oklch(0.62 0.14 250)',
};

export const GM_TABLE_TOOLS_SECTION_HINTS: Record<GmToolSectionId, string> = {
  prep: 'Before session — principles, checklist, and battle prep.',
  table: 'At the table — clocks, rolls, spotlight, and live play.',
  generators: 'Improv — random tables, loot, and on-the-fly ideas.',
  reference: 'SRD-aligned quick lookups while you run the game.',
};

export const GM_TOOL_LAYOUT_CLASS: Record<GmToolLayout, string> = {
  compact: 'gm-tool-subsection-cell--compact',
  standard: 'gm-tool-subsection-cell--standard',
  wide: 'gm-tool-subsection-cell--wide',
  full: 'gm-tool-subsection-cell--full',
};
