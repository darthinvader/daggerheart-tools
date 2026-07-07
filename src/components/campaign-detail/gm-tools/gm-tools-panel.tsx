import { Search } from 'lucide-react';
import type { ReactNode } from 'react';
import { useCallback, useState } from 'react';

import LootGenerator from '@/components/loot-generator/loot-generator';
import { Input } from '@/components/ui/input';
import {
  filterGmTools,
  GM_TOOL_DEFINITIONS,
  GM_TOOL_SECTIONS,
  type GmToolSectionId,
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
import { GmTipOfTheDay, SafetyToolsReminder } from './gm-header';
import { GmMovesCheatCard } from './gm-moves-cheat-card';
import { GmPrinciplesCard } from './gm-principles-card';
import { ImprovHelperCard } from './improv-helper-card';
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
  'Loot Generator': () => <LootGenerator key="loot" />,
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
      const { type, value } = randomResult;

      if (type === 'location' || type === 'setting' || type === 'tavern') {
        await onAddLocation(value);
      } else if (type === 'quest' || type === 'questHook') {
        await onAddQuest(value);
      } else if (type === 'npc') {
        await onAddNPC(value);
      } else if (type === 'trait' || type === 'motivation') {
        const randomName =
          RANDOM_NPC_NAMES[Math.floor(Math.random() * RANDOM_NPC_NAMES.length)];
        const extra =
          type === 'trait' ? { personality: value } : { motivation: value };
        await onAddNPC(randomName, extra);
      }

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

  const filtered = filterGmTools(
    GM_TOOL_DEFINITIONS.filter(
      tool => !(isWorkspace && !campaignId && tool.name === 'Battle Tracker')
    ),
    toolFilter,
    activeSection
  );

  return (
    <div
      className={cn(
        'gm-tools-panel flex min-h-0 flex-1 flex-col',
        isWorkspace && 'gm-tools-panel--workspace'
      )}
    >
      <div
        className={cn(
          'gm-tools-panel__masthead space-y-3',
          isWorkspace &&
            'border-border/60 bg-muted/10 border-b px-4 py-4 lg:px-8'
        )}
      >
        <div className="grid gap-3 lg:grid-cols-2">
          <SafetyToolsReminder />
          <GmTipOfTheDay />
        </div>

        <div className="gm-tools-panel__filter flex flex-col gap-3 p-3 sm:flex-row sm:items-center lg:px-0">
          <div className="relative min-w-0 flex-1">
            <Search className="text-muted-foreground absolute top-1/2 left-2.5 size-4 -translate-y-1/2" />
            <Input
              value={toolFilter}
              onChange={e => setToolFilter(e.target.value)}
              placeholder="Filter tools…"
              className="bg-background h-9 pl-9 text-sm"
              aria-label="Filter GM tools"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {GM_TOOL_SECTIONS.map(section => (
              <button
                key={section.id}
                type="button"
                onClick={() => setActiveSection(section.id)}
                className={cn(
                  'rounded-full px-2.5 py-1 text-xs font-medium transition-colors',
                  activeSection === section.id
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                )}
              >
                {section.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div
        className={cn(
          'gm-tools-panel__grid min-h-0 flex-1 overflow-y-auto',
          isWorkspace ? 'px-4 py-5 lg:px-8' : 'pt-2'
        )}
      >
        {filtered.length === 0 ? (
          <p className="text-muted-foreground py-12 text-center text-sm">
            No tools match your filter. Try another section or clear the search.
          </p>
        ) : (
          <div
            className={cn(
              'grid auto-rows-min gap-4',
              isWorkspace
                ? 'md:grid-cols-2 xl:grid-cols-3'
                : 'md:grid-cols-2 xl:grid-cols-3'
            )}
          >
            {filtered.map(def => renderTool(def.name, panelProps, ctx))}
          </div>
        )}
      </div>
    </div>
  );
}
