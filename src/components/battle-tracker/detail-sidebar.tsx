import {
  Heart,
  Info,
  MousePointerClick,
  Shield,
  Skull,
  Sparkles,
  Swords,
  TreePine,
  User,
  Zap,
} from 'lucide-react';
import { lazy, Suspense } from 'react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';

import { BattleSessionLog } from './battle-session-log';
import type {
  AdversaryTracker,
  BattleCard,
  CharacterTracker,
  EnvironmentTracker,
  RollHistoryEntry,
  SpotlightHistoryEntry,
  TrackerItem,
  TrackerSelection,
} from './types';
import { VaultCardManagementPanel } from './vault-card-management-panel';

const SelectedItemDetails = lazy(() =>
  import('./detail-panels/detail-panels').then(m => ({
    default: m.SelectedItemDetails,
  }))
);

interface DetailSidebarProps {
  item: TrackerItem | null;
  className?: string;
  spotlight: TrackerSelection | null;
  spotlightHistory: TrackerSelection[];
  spotlightHistoryTimeline: SpotlightHistoryEntry[];
  rollHistory: RollHistoryEntry[];
  currentRound: number;
  characters: CharacterTracker[];
  adversaries: AdversaryTracker[];
  environments: EnvironmentTracker[];
  useMassiveThreshold: boolean;
  fearPool?: number;
  onSpendFear?: (cost: number, featureName: string) => void;
  onClearSpotlight: () => void;
  onSetSpotlight: (s: TrackerSelection) => void;
  onClearSpotlightHistoryTimeline?: () => void;
  onClearRollHistory?: () => void;
  onCharacterChange: (
    id: string,
    fn: (c: CharacterTracker) => CharacterTracker
  ) => void;
  onAdversaryChange: (
    id: string,
    fn: (a: AdversaryTracker) => AdversaryTracker
  ) => void;
  onEnvironmentChange: (
    id: string,
    fn: (e: EnvironmentTracker) => EnvironmentTracker
  ) => void;
}

const KIND_ICONS: Record<string, React.ReactNode> = {
  character: <User className="size-3 text-blue-500" />,
  adversary: <Swords className="size-3 text-red-500" />,
  environment: <TreePine className="size-3 text-emerald-500" />,
};

