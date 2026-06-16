/**
 * Battle Tracker Page Section Components
 *
 * Extracted section components for the standalone battle tracker page.
 */
import { Link } from '@tanstack/react-router';
import {
  ArrowLeft,
  LinkIcon,
  Pause,
  Play,
  Plus,
  Save,
  Skull,
  Square,
  User,
  Wand2,
} from 'lucide-react';
import { Suspense } from 'react';

import { AddCharacterDialog } from '@/components/battle-tracker/add-character-dialog';
import { AddAdversaryDialogEnhanced } from '@/components/battle-tracker/adversary-dialog-enhanced';
import {
  EditAdversaryDialog,
  EditEnvironmentDialog,
} from '@/components/battle-tracker/edit-dialogs';
import { AddEnvironmentDialogEnhanced } from '@/components/battle-tracker/environment-dialog-enhanced';
import { FightBuilderWizard } from '@/components/battle-tracker/fight-builder-wizard';
import {
  AdversaryCard,
  CharacterCard,
} from '@/components/battle-tracker/roster-cards-lazy';
import { RosterColumn } from '@/components/battle-tracker/roster-column';
import type {
  AdversaryTracker,
  EnvironmentTracker,
  RollHistoryEntry,
  SpotlightHistoryEntry,
} from '@/components/battle-tracker/types';
import type {
  useBattleDialogState,
  useBattleRosterState,
} from '@/components/battle-tracker/use-battle-tracker-state';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import {
  BATTLE_STATUS_COLORS as STATUS_COLORS,
  BATTLE_STATUS_ICONS as STATUS_ICONS,
} from '@/lib/battle-status-config';
import type { Adversary } from '@/lib/schemas/adversaries';
import type { Campaign } from '@/lib/schemas/campaign';
import type { Environment } from '@/lib/schemas/environments';

// Derive types from the hooks
export type RosterState = ReturnType<
  typeof useBattleRosterState
>['rosterState'];
export type RosterActions = ReturnType<
  typeof useBattleRosterState
>['rosterActions'];
export type DialogState = ReturnType<
  typeof useBattleDialogState
>['dialogState'];
export type DialogActions = ReturnType<
  typeof useBattleDialogState
>['dialogActions'];

// ─────────────────────────────────────────────────────────────────────────────
// Constants (re-exported for consumers)
// ─────────────────────────────────────────────────────────────────────────────

export { STATUS_COLORS, STATUS_ICONS };

// ─────────────────────────────────────────────────────────────────────────────
// Header Section
// ─────────────────────────────────────────────────────────────────────────────

interface BattleStatusControlsProps {
  status: string;
  onStart: () => void;
  onPause: () => void;
  onEnd: () => void;
  onNewBattle: () => void;
}

function BattleStatusControls({
  status,
  onStart,
  onPause,
  onEnd,
  onNewBattle,
}: BattleStatusControlsProps) {
  if (status === 'planning') {
    return (
      <Button size="sm" variant="default" onClick={onStart} className="gap-1.5">
        <Play className="size-4" />
        <span className="hidden sm:inline">Start Battle</span>
        <span className="sm:hidden">Start</span>
      </Button>
    );
  }

  if (status === 'active') {
    return (
      <>
        <Button
          size="sm"
          variant="outline"
          onClick={onPause}
          className="gap-1.5"
        >
          <Pause className="size-4" /> Pause
        </Button>
        <Button
          size="sm"
          variant="destructive"
          onClick={onEnd}
          className="gap-1.5"
        >
          <Square className="size-4" /> End
        </Button>
      </>
    );
  }

  if (status === 'paused') {
    return (
      <>
        <Button
          size="sm"
          variant="default"
          onClick={onStart}
          className="gap-1.5"
        >
          <Play className="size-4" /> Resume
        </Button>
        <Button
          size="sm"
          variant="destructive"
          onClick={onEnd}
          className="gap-1.5"
        >
          <Square className="size-4" /> End
        </Button>
      </>
    );
  }

  if (status === 'completed') {
    return (
      <Button
        size="sm"
        variant="outline"
        onClick={onNewBattle}
        className="gap-1.5"
      >
        <Plus className="size-4" /> New Battle
      </Button>
    );
  }

  return null;
}

