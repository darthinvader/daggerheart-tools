import { useCallback, useState } from 'react';

import {
  computeCombatGridContentRows,
  computeCombatGridPixelHeight,
  getCombatGridGapSpacingFromPx,
} from '@/lib/character-sheet/combat-grid-prefs';
import type { SheetGridLayout } from '@/lib/character-sheet/section-grid/layout';

import type { GmToolDefinition } from './filter-tools';
import {
  buildGmToolSectionLayout,
  buildGmToolUnifiedLayout,
  gmToolPanelId,
  normalizeGmToolSectionLayout,
} from './table-tools-grid-registry';

const STORAGE_KEY = 'gm-table-tools-grid:v4';

type GmGridPrefsStore = { layout?: SheetGridLayout };

function readStore(): GmGridPrefsStore {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as GmGridPrefsStore;
  } catch {
    return {};
  }
}

function writeLayout(layout: SheetGridLayout) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ layout }));
  } catch {
    /* ignore */
  }
}

function defaultLayoutFor(tools: readonly GmToolDefinition[]): SheetGridLayout {
  return tools.length > 4
    ? buildGmToolUnifiedLayout(tools)
    : buildGmToolSectionLayout(tools);
}

/**
 * Fixed px per grid row for the table-tools canvas. CombatGrid otherwise
 * derives row height from the container height, so the host must be sized
 * with this exact row size (via estimateGmSectionGridHeight) or panels end
 * up stretched far beyond their content.
 */
export const GM_TABLE_TOOLS_ROW_PX = 6;

/**
 * Grid gap for the table-tools canvas. Deliberately tighter than the sheet
 * default (8px): react-grid-layout adds the margin between every row inside
 * a panel, so at 8px the gap dominates panel height and leaves content
 * floating in empty space.
 */
export const GM_TABLE_TOOLS_GAP_PX = 4;

/** Host height so the whole layout canvas fits without an inner scroll. */
export function estimateGmSectionGridHeight(layout: SheetGridLayout): number {
  const contentRows = computeCombatGridContentRows(layout);
  const { margin } = getCombatGridGapSpacingFromPx(
    GM_TABLE_TOOLS_GAP_PX,
    GM_TABLE_TOOLS_GAP_PX
  );
  const canvas = computeCombatGridPixelHeight(
    contentRows,
    GM_TABLE_TOOLS_ROW_PX,
    margin[1],
    0
  );
  // +8 accounts for the host's own vertical padding (0.25rem rule).
  return Math.max(420, canvas + 8);
}

export function useGmSectionGridLayout(
  _sectionKey: 'all',
  tools: readonly GmToolDefinition[]
) {
  const [layout, setLayout] = useState<SheetGridLayout>(() =>
    normalizeGmToolSectionLayout(readStore().layout, tools)
  );

  // Re-normalize when the tool set changes (render-time state adjustment).
  const [prevTools, setPrevTools] = useState(tools);
  if (prevTools !== tools) {
    setPrevTools(tools);
    setLayout(prev => normalizeGmToolSectionLayout(prev, tools));
  }

  const onLayoutChange = useCallback(
    (next: SheetGridLayout) => {
      const normalized = normalizeGmToolSectionLayout(next, tools);
      setLayout(normalized);
      writeLayout(normalized);
    },
    [tools]
  );

  const panelIds = tools.map(tool => gmToolPanelId(tool.name));

  return {
    layout,
    onLayoutChange,
    panelIds,
    defaultLayout: defaultLayoutFor(tools),
  };
}
