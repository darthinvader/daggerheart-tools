import { Search } from 'lucide-react';
import type { ReactNode } from 'react';
import { useCallback, useMemo, useState } from 'react';

import { GmPlayStrip } from '@/components/gm/tools/gm-play-strip';
import { GmTableToolsSectionGrid } from '@/components/gm/tools/gm-table-tools-section-grid';
import { Input } from '@/components/ui/input';
import {
  filterGmTools,
  GM_TOOL_DEFINITIONS,
  GM_TOOL_SECTION_LABELS,
  GM_TOOL_SECTIONS,
  type GmToolLayout,
  type GmToolSectionId,
  groupGmToolsBySection,
} from '@/lib/gm-tools/filter-tools';
import { cn } from '@/lib/utils';
import { ActionRollResolverCard } from './action-roll-resolver-card';
import { AdversaryTiersCard } from './adversary-tiers-card';
import { BattleTrackerCard } from './battle-tracker-card';
import { ChecklistCard } from './checklist-card';
import { ConditionsReferenceCard } from './conditions-reference-card';
import { RANDOM_NPC_NAMES } from './constants';
import { CountdownClocksCard } from './countdown-clocks-card';
import { DiceRollerCard } from './dice-roller-card';
import { TYPE_LABELS } from './generator-config';
import { GmMovesCheatCard } from './gm-moves-cheat-card';
import { GmPrinciplesCard } from './gm-principles-card';
import { ImprovHelperCard } from './improv-helper-card';
import { LootGeneratorLauncher } from './loot-generator-launcher';
import { PlayerSpotlightCard } from './player-spotlight-card';
import { QuickNotesCard } from './quick-notes-card';
import { QuickReferenceCard } from './quick-reference-card';
import { RandomGeneratorsCard } from './random-generators-card';
import { SceneTypeGuidanceCard } from './scene-type-guidance-card';
import { SessionTimerCard } from './session-timer-card';
import type {
  GMToolsPanelProps,
  RandomResult,
  RandomResultType,
} from './types';

const TOOL_RENDERERS: Record<
  string,
  (ctx: GMToolsPanelProps & ToolRenderContext) => ReactNode
> = {
  'GM Principles': () => <GmPrinciplesCard key="principles" />,
  'Session Timer': () => <SessionTimerCard key="timer" />,
  'Dice Roller': () => <DiceRollerCard key="dice" />,
  'Countdown Clocks': () => <CountdownClocksCard key="countdown" />,
  'Improv Helper': () => <ImprovHelperCard key="improv" />,
  'Quick Reference': () => <QuickReferenceCard key="quickref" />,
  'Conditions Reference': () => <ConditionsReferenceCard key="conditions" />,
  'Scene Type Guidance': () => <SceneTypeGuidanceCard key="scene" />,
  'GM Moves Cheat Sheet': () => <GmMovesCheatCard key="moves" />,
  'Adversary Tiers': () => <AdversaryTiersCard key="adversary" />,
  'Quick Notes': () => <QuickNotesCard key="notes" />,
  'Loot Generator': () => <LootGeneratorLauncher key="loot" />,
};

type ToolRenderContext = {
  randomResult: RandomResult | null;
  adding: boolean;
  onRoll: (list: string[], type: RandomResultType) => string;
  onAddAndGo: () => Promise<void>;
  getTypeLabel: (type: RandomResultType) => string;
  newChecklistItem: string;
  setNewChecklistItem: (v: string) => void;
};

function renderTool(
  name: string,
  props: GMToolsPanelProps,
  ctx: ToolRenderContext
) {
  const custom = TOOL_RENDERERS[name];
  if (custom) return custom({ ...props, ...ctx });

  switch (name) {
    case 'Battle Tracker':
      return (
        <BattleTrackerCard
          key="battle"
          campaignId={props.campaignId}
          battles={props.battles}
          onDeleteBattle={props.onDeleteBattle}
        />
      );
    case 'Random Generators':
      return (
        <RandomGeneratorsCard
          key="random"
          randomResult={ctx.randomResult}
          adding={ctx.adding}
          onRoll={ctx.onRoll}
          onAddAndGo={ctx.onAddAndGo}
          getTypeLabel={ctx.getTypeLabel}
        />
      );
    case 'Player Spotlight':
      return (
        <PlayerSpotlightCard key="spotlight" players={props.playerNames} />
      );
    case 'Action Roll Resolver':
      return <ActionRollResolverCard key="action" />;
    case 'Session Prep Checklist':
      return (
        <ChecklistCard
          key="checklist"
          checklistItems={props.checklistItems}
          newChecklistItem={ctx.newChecklistItem}
          onNewChecklistItemChange={ctx.setNewChecklistItem}
          onChecklistChange={props.onChecklistChange}
        />
      );
    default:
      return null;
  }
}