export function DetailSidebar({
  item,
  className,
  spotlight,
  spotlightHistory,
  spotlightHistoryTimeline,
  rollHistory,
  currentRound,
  characters,
  adversaries,
  environments,
  useMassiveThreshold,
  fearPool,
  onSpendFear,
  onClearSpotlight,
  onSetSpotlight,
  onClearSpotlightHistoryTimeline,
  onClearRollHistory,
  onCharacterChange,
  onAdversaryChange,
  onEnvironmentChange,
}: DetailSidebarProps) {
  const getSpotlightName = (s: TrackerSelection) => {
    if (s.kind === 'character') {
      return characters.find(c => c.id === s.id)?.name ?? '---';
    }
    if (s.kind === 'adversary') {
      return adversaries.find(a => a.id === s.id)?.source.name ?? '---';
    }
    return environments.find(e => e.id === s.id)?.source.name ?? '---';
  };

  const handleMoveToLoadout = (card: BattleCard, cardIndex: number) => {
    if (!item || item.kind !== 'character') return;
    onCharacterChange(item.id, c => {
      const newVault = [...(c.vaultCards ?? [])];
      newVault.splice(cardIndex, 1);
      return {
        ...c,
        loadout: [...(c.loadout ?? []), card],
        vaultCards: newVault,
      };
    });
  };

  const handleMoveToVault = (card: BattleCard, cardIndex: number) => {
    if (!item || item.kind !== 'character') return;
    onCharacterChange(item.id, c => {
      const newLoadout = [...(c.loadout ?? [])];
      newLoadout.splice(cardIndex, 1);
      return {
        ...c,
        loadout: newLoadout,
        vaultCards: [...(c.vaultCards ?? []), card],
      };
    });
  };

  return (
    <div
      className={cn(
        'battle-detail-pane flex min-h-0 flex-1 flex-col overflow-hidden',
        className
      )}
    >
      <InspectorUnitHeader item={item} currentRound={currentRound} />

      <CompactSpotlightBar
        spotlight={spotlight}
        spotlightHistory={spotlightHistory}
        getSpotlightName={getSpotlightName}
        onClear={onClearSpotlight}
        onSelect={onSetSpotlight}
      />

      <Tabs defaultValue="details" className="flex min-h-0 flex-1 flex-col">
        <TabsList className="mx-2 mt-1 grid h-8 w-auto grid-cols-3">
          <TabsTrigger value="details" className="text-[11px]">
            Details
          </TabsTrigger>
          <TabsTrigger value="history" className="text-[11px]">
            Session
          </TabsTrigger>
          <TabsTrigger value="cards" className="text-[11px]">
            Cards
          </TabsTrigger>
        </TabsList>

        <TabsContent
          value="details"
          className="mt-0 min-h-0 flex-1 overflow-hidden"
        >
          <ScrollArea className="h-full">
            <div className="p-2">
              <ItemDetailSection
                item={item}
                useMassiveThreshold={useMassiveThreshold}
                onCharacterChange={onCharacterChange}
                onAdversaryChange={onAdversaryChange}
                onEnvironmentChange={onEnvironmentChange}
                fearPool={fearPool}
                onSpendFear={onSpendFear}
              />
            </div>
          </ScrollArea>
        </TabsContent>

        <TabsContent
          value="history"
          className="mt-0 min-h-0 flex-1 overflow-hidden"
        >
          <ScrollArea className="h-full">
            <div className="p-2">
              <BattleSessionLog
                spotlightHistory={spotlightHistoryTimeline}
                rollHistory={rollHistory}
                currentRound={currentRound}
                spotlight={spotlight}
                onSelectSpotlight={onSetSpotlight}
                onClearSpotlightHistory={onClearSpotlightHistoryTimeline}
                onClearRollHistory={onClearRollHistory}
              />
            </div>
          </ScrollArea>
        </TabsContent>

        <TabsContent
          value="cards"
          className="mt-0 min-h-0 flex-1 overflow-hidden"
        >
          <ScrollArea className="h-full">
            <div className="p-2">
              <CardsTabPanel
                item={item}
                onMoveToLoadout={handleMoveToLoadout}
                onMoveToVault={handleMoveToVault}
              />
            </div>
          </ScrollArea>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function InspectorUnitHeader({
  item,
  currentRound,
}: {
  item: TrackerItem | null;
  currentRound: number;
}) {
  if (!item) {
    return (
      <div className="border-b px-2 py-2">
        <div className="flex items-center justify-between gap-2">
          <p className="text-muted-foreground text-[11px]">
            Select a roster unit for full stats
          </p>
          <Badge variant="outline" className="h-5 px-1.5 text-[10px]">
            R{currentRound}
          </Badge>
        </div>
      </div>
    );
  }

  const defeated = item.kind !== 'environment' && item.isDefeated === true;
  const name =
    item.kind === 'character'
      ? item.name
      : item.kind === 'adversary'
        ? item.source.name
        : item.source.name;

  return (
    <div className="border-b px-2 py-2">
      <div className="flex items-start gap-2">
        {KIND_ICONS[item.kind]}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1">
            <p className="truncate text-sm font-semibold">{name}</p>
            {defeated ? (
              <Badge
                variant="secondary"
                className="h-4 gap-0.5 px-1 text-[9px]"
              >
                <Skull className="size-2.5" />
                Graveyard
              </Badge>
            ) : null}
            <Badge variant="outline" className="ml-auto h-4 px-1 text-[9px]">
              R{currentRound}
            </Badge>
          </div>
          {item.kind === 'character' || item.kind === 'adversary' ? (
            <div className="text-muted-foreground mt-1 flex flex-wrap gap-2 text-[10px]">
              <span className="inline-flex items-center gap-0.5">
                <Heart className="size-2.5 text-red-500" />
                {item.hp.current}/{item.hp.max}
              </span>
              <span className="inline-flex items-center gap-0.5">
                <Zap className="size-2.5 text-amber-500" />
                {item.stress.current}/{item.stress.max}
              </span>
              {item.kind === 'character' && item.evasion !== undefined ? (
                <span className="inline-flex items-center gap-0.5">
                  <Shield className="size-2.5" />
                  EV {item.evasion}
                </span>
              ) : null}
              {item.kind === 'adversary' ? (
                <span className="inline-flex items-center gap-0.5">
                  T{item.source.tier} {item.source.role}
                </span>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function CompactSpotlightBar({
  spotlight,
  spotlightHistory,
  getSpotlightName,
  onClear,
  onSelect,
}: {
  spotlight: TrackerSelection | null;
  spotlightHistory: TrackerSelection[];
  getSpotlightName: (s: TrackerSelection) => string;
  onClear: () => void;
  onSelect: (s: TrackerSelection) => void;
}) {
  return (
    <div className="border-b px-2 py-1.5">
      <div className="flex items-center justify-between gap-1">
        <div className="flex min-w-0 items-center gap-1">
          <Sparkles className="size-3 shrink-0 text-amber-500" />
          <span className="text-[10px] font-semibold tracking-wide uppercase">
            Spotlight
          </span>
        </div>
        {spotlight ? (
          <Button
            size="sm"
            variant="ghost"
            onClick={onClear}
            className="h-5 px-1 text-[10px]"
          >
            Clear
          </Button>
        ) : null}
      </div>
      {spotlight ? (
        <div className="mt-1 flex items-center gap-1.5 rounded-md border border-amber-400/40 bg-amber-500/10 px-2 py-1">
          {KIND_ICONS[spotlight.kind]}
          <span className="truncate text-[11px] font-medium">
            {getSpotlightName(spotlight)}
          </span>
        </div>
      ) : (
        <p className="text-muted-foreground mt-1 text-[10px]">
          Tap ★ on a card to set spotlight
        </p>
      )}
      {spotlightHistory.length > 0 ? (
        <div className="mt-1.5 flex flex-wrap gap-0.5">
          {spotlightHistory.slice(0, 6).map(s => (
            <button
              key={`${s.kind}-${s.id}`}
              type="button"
              onClick={() => onSelect(s)}
              className="hover:bg-muted/40 inline-flex max-w-full items-center gap-0.5 rounded border px-1 py-0.5 text-[10px]"
            >
              {KIND_ICONS[s.kind]}
              <span className="truncate">{getSpotlightName(s)}</span>
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

function EmptyState({
  title,
  description,
  icon: Icon,
}: {
  title: string;
  description: string;
  icon?: typeof Info;
}) {
  const IconComp = Icon ?? Info;
  return (
    <div className="flex flex-col items-center py-8 text-center">
      <div className="bg-muted mb-3 flex size-12 items-center justify-center rounded-full">
        <IconComp className="text-muted-foreground size-6 opacity-50" />
      </div>
      <p className="text-muted-foreground text-sm font-medium">{title}</p>
      <p className="text-muted-foreground mt-1 text-xs">{description}</p>
    </div>
  );
}

function ItemDetailSection({
  item,
  useMassiveThreshold,
  onCharacterChange,
  onAdversaryChange,
  onEnvironmentChange,
  fearPool,
  onSpendFear,
}: Pick<
  DetailSidebarProps,
  | 'useMassiveThreshold'
  | 'onCharacterChange'
  | 'onAdversaryChange'
  | 'onEnvironmentChange'
  | 'fearPool'
  | 'onSpendFear'
> & { item: TrackerItem | null }) {
  if (!item) {
    return (
      <EmptyState
        title="No unit selected"
        description="Click a party member or foe to inspect stats, features, and rolls"
        icon={MousePointerClick}
      />
    );
  }

  return (
    <Suspense
      fallback={
        <div className="space-y-3 p-4">
          <Skeleton className="h-8 w-2/3 rounded-md" />
          <Skeleton className="h-24 w-full rounded-lg" />
          <Skeleton className="h-24 w-full rounded-lg" />
        </div>
      }
    >
      <SelectedItemDetails
        item={item}
        useMassiveThreshold={useMassiveThreshold}
        onCharacterChange={onCharacterChange}
        onAdversaryChange={onAdversaryChange}
        onEnvironmentChange={onEnvironmentChange}
        fearPool={fearPool}
        onSpendFear={onSpendFear}
      />
    </Suspense>
  );
}

function CardsTabPanel({
  item,
  onMoveToLoadout,
  onMoveToVault,
}: {
  item: TrackerItem | null;
  onMoveToLoadout: (card: BattleCard, index: number) => void;
  onMoveToVault: (card: BattleCard, index: number) => void;
}) {
  if (!item || item.kind !== 'character') {
    return (
      <EmptyState
        title="Select a character"
        description="Vault card management is available for player characters"
      />
    );
  }

  return (
    <VaultCardManagementPanel
      character={item}
      onMoveToLoadout={onMoveToLoadout}
      onMoveToVault={onMoveToVault}
    />
  );
}
