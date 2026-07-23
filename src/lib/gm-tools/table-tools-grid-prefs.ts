import { useCallback, useState } from 'react';

import { computeCombatGridContentRows } from '@/lib/character-sheet/combat-grid-prefs';
import type { SheetGridLayout } from '@/lib/character-sheet/section-grid/layout';

import type { GmToolDefinition } from './filter-tools';
import {
  buildGmToolSectionLayout,
  buildGmToolUnifiedLayout,
  gmToolPanelId,
  normalizeGmToolSectionLayout,
} from './table-tools-grid-registry';

const STORAGE_KEY = 'gm-table-tools-grid:v3';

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

/** Min host height for react-grid-layout row measurement. */
export function estimateGmSectionGridHeight(layout: SheetGridLayout): number {
  const contentRows = computeCombatGridContentRows(layout);
  const rowPx = 6;
  const padding = 48;
  return Math.max(420, contentRows * rowPx + padding);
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
