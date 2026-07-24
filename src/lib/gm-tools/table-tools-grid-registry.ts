import {
  normalizeSectionGridLayout,
  type SheetGridLayout,
} from '@/lib/character-sheet/section-grid/layout';
import type {
  GmToolDefinition,
  GmToolLayout,
  GmToolSectionId,
} from './filter-tools';
import { GM_TOOL_SECTION_ORDER } from './filter-tools';

const LAYOUT_FOOTPRINT: Record<GmToolLayout, { w: number; h: number }> = {
  compact: { w: 25, h: 20 },
  standard: { w: 33, h: 24 },
  wide: { w: 50, h: 26 },
  full: { w: 100, h: 30 },
};

/** Stable panel id for react-grid-layout — matches GmToolCard `id` slugs where set. */
export function gmToolPanelId(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

const MIN_PANEL = { minW: 1, minH: 1 } as const;

/** Tighter defaults per section — mirrors character-sheet registry layouts. */
const PRESET_LAYOUTS = new Map<string, SheetGridLayout>([
  [
    'gm-principles|session-prep-checklist|quick-notes',
    [
      { i: 'gm-principles', x: 0, y: 0, w: 55, h: 30, ...MIN_PANEL },
      { i: 'session-prep-checklist', x: 55, y: 0, w: 45, h: 30, ...MIN_PANEL },
      { i: 'quick-notes', x: 0, y: 30, w: 100, h: 28, ...MIN_PANEL },
    ],
  ],
  [
    'gm-principles|battle-tracker|session-prep-checklist|quick-notes',
    [
      { i: 'gm-principles', x: 0, y: 0, w: 50, h: 28, ...MIN_PANEL },
      { i: 'battle-tracker', x: 50, y: 0, w: 50, h: 28, ...MIN_PANEL },
      { i: 'session-prep-checklist', x: 0, y: 28, w: 50, h: 30, ...MIN_PANEL },
      { i: 'quick-notes', x: 50, y: 28, w: 50, h: 30, ...MIN_PANEL },
    ],
  ],
  [
    'countdown-clocks|player-spotlight|action-roll-resolver',
    [
      { i: 'countdown-clocks', x: 0, y: 0, w: 34, h: 16, ...MIN_PANEL },
      { i: 'player-spotlight', x: 34, y: 0, w: 33, h: 16, ...MIN_PANEL },
      { i: 'action-roll-resolver', x: 67, y: 0, w: 33, h: 30, ...MIN_PANEL },
    ],
  ],
  [
    'random-generators|improv-helper|loot-generator',
    [
      { i: 'random-generators', x: 0, y: 0, w: 100, h: 16, ...MIN_PANEL },
      { i: 'improv-helper', x: 0, y: 16, w: 50, h: 12, ...MIN_PANEL },
      { i: 'loot-generator', x: 50, y: 16, w: 50, h: 12, ...MIN_PANEL },
    ],
  ],
  [
    'quick-reference|conditions-reference|scene-type-guidance|gm-moves-cheat-sheet|adversary-tiers',
    [
      { i: 'quick-reference', x: 0, y: 0, w: 50, h: 28, ...MIN_PANEL },
      { i: 'conditions-reference', x: 50, y: 0, w: 50, h: 28, ...MIN_PANEL },
      { i: 'scene-type-guidance', x: 0, y: 28, w: 34, h: 26, ...MIN_PANEL },
      { i: 'gm-moves-cheat-sheet', x: 34, y: 28, w: 33, h: 26, ...MIN_PANEL },
      { i: 'adversary-tiers', x: 67, y: 28, w: 33, h: 26, ...MIN_PANEL },
    ],
  ],
]);

export function buildGmToolUnifiedLayout(
  tools: readonly GmToolDefinition[]
): SheetGridLayout {
  const bySection = new Map<GmToolSectionId, GmToolDefinition[]>();
  for (const tool of tools) {
    const list = bySection.get(tool.section) ?? [];
    list.push(tool);
    bySection.set(tool.section, list);
  }

  const unified: SheetGridLayout = [];
  let yOffset = 0;

  for (const sectionId of GM_TOOL_SECTION_ORDER) {
    const sectionTools = bySection.get(sectionId);
    if (!sectionTools?.length) continue;

    const sectionLayout = buildGmToolSectionLayout(sectionTools);
    const sectionHeight = Math.max(
      0,
      ...sectionLayout.map(item => item.y + item.h)
    );

    for (const item of sectionLayout) {
      unified.push({ ...item, y: item.y + yOffset });
    }
    yOffset += sectionHeight + 4;
  }

  return unified.length > 0 ? unified : buildGmToolSectionLayout(tools);
}

export function buildGmToolSectionLayout(
  tools: readonly GmToolDefinition[]
): SheetGridLayout {
  const ids = tools.map(tool => gmToolPanelId(tool.name));
  const preset = PRESET_LAYOUTS.get(ids.join('|'));
  if (preset) {
    return preset.filter(item => ids.includes(item.i));
  }

  const layout: SheetGridLayout = [];
  let cursorX = 0;
  let cursorY = 0;
  let rowHeight = 0;

  for (const tool of tools) {
    const id = gmToolPanelId(tool.name);
    const footprint = LAYOUT_FOOTPRINT[tool.layout ?? 'standard'];

    if (footprint.w >= 100) {
      if (cursorX > 0) {
        cursorY += rowHeight;
        cursorX = 0;
        rowHeight = 0;
      }
      layout.push({
        i: id,
        x: 0,
        y: cursorY,
        w: 100,
        h: footprint.h,
        minW: 1,
        minH: 1,
      });
      cursorY += footprint.h;
      continue;
    }

    if (cursorX + footprint.w > 100) {
      cursorY += rowHeight;
      cursorX = 0;
      rowHeight = 0;
    }

    layout.push({
      i: id,
      x: cursorX,
      y: cursorY,
      w: footprint.w,
      h: footprint.h,
      minW: 1,
      minH: 1,
    });
    cursorX += footprint.w;
    rowHeight = Math.max(rowHeight, footprint.h);

    if (cursorX >= 100) {
      cursorY += rowHeight;
      cursorX = 0;
      rowHeight = 0;
    }
  }

  return layout;
}

export function gmToolPanelLabels(
  tools: readonly GmToolDefinition[]
): Record<string, string> {
  return Object.fromEntries(
    tools.map(tool => [gmToolPanelId(tool.name), tool.name])
  );
}

export function normalizeGmToolSectionLayout(
  stored: SheetGridLayout | undefined,
  tools: readonly GmToolDefinition[]
): SheetGridLayout {
  const panelIds = tools.map(tool => gmToolPanelId(tool.name));
  const defaultLayout =
    tools.length > 4
      ? buildGmToolUnifiedLayout(tools)
      : buildGmToolSectionLayout(tools);
  return normalizeSectionGridLayout(stored, panelIds, defaultLayout);
}