function GmToolsSectionHeader({ label }: { label: string }) {
  return <h3 className="gm-tools-section__title mb-1.5 first:mt-0">{label}</h3>;
}

const LAYOUT_CLASS: Record<GmToolLayout, string> = {
  compact: 'gm-tool-cell--compact',
  standard: 'gm-tool-cell--standard',
  wide: 'gm-tool-cell--wide',
  full: 'gm-tool-cell--full',
};

function GmToolCell({ name, children }: { name: string; children: ReactNode }) {
  const def = GM_TOOL_DEFINITIONS.find(t => t.name === name);
  const layout = def?.layout ?? 'standard';
  return (
    <div className={cn('gm-tool-cell min-w-0', LAYOUT_CLASS[layout])}>
      {children}
    </div>
  );
}

function GmToolsMasonry({
  tools,
  renderTool,
}: {
  tools: typeof GM_TOOL_DEFINITIONS;
  renderTool: (name: string) => ReactNode;
}) {
  return (
    <div className="gm-tools-masonry">
      {tools.map(def => (
        <GmToolCell key={def.name} name={def.name}>
          {renderTool(def.name)}
        </GmToolCell>
      ))}
    </div>
  );
}

interface GmToolsMastheadProps {
  toolFilter: string;
  onToolFilterChange: (value: string) => void;
  activeSection: GmToolSectionId | 'all';
  onSectionChange: (section: GmToolSectionId | 'all') => void;
  isWorkspace: boolean;
}

