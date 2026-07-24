import { Plus, User } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { fetchCharacter } from '@/lib/api/characters';
import type { CampaignPlayer } from '@/lib/schemas/campaign';

import { CampaignCharacterCard } from './campaign-character-card';
import { CharacterDraftForm } from './character-draft-form';
import type { CharacterTracker, NewCharacterDraft } from './types';
import { characterRecordToTracker, DEFAULT_CHARACTER_DRAFT } from './utils';

interface CampaignCharacterDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  campaignPlayers: CampaignPlayer[];
  existingCharacterIds: string[];
  onAddCampaignCharacter: (tracker: CharacterTracker) => void;
  onAddManualCharacter: () => void;
  characterDraft: NewCharacterDraft;
  onDraftChange: (draft: NewCharacterDraft) => void;
}

export function CampaignCharacterDialog({
  isOpen,
  onOpenChange,
  campaignPlayers,
  existingCharacterIds,
  onAddCampaignCharacter,
  onAddManualCharacter,
  characterDraft,
  onDraftChange,
}: CampaignCharacterDialogProps) {
  const [loadingCharacterId, setLoadingCharacterId] = useState<string | null>(
    null
  );
  const [activeTab, setActiveTab] = useState<'campaign' | 'manual'>('campaign');

  // Filter players with character IDs that haven't been added yet
  const availablePlayers = campaignPlayers.filter(
    player =>
      player.characterId && !existingCharacterIds.includes(player.characterId)
  );

  const handleAddFromCampaign = async (characterId: string) => {
    setLoadingCharacterId(characterId);
    try {
      const character = await fetchCharacter(characterId);
      const tracker = characterRecordToTracker(character);
      onAddCampaignCharacter(tracker);
      onOpenChange(false);
    } catch (error) {
      console.error(
        'Failed to load character:',
        error instanceof Error ? error.message : error
      );
      toast.error('Failed to add character');
    } finally {
      setLoadingCharacterId(null);
    }
  };

  const handleAddManual = () => {
    onAddManualCharacter();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <User className="size-5 text-blue-500" />
            Add Character to Battle
          </DialogTitle>
          <DialogDescription>
            Add a player character from the campaign or create a custom entry.
          </DialogDescription>
        </DialogHeader>

        <Tabs
          value={activeTab}
          onValueChange={v => setActiveTab(v as 'campaign' | 'manual')}
        >
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="campaign" className="gap-2">
              <User className="size-4" />
              Campaign Players
              {availablePlayers.length > 0 && (
                <Badge variant="secondary" className="ml-1">
                  {availablePlayers.length}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="manual" className="gap-2">
              <Plus className="size-4" />
              Manual Entry
            </TabsTrigger>
          </TabsList>

          <TabsContent value="campaign" className="mt-4">
            {availablePlayers.length === 0 ? (
              <div className="text-muted-foreground py-8 text-center">
                <User className="mx-auto mb-2 size-8 opacity-50" />
                <p>No campaign characters available</p>
                <p className="text-sm">
                  All players are either already in battle or don't have
                  characters assigned.
                </p>
              </div>
            ) : (
              <ScrollArea className="h-100 pr-3">
                <div className="space-y-3">
                  {availablePlayers.map(player => (
                    <CampaignCharacterCard
                      key={player.id}
                      player={player}
                      isLoading={loadingCharacterId === player.characterId}
                      onAdd={() =>
                        player.characterId &&
                        handleAddFromCampaign(player.characterId)
                      }
                    />
                  ))}
                </div>
              </ScrollArea>
            )}
          </TabsContent>

          <TabsContent value="manual" className="mt-4">
            <ManualCharacterForm
              draft={characterDraft}
              onDraftChange={onDraftChange}
              onAdd={handleAddManual}
              onCancel={() => {
                onDraftChange(DEFAULT_CHARACTER_DRAFT);
                onOpenChange(false);
              }}
            />
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}

interface ManualCharacterFormProps {
  draft: NewCharacterDraft;
  onDraftChange: (draft: NewCharacterDraft) => void;
  onAdd: () => void;
  onCancel: () => void;
}

function ManualCharacterForm({
  draft,
  onDraftChange,
  onAdd,
  onCancel,
}: ManualCharacterFormProps) {
  return (
    <div>
      <CharacterDraftForm
        draft={draft}
        onDraftChange={onDraftChange}
        idPrefix="manual-char"
      />
      <div className="flex justify-end gap-2 pt-2">
        <Button variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button
          onClick={onAdd}
          disabled={!draft.name.trim()}
          className="gap-1.5"
        >
          <User className="size-4" />
          Add Character
        </Button>
      </div>
    </div>
  );
}
