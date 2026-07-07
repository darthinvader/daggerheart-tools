/**
 * Entity picker modals — NPC picker.
 *
 * Select an existing NPC or create a new one, with optional involvement
 * fields (role, actions, notes, linked locations/quests).
 */
import { Search, User } from 'lucide-react';
import { useState } from 'react';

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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type {
  CampaignLocation,
  CampaignNPC,
  CampaignQuest,
} from '@/lib/schemas/campaign';
import { toggleArrayItem } from '@/lib/utils';

import {
  NPCInvolvementFieldsSection,
  NPCListSection,
} from './entity-modal-sections';
import { NPC_STATUS_OPTIONS } from './entity-modals-constants';

export interface NPCPickerResult {
  npcId: string;
  npcName: string;
  role: string;
  actionsTaken: string;
  notes: string;
  locationIds: string[];
  questIds: string[];
}

interface NPCPickerModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  npcs: CampaignNPC[];
  locations: CampaignLocation[];
  quests: CampaignQuest[];
  selectedNpcIds: string[];
  onSelectNPC: (result: NPCPickerResult) => void;
  onCreateNPC: (name: string) => Promise<string>; // Returns new NPC ID
  title?: string;
  description?: string;
  showInvolvementFields?: boolean;
}

export function NPCPickerModal({
  open,
  onOpenChange,
  npcs,
  locations,
  quests,
  selectedNpcIds,
  onSelectNPC,
  onCreateNPC,
  title = 'Add NPC',
  description = 'Select an existing NPC or create a new one',
  showInvolvementFields = false,
}: NPCPickerModalProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedNpc, setSelectedNpc] = useState<CampaignNPC | null>(null);
  const [newNpcName, setNewNpcName] = useState('');
  const [role, setRole] = useState('');
  const [actionsTaken, setActionsTaken] = useState('');
  const [notes, setNotes] = useState('');
  const [selectedLocations, setSelectedLocations] = useState<string[]>([]);
  const [selectedQuests, setSelectedQuests] = useState<string[]>([]);
  const [isCreating, setIsCreating] = useState(false);

  const filteredNpcs = npcs.filter(npc => {
    const query = searchQuery.toLowerCase();
    if (!query) return true;
    return (
      npc.name.toLowerCase().includes(query) ||
      (npc.titleRole ?? '').toLowerCase().includes(query)
    );
  });

  const availableNpcs = filteredNpcs.filter(
    npc => !selectedNpcIds.includes(npc.id)
  );

  const resetState = () => {
    setSearchQuery('');
    setSelectedNpc(null);
    setNewNpcName('');
    setRole('');
    setActionsTaken('');
    setNotes('');
    setSelectedLocations([]);
    setSelectedQuests([]);
    setIsCreating(false);
  };

  const handleClose = () => {
    resetState();
    onOpenChange(false);
  };

  const handleConfirm = async () => {
    if (selectedNpc) {
      onSelectNPC({
        npcId: selectedNpc.id,
        npcName: selectedNpc.name,
        role,
        actionsTaken,
        notes,
        locationIds: selectedLocations,
        questIds: selectedQuests,
      });
      handleClose();
    } else if (newNpcName.trim()) {
      setIsCreating(true);
      try {
        const newId = await onCreateNPC(newNpcName.trim());
        onSelectNPC({
          npcId: newId,
          npcName: newNpcName.trim(),
          role,
          actionsTaken,
          notes,
          locationIds: selectedLocations,
          questIds: selectedQuests,
        });
        handleClose();
      } finally {
        setIsCreating(false);
      }
    }
  };

  const toggleLocation = (locationId: string) => {
    setSelectedLocations(prev => toggleArrayItem(prev, locationId));
  };

  const toggleQuest = (questId: string) => {
    setSelectedQuests(prev => toggleArrayItem(prev, questId));
  };

  const getStatusColor = (status: string) =>
    NPC_STATUS_OPTIONS.find(s => s.value === status)?.color ?? '';

  const canConfirm = selectedNpc !== null || newNpcName.trim().length > 0;

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <User className="h-5 w-5" />
            {title}
          </DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="select" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="select">Select Existing</TabsTrigger>
            <TabsTrigger value="create">Create New</TabsTrigger>
          </TabsList>

          <TabsContent value="select" className="space-y-4">
            <div className="relative">
              <Search className="text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
              <Input
                aria-label="Search NPCs"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search NPCs..."
                className="pl-10"
              />
            </div>

            <NPCListSection
              npcs={availableNpcs}
              selectedNpc={selectedNpc}
              onSelectNpc={setSelectedNpc}
              getStatusColor={getStatusColor}
              emptyMessage={
                npcs.length === 0 ? 'No NPCs created yet' : 'No matching NPCs'
              }
            />
          </TabsContent>

          <TabsContent value="create" className="space-y-4">
            <div className="space-y-2">
              <Label>NPC Name</Label>
              <Input
                value={newNpcName}
                onChange={e => setNewNpcName(e.target.value)}
                placeholder="Enter NPC name..."
              />
            </div>
          </TabsContent>
        </Tabs>

        {showInvolvementFields && (selectedNpc || newNpcName.trim()) && (
          <NPCInvolvementFieldsSection
            role={role}
            actionsTaken={actionsTaken}
            notes={notes}
            onRoleChange={setRole}
            onActionsTakenChange={setActionsTaken}
            onNotesChange={setNotes}
            locations={locations}
            selectedLocations={selectedLocations}
            onToggleLocation={toggleLocation}
            quests={quests}
            selectedQuests={selectedQuests}
            onToggleQuest={toggleQuest}
          />
        )}

        <DialogFooter>
          <Button variant="outline" onClick={handleClose}>
            Cancel
          </Button>
          <Button onClick={handleConfirm} disabled={!canConfirm || isCreating}>
            {isCreating
              ? 'Creating...'
              : selectedNpc
                ? 'Add NPC'
                : 'Create & Add'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
