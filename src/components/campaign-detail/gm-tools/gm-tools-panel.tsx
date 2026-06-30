import { Search } from 'lucide-react';
import { useState } from 'react';

import LootGenerator from '@/components/loot-generator/loot-generator';
import { Input } from '@/components/ui/input';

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
}: GMToolsPanelProps) {
  const [randomResult, setRandomResult] = useState<RandomResult | null>(null);
  const [adding, setAdding] = useState(false);
  const [newChecklistItem, setNewChecklistItem] = useState('');
  const [toolFilter, setToolFilter] = useState('');

  const rollRandom = (list: string[], type: RandomResultType) => {
    const result = list[Math.floor(Math.random() * list.length)];
    setRandomResult({ value: result, type });
    return result;
  };

  const handleAddAndGo = async () => {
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
  };

  const getTypeLabel = (type: RandomResultType): string =>
    TYPE_LABELS[type] ?? type;

  return (
    <div className="space-y-6">
      <SafetyToolsReminder />
      <GmTipOfTheDay />
      <div className="relative">
        <Search className="text-muted-foreground absolute top-1/2 left-2 h-4 w-4 -translate-y-1/2" />
        <Input
          value={toolFilter}
          onChange={e => setToolFilter(e.target.value)}
          placeholder="Filter tools..."
          className="h-8 pl-8 text-sm"
        />
      </div>
      <div className="grid gap-6 md:grid-cols-2">
        {(
          [
            {
              name: 'GM Principles',
              el: <GmPrinciplesCard key="principles" />,
            },
            { name: 'Session Timer', el: <SessionTimerCard key="timer" /> },
            { name: 'Dice Roller', el: <DiceRollerCard key="dice" /> },
            {
              name: 'Battle Tracker',
              el: (
                <BattleTrackerCard
                  key="battle"
                  campaignId={campaignId}
                  battles={battles}
                  onDeleteBattle={onDeleteBattle}
                />
              ),
            },
            {
              name: 'Countdown Clocks',
              el: <CountdownClocksCard key="countdown" />,
            },
            {
              name: 'Random Generators',
              el: (
                <RandomGeneratorsCard
                  key="random"
                  randomResult={randomResult}
                  adding={adding}
                  onRoll={rollRandom}
                  onAddAndGo={handleAddAndGo}
                  getTypeLabel={getTypeLabel}
                />
              ),
            },
            {
              name: 'Improv Helper',
              el: <ImprovHelperCard key="improv" />,
            },
            {
              name: 'Player Spotlight',
              el: <PlayerSpotlightCard key="spotlight" players={playerNames} />,
            },
            {
              name: 'Action Roll Resolver',
              el: <ActionRollResolverCard key="action" />,
            },
            {
              name: 'Quick Reference',
              el: <QuickReferenceCard key="quickref" />,
            },
            {
              name: 'Conditions Reference',
              el: <ConditionsReferenceCard key="conditions" />,
            },
            {
              name: 'Scene Type Guidance',
              el: <SceneTypeGuidanceCard key="scene" />,
            },
            {
              name: 'GM Moves Cheat Sheet',
              el: <GmMovesCheatCard key="moves" />,
            },
            {
              name: 'Adversary Tiers',
              el: <AdversaryTiersCard key="adversary" />,
            },
            {
              name: 'Checklist',
              el: (
                <ChecklistCard
                  key="checklist"
                  checklistItems={checklistItems}
                  newChecklistItem={newChecklistItem}
                  onNewChecklistItemChange={setNewChecklistItem}
                  onChecklistChange={onChecklistChange}
                />
              ),
            },
            { name: 'Quick Notes', el: <QuickNotesCard key="notes" /> },
            { name: 'Loot Generator', el: <LootGenerator key="loot" /> },
          ] as const
        )
          .filter(
            t =>
              !toolFilter ||
              t.name.toLowerCase().includes(toolFilter.toLowerCase())
          )
          .map(t => t.el)}
      </div>
    </div>
  );
}
