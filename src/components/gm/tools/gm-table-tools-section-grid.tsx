import { type ReactNode, useMemo } from 'react';

import { GmToolSurfaceContext } from '@/components/campaign-detail/gm-tools/gm-tool-surface-context';
import { CombatGrid } from '@/components/character-sheet/sections/combat-grid';
import { CombatPanel } from '@/components/character-sheet/sections/combat-panel-ui';
import type { GmToolDefinition } from '@/lib/gm-tools/filter-tools';
import {
  estimateGmSectionGridHeight,
  GM_TABLE_TOOLS_GAP_PX,
  GM_TABLE_TOOLS_ROW_PX,
  useGmSectionGridLayout,
} from '@/lib/gm-tools/table-tools-grid-prefs';
import {
  gmToolPanelId,
  gmToolPanelLabels,
} from '@/lib/gm-tools/table-tools-grid-registry';

export function GmTableToolsSectionGrid({
  tools,
  renderTool,
}: {
  tools: GmToolDefinition[];
  renderTool: (name: string) => ReactNode;
}) {
  const { layout, onLayoutChange, panelIds } = useGmSectionGridLayout(
    'all',
    tools
  );

  const visiblePanels = useMemo(() => new Set(panelIds), [panelIds]);

  const panels = useMemo(() => {
    const map: Record<string, ReactNode> = {};
    for (const tool of tools) {
      const id = gmToolPanelId(tool.name);
      map[id] = (
        <CombatPanel className="gm-tool-combat-panel min-h-0">
          {renderTool(tool.name)}
        </CombatPanel>
      );
    }
    return map;
  }, [renderTool, tools]);

  const panelLabels = useMemo(() => gmToolPanelLabels(tools), [tools]);

  const gridHeight = useMemo(
    () => estimateGmSectionGridHeight(layout),
    [layout]
  );

  return (
    <GmToolSurfaceContext value="grid">
      <div
        className="gm-table-tools-unified-grid combat-grid-surface"
        style={{ minHeight: gridHeight }}
      >
        <CombatGrid
          gridVariant="section"
          layout={layout}
          onLayoutChange={onLayoutChange}
          visiblePanels={visiblePanels}
          panels={panels}
          panelLabels={panelLabels}
          showLabels
          panelScroll
          gapXPx={GM_TABLE_TOOLS_GAP_PX}
          gapYPx={GM_TABLE_TOOLS_GAP_PX}
          fixedRowHeightPx={GM_TABLE_TOOLS_ROW_PX}
          className="gm-table-tools-combat-grid"
        />
      </div>
    </GmToolSurfaceContext>
  );
}
