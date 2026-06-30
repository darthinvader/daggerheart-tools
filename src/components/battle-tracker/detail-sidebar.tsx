import {
  History,
  Info,
  MousePointerClick,
  Sparkles,
  Swords,
  TreePine,
  User,
} from 'lucide-react';
import { lazy, Suspense } from 'react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';

const SelectedItemDetails = lazy(() =>
  import('./detail-panels/detail-panels').then(m => ({
    default: m.SelectedItemDetails,
  }))
);
import { RollHistoryPanel } from './roll-history-panel';
import { SpotlightHistoryTimeline } from './spotlight-history-timeline';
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

interface DetailSidebarProps {
  item: TrackerItem | null;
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

export function DetailSidebar({
  item,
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

  // Handler for moving vault card to loadout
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

  // Handler for moving loadout card to vault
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
    <Card className="border-muted-foreground/15 flex h-[calc(100vh-220px)] min-h-[28rem] flex-col overflow-hidden shadow-sm">
      <CardHeader className="from-muted/40 to-background flex-none border-b bg-gradient-to-r py-3">
        <div className="flex items-center gap-2">
          <Info className="text-primary size-4 shrink-0 self-center" />
          <CardTitle className="text-sm">Details</CardTitle>
          <Badge variant="outline" className="ml-auto text-[10px] tabular-nums">
            Round {currentRound}
          </Badge>
        </div>
        <CardDescription className="text-xs">
          Select an item to view full information
        </CardDescription>
      </CardHeader>
      <CardContent className="flex-1 overflow-hidden p-0">
        <Tabs defaultValue="details" className="flex h-full flex-col">
          <TabsList className="mx-3 mt-2 grid w-auto grid-cols-3">
            <TabsTrigger value="details" className="text-xs">
              Details
            </TabsTrigger>
            <TabsTrigger value="history" className="text-xs">
              History
            </TabsTrigger>
            <TabsTrigger value="cards" className="text-xs">
              Cards
            </TabsTrigger>
          </TabsList>

          <TabsContent value="details" className="mt-0 flex-1 overflow-hidden">
            <ScrollArea className="h-full">
              <div className="space-y-4 p-3">
                <SpotlightSection
                  spotlight={spotlight}
                  spotlightHistory={spotlightHistory}
                  getSpotlightName={getSpotlightName}
                  onClear={onClearSpotlight}
                  onSelect={onSetSpotlight}
                />
                <Separator />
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

          <TabsContent value="history" className="mt-0 flex-1 overflow-hidden">
            <ScrollArea className="h-full">
              <div className="space-y-6 p-3">
                <SpotlightHistoryTimeline
                  history={spotlightHistoryTimeline}
                  currentRound={currentRound}
                  spotlight={spotlight}
                  onSelectSpotlight={onSetSpotlight}
                  onClearHistory={onClearSpotlightHistoryTimeline}
                />
                <Separator />
                <RollHistoryPanel
                  history={rollHistory}
                  currentRound={currentRound}
                  onClearHistory={onClearRollHistory}
                />
              </div>
            </ScrollArea>
          </TabsContent>

          <TabsContent value="cards" className="mt-0 flex-1 overflow-hidden">
            <ScrollArea className="h-full">
              <div className="p-3">
                <CardsTabPanel
                  item={item}
                  onMoveToLoadout={handleMoveToLoadout}
                  onMoveToVault={handleMoveToVault}
                />
              </div>
            </ScrollArea>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

function SpotlightSection({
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
  const kindIcons: Record<string, React.ReactNode> = {
    character: <User className="size-3 shrink-0 self-center text-blue-500" />,
    adversary: <Swords className="size-3 shrink-0 self-center text-red-500" />,
    environment: (
      <TreePine className="size-3 shrink-0 self-center text-emerald-500" />
    ),
  };

  const kindBgColors: Record<string, string> = {
    character: 'from-blue-500/10 to-cyan-500/10 border-blue-400/40',
    adversary: 'from-red-500/10 to-orange-500/10 border-red-400/40',
    environment: 'from-emerald-500/10 to-teal-500/10 border-emerald-400/40',
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sparkles className="size-4 shrink-0 self-center text-amber-500" />
          <span className="text-sm font-semibold">Spotlight</span>
        </div>
        {spotlight && (
          <Button
            size="sm"
            variant="ghost"
            onClick={onClear}
            className="h-6 text-xs"
          >
            Clear
          </Button>
        )}
      </div>
      {spotlight ? (
        <div
          className={cn(
            'rounded-xl border-2 bg-gradient-to-r p-3',
            kindBgColors[spotlight.kind] ??
              'border-amber-400/50 from-amber-500/10 to-yellow-500/10'
          )}
        >
          <div className="flex items-center gap-2">
            {kindIcons[spotlight.kind]}
            <span className="font-semibold text-amber-700 dark:text-amber-400">
              {getSpotlightName(spotlight)}
            </span>
          </div>
          <p className="text-muted-foreground mt-1 text-xs">
            Currently in the spotlight
          </p>
        </div>
      ) : (
        <div className="border-muted-foreground/20 bg-muted/20 flex flex-col items-center rounded-xl border-2 border-dashed py-5 text-center">
          <MousePointerClick className="text-muted-foreground mb-2 size-6 opacity-40" />
          <p className="text-muted-foreground text-xs font-medium">
            No spotlight set
          </p>
          <p className="text-muted-foreground mt-0.5 text-[10px]">
            Click the ★ button on any item
          </p>
        </div>
      )}
      {spotlightHistory.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <History className="text-muted-foreground size-3 shrink-0 self-center" />
            <span className="text-muted-foreground text-xs">History</span>
          </div>
          <div className="flex flex-wrap gap-1">
            {spotlightHistory.map(s => (
              <TooltipProvider key={`${s.kind}-${s.id}`}>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Badge
                      variant="outline"
                      className="hover:bg-accent flex cursor-pointer items-center gap-1 text-xs leading-none"
                      onClick={() => onSelect(s)}
                    >
                      {kindIcons[s.kind]}
                      {getSpotlightName(s)}
                    </Badge>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Click to spotlight again</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            ))}
          </div>
        </div>
      )}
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
        title="Select an item from the roster"
        description="Click on a character, adversary, or environment to view details"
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
