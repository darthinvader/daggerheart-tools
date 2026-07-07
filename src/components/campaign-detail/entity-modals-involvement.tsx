/**
 * Entity picker modals — NPC involvement editor.
 *
 * Edits an NPC's role/actions/notes and linked locations/quests for a
 * specific session or quest context.
 */
import { Map, Scroll, User } from 'lucide-react';
import { useState } from 'react';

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
import { Textarea } from '@/components/ui/textarea';
import type { CampaignLocation, CampaignQuest } from '@/lib/schemas/campaign';
import { toggleArrayItem } from '@/lib/utils';

interface NPCInvolvementEditorProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  npcName: string;
  role: string;
  actionsTaken: string;
  notes: string;
  locationIds: string[];
  questIds: string[];
  locations: CampaignLocation[];
  quests: CampaignQuest[];
  onSave: (data: {
    role: string;
    actionsTaken: string;
    notes: string;
    locationIds: string[];
    questIds: string[];
  }) => void;
}

export function NPCInvolvementEditorModal({
  open,
  onOpenChange,
  npcName,
  role: initialRole,
  actionsTaken: initialActionsTaken,
  notes: initialNotes,
  locationIds: initialLocationIds,
  questIds: initialQuestIds,
  locations,
  quests,
  onSave,
}: NPCInvolvementEditorProps) {
  const [role, setRole] = useState(initialRole);
  const [actionsTaken, setActionsTaken] = useState(initialActionsTaken);
  const [notes, setNotes] = useState(initialNotes);
  const [selectedLocations, setSelectedLocations] =
    useState<string[]>(initialLocationIds);
  const [selectedQuests, setSelectedQuests] =
    useState<string[]>(initialQuestIds);

  const handleSave = () => {
    onSave({
      role,
      actionsTaken,
      notes,
      locationIds: selectedLocations,
      questIds: selectedQuests,
    });
    onOpenChange(false);
  };

  const toggleLocation = (locationId: string) => {
    setSelectedLocations(prev => toggleArrayItem(prev, locationId));
  };

  const toggleQuest = (questId: string) => {
    setSelectedQuests(prev => toggleArrayItem(prev, questId));
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <User className="h-5 w-5" />
            Edit NPC Involvement: {npcName}
          </DialogTitle>
          <DialogDescription>
            Update how this NPC was involved in the session
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label className="text-xs">Role</Label>
              <Input
                value={role}
                onChange={e => setRole(e.target.value)}
                placeholder="e.g., Quest Giver, Antagonist, Guide..."
              />
            </div>
            <div className="space-y-2">
              <Label className="text-xs">Actions Taken</Label>
              <Input
                value={actionsTaken}
                onChange={e => setActionsTaken(e.target.value)}
                placeholder="What did they do?"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-xs">Notes</Label>
            <Textarea
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder="Additional details about this NPC's involvement..."
              rows={3}
            />
          </div>

          {locations.length > 0 && (
            <div className="space-y-2">
              <Label className="flex items-center gap-2 text-xs">
                <Map className="h-3 w-3" />
                Locations where NPC appeared
              </Label>
              <div className="flex flex-wrap gap-2">
                {locations.map(location => (
                  <Badge
                    key={location.id}
                    variant={
                      selectedLocations.includes(location.id)
                        ? 'default'
                        : 'outline'
                    }
                    className="cursor-pointer"
                    onClick={() => toggleLocation(location.id)}
                  >
                    <Map className="mr-1 h-3 w-3" />
                    {location.name}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {quests.length > 0 && (
            <div className="space-y-2">
              <Label className="flex items-center gap-2 text-xs">
                <Scroll className="h-3 w-3" />
                Quests NPC was involved in
              </Label>
              <div className="flex flex-wrap gap-2">
                {quests.map(quest => (
                  <Badge
                    key={quest.id}
                    variant={
                      selectedQuests.includes(quest.id) ? 'default' : 'outline'
                    }
                    className="cursor-pointer"
                    onClick={() => toggleQuest(quest.id)}
                  >
                    <Scroll className="mr-1 h-3 w-3" />
                    {quest.title}
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSave}>Save Changes</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
