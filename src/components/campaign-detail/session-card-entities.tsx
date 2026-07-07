import { Building2, Map, Plus, Scroll, Sparkles, User, X } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import type {
  CampaignLocation,
  CampaignNPC,
  CampaignOrganization,
  CampaignQuest,
  SessionNPCInvolvement,
} from '@/lib/schemas/campaign';

import { EntityBadgeList, RemovableBadge } from './entity-modals';

interface SessionNPCsSectionProps {
  npcsInvolved: SessionNPCInvolvement[];
  npcs: CampaignNPC[];
  onOpenNpcPicker: () => void;
  onEditNPC: (inv: SessionNPCInvolvement) => void;
  onRemoveNPC: (npcId: string) => void;
}

export function SessionNPCsSection({
  npcsInvolved,
  npcs,
  onOpenNpcPicker,
  onEditNPC,
  onRemoveNPC,
}: SessionNPCsSectionProps) {
  const getNpcName = (id: string) =>
    npcs.find(n => n.id === id)?.name ?? 'Unknown';

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <Label className="flex items-center gap-2 text-sm font-medium">
          <User className="h-4 w-4 text-blue-500" />
          NPCs Involved
        </Label>
        <Button variant="outline" size="sm" onClick={onOpenNpcPicker}>
          <Plus className="mr-1 h-3 w-3" />
          Add NPC
        </Button>
      </div>

      {npcsInvolved.length === 0 ? (
        <div className="text-muted-foreground rounded-lg border border-dashed p-4 text-center text-sm">
          No NPCs added yet. Click "Add NPC" to include characters in this
          session.
        </div>
      ) : (
        <div className="grid gap-2 md:grid-cols-2">
          {npcsInvolved.map(inv => (
            <Card key={inv.id} className="bg-muted/20">
              <CardContent className="p-3">
                <div className="flex items-start justify-between">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <User className="h-4 w-4 flex-shrink-0 text-blue-500" />
                      <span className="truncate font-medium">
                        {getNpcName(inv.npcId)}
                      </span>
                    </div>
                    {inv.role && (
                      <p className="text-muted-foreground mt-1 text-sm">
                        Role: {inv.role}
                      </p>
                    )}
                    {inv.actionsTaken && (
                      <p className="text-muted-foreground truncate text-xs">
                        Actions: {inv.actionsTaken}
                      </p>
                    )}
                  </div>
                  <div className="flex gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7"
                      onClick={() => onEditNPC(inv)}
                    >
                      <Sparkles className="h-3 w-3" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-destructive h-7 w-7"
                      onClick={() => onRemoveNPC(inv.npcId)}
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

interface SessionLocationsSectionProps {
  locationIds: string[];
  locations: CampaignLocation[];
  onOpenLocationPicker: () => void;
  onRemoveLocation: (id: string) => void;
}

export function SessionLocationsSection({
  locationIds,
  locations,
  onOpenLocationPicker,
  onRemoveLocation,
}: SessionLocationsSectionProps) {
  const getLocationName = (id: string) =>
    locations.find(l => l.id === id)?.name ?? 'Unknown';

  return (
    <EntityBadgeList
      label="Locations Visited"
      icon={<Map className="h-3 w-3" />}
      iconColor="text-emerald-500"
      emptyText="No locations added"
      onAdd={onOpenLocationPicker}
      addLabel="Add Location"
    >
      {locationIds.map(id => (
        <RemovableBadge
          key={id}
          icon={<Map className="h-3 w-3" />}
          onRemove={() => onRemoveLocation(id)}
        >
          {getLocationName(id)}
        </RemovableBadge>
      ))}
    </EntityBadgeList>
  );
}

interface SessionQuestsSectionProps {
  questIds: string[];
  quests: CampaignQuest[];
  onOpenQuestPicker: () => void;
  onRemoveQuest: (id: string) => void;
}

export function SessionQuestsSection({
  questIds,
  quests,
  onOpenQuestPicker,
  onRemoveQuest,
}: SessionQuestsSectionProps) {
  const getQuestTitle = (id: string) =>
    quests.find(q => q.id === id)?.title ?? 'Unknown';

  return (
    <EntityBadgeList
      label="Quests Involved"
      icon={<Scroll className="h-3 w-3" />}
      iconColor="text-amber-500"
      emptyText="No quests linked"
      onAdd={onOpenQuestPicker}
      addLabel="Add Quest"
    >
      {questIds.map(id => (
        <RemovableBadge
          key={id}
          icon={<Scroll className="h-3 w-3" />}
          onRemove={() => onRemoveQuest(id)}
        >
          {getQuestTitle(id)}
        </RemovableBadge>
      ))}
    </EntityBadgeList>
  );
}

interface SessionOrganizationsSectionProps {
  organizationIds: string[];
  organizations: CampaignOrganization[];
  onOpenOrgPicker: () => void;
  onRemoveOrganization: (id: string) => void;
}

export function SessionOrganizationsSection({
  organizationIds,
  organizations,
  onOpenOrgPicker,
  onRemoveOrganization,
}: SessionOrganizationsSectionProps) {
  const getOrgName = (id: string) =>
    organizations.find(o => o.id === id)?.name ?? 'Unknown';

  return (
    <EntityBadgeList
      label="Organizations Referenced"
      icon={<Building2 className="h-3 w-3" />}
      iconColor="text-purple-500"
      emptyText="No organizations linked"
      onAdd={onOpenOrgPicker}
      addLabel="Add Organization"
    >
      {organizationIds.map(id => (
        <RemovableBadge
          key={id}
          icon={<Building2 className="h-3 w-3" />}
          onRemove={() => onRemoveOrganization(id)}
        >
          {getOrgName(id)}
        </RemovableBadge>
      ))}
    </EntityBadgeList>
  );
}
