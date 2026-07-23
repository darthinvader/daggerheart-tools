/**
 * Battle Tracker Page Section Components
 *
 * Dialogs for standalone battle tracker (header/roster live in battle-tracker/).
 */
import { AddCharacterDialog } from '@/components/battle-tracker/add-character-dialog';
import {
  EditAdversaryDialog,
  EditEnvironmentDialog,
} from '@/components/battle-tracker/edit-dialogs';
import { AddEnvironmentDialogEnhanced } from '@/components/battle-tracker/environment-dialog-enhanced';
import { FightBuilderWizard } from '@/components/battle-tracker/fight-builder-wizard';
import type {
  AdversaryTracker,
  EnvironmentTracker,
} from '@/components/battle-tracker/types';
import type { useBattleDialogState } from '@/components/battle-tracker/use-battle-tracker-state';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { Adversary } from '@/lib/schemas/adversaries';
import type { Campaign } from '@/lib/schemas/campaign';
import type { Environment } from '@/lib/schemas/environments';

type DialogState = ReturnType<typeof useBattleDialogState>['dialogState'];
type DialogActions = ReturnType<typeof useBattleDialogState>['dialogActions'];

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

      <FightBuilderWizard
        mode="quick"
        isOpen={dialogState.isAddAdversaryOpen}
        onOpenChange={dialogActions.setIsAddAdversaryOpen}
        adversariesPool={dialogState.filteredAdversaries}
        onAddAdversaries={items => {
          for (const { adversary, count } of items) {
            for (let i = 0; i < count; i++) onAddAdversary(adversary);
          }
        }}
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
