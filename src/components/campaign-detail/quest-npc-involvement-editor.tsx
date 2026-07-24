import { Clock, MapPin as Map, User } from 'lucide-react';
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
import { ScrollArea } from '@/components/ui/scroll-area';
import { Textarea } from '@/components/ui/textarea';
import type {
  CampaignLocation,
  QuestNPCInvolvement,
  SessionNote,
} from '@/lib/schemas/campaign';

interface QuestNPCInvolvementEditorModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  involvement: QuestNPCInvolvement;
  npcName: string;
  locations: CampaignLocation[];
  sessions: SessionNote[];
  onSave: (involvement: QuestNPCInvolvement) => void;
}

export function QuestNPCInvolvementEditorModal({
  open,
  onOpenChange,
  involvement,
  npcName,
  locations,
  sessions,
  onSave,
}: QuestNPCInvolvementEditorModalProps) {
  const [local, setLocal] = useState(involvement);

  const handleSave = () => {
    onSave(local);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <User className="h-5 w-5 text-blue-500" />
            Edit NPC Involvement: {npcName}
          </DialogTitle>
          <DialogDescription>
            Update this NPC's role and involvement in the quest
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label className="text-xs">Role in Quest</Label>
            <Input
              value={local.role ?? ''}
              onChange={e => setLocal({ ...local, role: e.target.value })}
              placeholder="e.g., Quest giver, Antagonist, Ally..."
            />
          </div>

          <div className="space-y-2">
            <Label className="text-xs">Actions Taken</Label>
            <Textarea
              value={local.actionsTaken ?? ''}
              onChange={e =>
                setLocal({ ...local, actionsTaken: e.target.value })
              }
              placeholder="What has this NPC done in relation to this quest?"
              rows={2}
            />
          </div>

          <div className="space-y-2">
            <Label className="text-xs">Notes</Label>
            <Textarea
              value={local.notes ?? ''}
              onChange={e => setLocal({ ...local, notes: e.target.value })}
              placeholder="Additional notes about their involvement..."
              rows={2}
            />
          </div>

          {/* Related Locations */}
          <div className="space-y-2">
            <Label className="flex items-center gap-2 text-xs">
              <Map className="h-3 w-3 text-green-500" />
              Related Locations
            </Label>
            <ScrollArea className="h-24">
              <div className="flex flex-wrap gap-1">
                {locations.map(loc => {
                  const isSelected = (local.locationIds ?? []).includes(loc.id);
                  return (
                    <Badge
                      key={loc.id}
                      variant={isSelected ? 'default' : 'outline'}
                      className="cursor-pointer"
                      onClick={() => {
                        setLocal(prev => ({
                          ...prev,
                          locationIds: isSelected
                            ? (prev.locationIds ?? []).filter(
                                id => id !== loc.id
                              )
                            : [...(prev.locationIds ?? []), loc.id],
                        }));
                      }}
                    >
                      {loc.name}
                    </Badge>
                  );
                })}
              </div>
            </ScrollArea>
          </div>

          {/* Related Sessions */}
          <div className="space-y-2">
            <Label className="flex items-center gap-2 text-xs">
              <Clock className="h-3 w-3 text-amber-500" />
              Related Sessions
            </Label>
            <ScrollArea className="h-24">
              <div className="flex flex-wrap gap-1">
                {sessions.map(session => {
                  const isSelected = (local.sessionIds ?? []).includes(
                    session.id
                  );
                  return (
                    <Badge
                      key={session.id}
                      variant={isSelected ? 'default' : 'outline'}
                      className="cursor-pointer"
                      onClick={() => {
                        setLocal(prev => ({
                          ...prev,
                          sessionIds: isSelected
                            ? (prev.sessionIds ?? []).filter(
                                id => id !== session.id
                              )
                            : [...(prev.sessionIds ?? []), session.id],
                        }));
                      }}
                    >
                      {session.title || `Session ${session.sessionNumber}`}
                    </Badge>
                  );
                })}
              </div>
            </ScrollArea>
          </div>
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