function GmToolsMasthead({
  toolFilter,
  onToolFilterChange,
  activeSection,
  onSectionChange,
  isWorkspace,
}: GmToolsMastheadProps) {
  return (
    <div
      className={cn(
        'gm-tools-panel__masthead shrink-0 space-y-2',
        isWorkspace && 'px-3 py-2 sm:px-4 lg:px-5'
      )}
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="relative min-w-0 flex-1">
          <Search className="text-muted-foreground absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2" />
          <Input
            value={toolFilter}
            onChange={e => onToolFilterChange(e.target.value)}
            placeholder="Filter tools…"
            className="bg-muted/30 h-8 border-0 pl-8 text-sm shadow-none"
            aria-label="Filter GM tools"
          />
        </div>
        <div className="flex flex-wrap gap-1">
          {GM_TOOL_SECTIONS.map(section => (
            <button
              key={section.id}
              type="button"
              onClick={() => onSectionChange(section.id)}
              className={cn(
                'rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors',
                activeSection === section.id
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted/50 text-muted-foreground hover:bg-muted'
              )}
            >
              {section.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

interface GmToolsGridBodyProps {
  filtered: typeof GM_TOOL_DEFINITIONS;
  grouped: ReturnType<typeof groupGmToolsBySection>;
  showGrouped: boolean;
  useSectionGrid: boolean;
  renderTool: (name: string) => ReactNode;
}

function GmToolsGridBody({
  filtered,
  grouped,
  showGrouped,
  useSectionGrid,
  renderTool,
}: GmToolsGridBodyProps) {
  if (filtered.length === 0) {
    return (
      <p className="text-muted-foreground py-10 text-center text-sm">
        No tools match your filter.
      </p>
    );
  }
  if (useSectionGrid) {
    return <GmTableToolsSectionGrid tools={filtered} renderTool={renderTool} />;
  }
  if (showGrouped) {
    return (
      <div className="space-y-4">
        {grouped.map(({ section, tools }) => (
          <section key={section}>
            <GmToolsSectionHeader label={GM_TOOL_SECTION_LABELS[section]} />
            <GmToolsMasonry tools={tools} renderTool={renderTool} />
          </section>
        ))}
      </div>
    );
  }
  return <GmToolsMasonry tools={filtered} renderTool={renderTool} />;
}

interface RandomResultHandlers {
  onAddNPC: GMToolsPanelProps['onAddNPC'];
  onAddLocation: GMToolsPanelProps['onAddLocation'];
  onAddQuest: GMToolsPanelProps['onAddQuest'];
}

async function commitRandomResult(
  { type, value }: RandomResult,
  { onAddNPC, onAddLocation, onAddQuest }: RandomResultHandlers
) {
  if (type === 'location' || type === 'setting' || type === 'tavern') {
    await onAddLocation(value);
    return;
  }
  if (type === 'quest' || type === 'questHook') {
    await onAddQuest(value);
    return;
  }
  if (type === 'npc') {
    await onAddNPC(value);
    return;
  }
  if (type === 'trait' || type === 'motivation') {
    const randomName =
      RANDOM_NPC_NAMES[Math.floor(Math.random() * RANDOM_NPC_NAMES.length)];
    const extra =
      type === 'trait' ? { personality: value } : { motivation: value };
    await onAddNPC(randomName, extra);
  }
}

export function GMToolsPanel({
  campaignId,
  battles,
  playerNames,
  onAddNPC,
  onAddLocation,
  onAddQuest,
  checklistItems,
  onChecklistChange,
  onDeleteBattle,
  variant = 'embedded',
  layoutMode = 'masonry',
}: GMToolsPanelProps) {
  const [randomResult, setRandomResult] = useState<RandomResult | null>(null);
  const [adding, setAdding] = useState(false);
  const [newChecklistItem, setNewChecklistItem] = useState('');
  const [toolFilter, setToolFilter] = useState('');
  const [activeSection, setActiveSection] = useState<GmToolSectionId | 'all'>(
    'all'
  );

  const rollRandom = useCallback((list: string[], type: RandomResultType) => {
    const result = list[Math.floor(Math.random() * list.length)];
    setRandomResult({ value: result, type });
    return result;
  }, []);

  const handleAddAndGo = useCallback(async () => {
    if (!randomResult || adding) return;
    setAdding(true);
    try {
      await commitRandomResult(randomResult, {
        onAddNPC,
        onAddLocation,
        onAddQuest,
      });
      setRandomResult(null);
    } finally {
      setAdding(false);
    }
  }, [adding, onAddLocation, onAddNPC, onAddQuest, randomResult]);

  const getTypeLabel = (type: RandomResultType): string =>
    TYPE_LABELS[type] ?? type;

  const panelProps: GMToolsPanelProps = {
    campaignId,
    battles,
    playerNames,
    onAddNPC,
    onAddLocation,
    onAddQuest,
    checklistItems,
    onChecklistChange,
    onDeleteBattle,
    variant,
  };

  const ctx: ToolRenderContext = {
    randomResult,
    adding,
    onRoll: rollRandom,
    onAddAndGo: async () => {
      await handleAddAndGo();
    },
    getTypeLabel,
    newChecklistItem,
    setNewChecklistItem,
  };

  const isWorkspace = variant === 'workspace';
  const useSectionGrid = isWorkspace && layoutMode === 'section-grid';

  const baseTools = useMemo(
    () =>
      GM_TOOL_DEFINITIONS.filter(
        tool => !(isWorkspace && !campaignId && tool.name === 'Battle Tracker')
      ),
    [campaignId, isWorkspace]
  );

  const filtered = useMemo(() => {
    const list = filterGmTools(baseTools, toolFilter, activeSection);
    if (isWorkspace && activeSection === 'all' && !toolFilter.trim()) {
      return list.filter(tool => !tool.playStrip);
    }
    return list;
  }, [activeSection, baseTools, isWorkspace, toolFilter]);

  const grouped = useMemo(() => groupGmToolsBySection(filtered), [filtered]);

  const showGrouped =
    activeSection === 'all' && !toolFilter.trim() && grouped.length > 0;

  const renderToolNode = (name: string) => renderTool(name, panelProps, ctx);

  return (
    <div
      className={cn(
        'gm-tools-panel flex min-h-0 flex-1 flex-col',
        isWorkspace && 'gm-tools-panel--workspace',
        useSectionGrid && 'gm-tools-panel--section-grid'
      )}
    >
      <GmToolsMasthead
        toolFilter={toolFilter}
        onToolFilterChange={setToolFilter}
        activeSection={activeSection}
        onSectionChange={setActiveSection}
        isWorkspace={isWorkspace}
      />

      <div
        className={cn(
          'gm-tools-panel__grid min-h-0 flex-1',
          isWorkspace ? 'px-3 py-2 sm:px-4 lg:px-5' : 'overflow-y-auto pt-1.5',
          useSectionGrid && 'gm-tools-panel__grid--section-grid overflow-y-auto'
        )}
      >
        {isWorkspace ? <GmPlayStrip /> : null}

        <GmToolsGridBody
          filtered={filtered}
          grouped={grouped}
          showGrouped={showGrouped}
          useSectionGrid={useSectionGrid}
          renderTool={renderToolNode}
        />
      </div>
    </div>
  );
}