interface BattleHeaderProps {
  battleName: string;
  battleStatus: string;
  activeBattleId: string | null;
  campaigns: Campaign[];
  isSaving: boolean;
  isLinking: boolean;
  onBattleNameChange: (name: string) => void;
  onStart: () => void;
  onPause: () => void;
  onEnd: () => void;
  onNewBattle: () => void;
  onSave: () => void;
  onLinkClick: () => void;
  onAddCharacterClick: () => void;
  onAddAdversaryClick: () => void;
  onFightBuilderClick: () => void;
}

export function BattleHeader({
  battleName,
  battleStatus,
  activeBattleId,
  campaigns,
  isSaving,
  isLinking,
  onBattleNameChange,
  onStart,
  onPause,
  onEnd,
  onNewBattle,
  onSave,
  onLinkClick,
  onAddCharacterClick,
  onAddAdversaryClick,
  onFightBuilderClick,
}: BattleHeaderProps) {
  return (
    <div className="mb-6 space-y-4">
      {/* Top row: back link + title + status */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" asChild className="h-8 w-fit">
            <Link to="/gm/saved-encounters">
              <ArrowLeft className="mr-1 size-4" />
              <span className="hidden sm:inline">Encounters</span>
            </Link>
          </Button>

          <div className="flex items-center gap-2">
            <Input
              value={battleName}
              onChange={e => onBattleNameChange(e.target.value)}
              className="h-8 w-44 border-0 bg-transparent px-0 text-lg font-bold shadow-none focus-visible:ring-0 sm:w-56"
              placeholder="Battle name..."
            />
            <Badge
              variant="outline"
              className={`h-6 gap-1 border px-2 text-xs font-medium capitalize ${STATUS_COLORS[battleStatus]}`}
            >
              {STATUS_ICONS[battleStatus]}
              {battleStatus}
            </Badge>
            {activeBattleId && (
              <span className="text-muted-foreground hidden text-xs sm:inline">
                Saved
              </span>
            )}
          </div>
        </div>

        {/* Battle controls */}
        <div className="flex flex-wrap items-center gap-2">
          <BattleStatusControls
            status={battleStatus}
            onStart={onStart}
            onPause={onPause}
            onEnd={onEnd}
            onNewBattle={onNewBattle}
          />

          <div className="border-border hidden h-6 border-l sm:block" />

          <Button
            size="sm"
            variant="outline"
            onClick={onSave}
            disabled={isSaving}
            className="gap-1.5"
          >
            <Save className="size-4" />
            <span className="hidden sm:inline">
              {isSaving ? 'Saving...' : 'Save'}
            </span>
          </Button>

          {campaigns.length > 0 && (
            <Button
              variant="outline"
              size="sm"
              onClick={onLinkClick}
              disabled={isLinking}
              className="hidden gap-1.5 sm:flex"
            >
              <LinkIcon className="size-4" />
              Link
            </Button>
          )}
        </div>
      </div>

      {/* Bottom row: Add entity buttons */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-muted-foreground hidden text-xs font-medium sm:inline">
          Add to roster:
        </span>
        <Button
          size="sm"
          variant="outline"
          onClick={onAddCharacterClick}
          className="gap-1.5"
        >
          <User className="size-4" />
          <span className="hidden sm:inline">Character</span>
          <span className="sm:hidden">PC</span>
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={onAddAdversaryClick}
          className="gap-1.5"
        >
          <Skull className="size-4" />
          <span className="hidden sm:inline">Adversary</span>
          <span className="sm:hidden">Enemy</span>
        </Button>
        <Button size="sm" onClick={onFightBuilderClick} className="gap-1.5">
          <Wand2 className="size-4" />
          <span className="hidden sm:inline">Fight Builder</span>
          <span className="sm:hidden">Builder</span>
        </Button>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Roster Grid Section
// ─────────────────────────────────────────────────────────────────────────────

interface RosterGridProps {
  rosterState: RosterState;
  rosterActions: RosterActions;
  onEditAdversary: (adversary: AdversaryTracker) => void;
  onSpendFear?: (cost: number, featureName: string) => void;
  onAddCharacterClick?: () => void;
  onAddAdversaryClick?: () => void;
  DetailSidebarComponent: React.ComponentType<{
    item: RosterState['selectedItem'];
    spotlight: RosterState['spotlight'];
    spotlightHistory: RosterState['spotlightHistory'];
    spotlightHistoryTimeline: SpotlightHistoryEntry[];
    rollHistory: RollHistoryEntry[];
    currentRound: number;
    characters: RosterState['characters'];
    adversaries: RosterState['adversaries'];
    environments: RosterState['environments'];
    useMassiveThreshold: boolean;
    fearPool?: number;
    onSpendFear?: (cost: number, featureName: string) => void;
    onClearSpotlight: () => void;
    onSetSpotlight: RosterActions['setSpotlight'];
    onClearSpotlightHistoryTimeline?: () => void;
    onClearRollHistory?: () => void;
    onCharacterChange: RosterActions['updateCharacter'];
    onAdversaryChange: RosterActions['updateAdversary'];
    onEnvironmentChange: RosterActions['updateEnvironment'];
  }>;
}

export function RosterGrid({
  rosterState,
  rosterActions,
  onEditAdversary,
  onSpendFear,
  onAddCharacterClick,
  onAddAdversaryClick,
  DetailSidebarComponent,
}: RosterGridProps) {
  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_1fr_minmax(300px,380px)]">
      <RosterColumn
        title="Characters"
        icon={<User className="size-4 text-blue-500" />}
        count={rosterState.characters.length}
        emptyText="No characters in battle"
        emptyAction={
          onAddCharacterClick
            ? { label: 'Add Character', onClick: onAddCharacterClick }
            : undefined
        }
        headerClassName="from-blue-500/5 to-background"
      >
        <Suspense
          fallback={
            <div className="space-y-2">
              <Skeleton className="h-28 w-full rounded-lg" />
              <Skeleton className="h-28 w-full rounded-lg" />
            </div>
          }
        >
          {rosterState.characters.map(character => (
            <CharacterCard
              key={character.id}
              character={character}
              isSelected={
                rosterState.selection?.id === character.id &&
                rosterState.selection.kind === 'character'
              }
              isSpotlight={
                rosterState.spotlight?.id === character.id &&
                rosterState.spotlight.kind === 'character'
              }
              useMassiveThreshold={rosterState.useMassiveThreshold}
              onSelect={rosterActions.handleSelect}
              onRemove={rosterActions.handleRemove}
              onSpotlight={rosterActions.handleSpotlight}
              onChange={rosterActions.updateCharacter}
            />
          ))}
        </Suspense>
      </RosterColumn>

      <RosterColumn
        title="Adversaries"
        icon={<Skull className="size-4 text-red-500" />}
        count={rosterState.adversaries.length}
        emptyText="No adversaries in battle"
        emptyAction={
          onAddAdversaryClick
            ? { label: 'Add Adversary', onClick: onAddAdversaryClick }
            : undefined
        }
        headerClassName="from-red-500/5 to-background"
      >
        <Suspense
          fallback={
            <div className="space-y-2">
              <Skeleton className="h-28 w-full rounded-lg" />
              <Skeleton className="h-28 w-full rounded-lg" />
            </div>
          }
        >
          {rosterState.adversaries.map(adversary => (
            <AdversaryCard
              key={adversary.id}
              adversary={adversary}
              isSelected={
                rosterState.selection?.id === adversary.id &&
                rosterState.selection.kind === 'adversary'
              }
              isSpotlight={
                rosterState.spotlight?.id === adversary.id &&
                rosterState.spotlight.kind === 'adversary'
              }
              useMassiveThreshold={rosterState.useMassiveThreshold}
              onSelect={rosterActions.handleSelect}
              onRemove={rosterActions.handleRemove}
              onSpotlight={rosterActions.handleSpotlight}
              onChange={rosterActions.updateAdversary}
              onEdit={onEditAdversary}
            />
          ))}
        </Suspense>
      </RosterColumn>

      <DetailSidebarComponent
        item={rosterState.selectedItem}
        spotlight={rosterState.spotlight}
        spotlightHistory={rosterState.spotlightHistory}
        spotlightHistoryTimeline={rosterState.spotlightHistoryTimeline}
        rollHistory={rosterState.rollHistory}
        currentRound={rosterState.currentRound}
        characters={rosterState.characters}
        adversaries={rosterState.adversaries}
        environments={rosterState.environments}
        useMassiveThreshold={rosterState.useMassiveThreshold}
        fearPool={rosterState.fearPool}
        onSpendFear={onSpendFear}
        onClearSpotlight={() => rosterActions.setSpotlight(null)}
        onSetSpotlight={rosterActions.setSpotlight}
        onClearSpotlightHistoryTimeline={
          rosterActions.clearSpotlightHistoryTimeline
        }
        onClearRollHistory={rosterActions.clearRollHistory}
        onCharacterChange={rosterActions.updateCharacter}
        onAdversaryChange={rosterActions.updateAdversary}
        onEnvironmentChange={rosterActions.updateEnvironment}
      />
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Dialogs Section
// ─────────────────────────────────────────────────────────────────────────────

interface BattleDialogsProps {
  dialogState: DialogState;
  dialogActions: DialogActions;
  editingAdversary: AdversaryTracker | null;
  editingEnvironment: EnvironmentTracker | null;
  isFightBuilderOpen: boolean;
  characterCount: number;
  onAddCharacter: () => void;
  onAddAdversary: (adversary: Adversary) => void;
  onAddEnvironment: (environment: Environment) => void;
  onAddFromWizard: (
    adversaries: { adversary: Adversary; count: number }[]
  ) => void;
  onSaveAdversary: (updates: Partial<AdversaryTracker>) => void;
  onSaveEnvironment: (updates: Partial<EnvironmentTracker>) => void;
  setEditingAdversary: (adversary: AdversaryTracker | null) => void;
  setEditingEnvironment: (environment: EnvironmentTracker | null) => void;
  setIsFightBuilderOpen: (open: boolean) => void;
}

export function BattleDialogs({
  dialogState,
  dialogActions,
  editingAdversary,
  editingEnvironment,
  isFightBuilderOpen,
  characterCount,
  onAddCharacter,
  onAddAdversary,
  onAddEnvironment,
  onAddFromWizard,
  onSaveAdversary,
  onSaveEnvironment,
  setEditingAdversary,
  setEditingEnvironment,
  setIsFightBuilderOpen,
}: BattleDialogsProps) {
  return (
    <>
      <AddCharacterDialog
        isOpen={dialogState.isAddCharacterOpen}
        onOpenChange={dialogActions.setIsAddCharacterOpen}
        characterDraft={dialogState.characterDraft}
        onDraftChange={dialogActions.setCharacterDraft}
        onAdd={onAddCharacter}
        onCancel={() => dialogActions.setIsAddCharacterOpen(false)}
      />

      <AddAdversaryDialogEnhanced
        isOpen={dialogState.isAddAdversaryOpen}
        onOpenChange={dialogActions.setIsAddAdversaryOpen}
        adversaries={dialogState.filteredAdversaries}
        onAdd={onAddAdversary}
      />

      <AddEnvironmentDialogEnhanced
        isOpen={dialogState.isAddEnvironmentOpen}
        onOpenChange={dialogActions.setIsAddEnvironmentOpen}
        environments={dialogState.filteredEnvironments}
        onAdd={onAddEnvironment}
      />

      <EditAdversaryDialog
        adversary={editingAdversary}
        isOpen={editingAdversary !== null}
        onOpenChange={open => !open && setEditingAdversary(null)}
        onSave={onSaveAdversary}
      />

      <EditEnvironmentDialog
        environment={editingEnvironment}
        isOpen={editingEnvironment !== null}
        onOpenChange={open => !open && setEditingEnvironment(null)}
        onSave={onSaveEnvironment}
      />

      <FightBuilderWizard
        isOpen={isFightBuilderOpen}
        onOpenChange={setIsFightBuilderOpen}
        onAddAdversaries={onAddFromWizard}
        currentCharacterCount={characterCount}
      />
    </>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Link Campaign Dialog
// ─────────────────────────────────────────────────────────────────────────────

interface LinkCampaignDialogProps {
  isOpen: boolean;
  campaigns: Campaign[];
  selectedCampaignId: string;
  isLinking: boolean;
  onOpenChange: (open: boolean) => void;
  onCampaignSelect: (id: string) => void;
  onLink: () => void;
}

export function LinkCampaignDialog({
  isOpen,
  campaigns,
  selectedCampaignId,
  isLinking,
  onOpenChange,
  onCampaignSelect,
  onLink,
}: LinkCampaignDialogProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Link to Campaign</DialogTitle>
          <DialogDescription>
            Copy this battle to a campaign. The standalone battle will be
            deleted and you'll be redirected to the campaign battle tracker.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="campaign-select">Select Campaign</Label>
            <Select value={selectedCampaignId} onValueChange={onCampaignSelect}>
              <SelectTrigger id="campaign-select">
                <SelectValue placeholder="Choose a campaign..." />
              </SelectTrigger>
              <SelectContent>
                {campaigns.map(campaign => (
                  <SelectItem key={campaign.id} value={campaign.id}>
                    {campaign.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={onLink} disabled={!selectedCampaignId || isLinking}>
            {isLinking ? 'Linking...' : 'Link to Campaign'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
