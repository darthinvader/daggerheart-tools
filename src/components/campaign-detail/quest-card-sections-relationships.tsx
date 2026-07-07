/**
 * Quest card sections — relationship clusters.
 *
 * NPCs involved, related locations, organizations, and session appearances.
 */
import { Building2, Calendar, Edit2, Map, Plus, User, X } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import type {
  CampaignLocation,
  CampaignNPC,
  QuestNPCInvolvement,
  SessionNote,
} from '@/lib/schemas/campaign';

interface QuestNPCsSectionProps {
  npcsInvolved: QuestNPCInvolvement[];
  npcs: CampaignNPC[];
  onOpenNpcPicker: () => void;
  onEditNPC: (inv: QuestNPCInvolvement) => void;
  onRemoveNPC: (npcId: string) => void;
}

export function QuestNPCsSection({
  npcsInvolved,
  npcs,
  onOpenNpcPicker,
  onEditNPC,
  onRemoveNPC,
}: QuestNPCsSectionProps) {
  const getNpcName = (id: string) =>
    npcs.find(n => n.id === id)?.name ?? 'Unknown';

  return (
    <div className="space-y-4">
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
          No NPCs involved in this quest
        </div>
      ) : (
        <div className="grid gap-2 md:grid-cols-2">
          {npcsInvolved.map(inv => (
            <Card key={inv.npcId} className="bg-muted/20">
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
                      <Edit2 className="h-3 w-3" />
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

interface QuestSessionAppearancesSectionProps {
  sessionAppearances: SessionAppearance[];
  sessions: SessionNote[];
  npcs: CampaignNPC[];
  locations: CampaignLocation[];
}

interface SessionAppearance {
  sessionId?: string;
  sessionNumber?: number;
  sessionTitle?: string;
  notes?: string;
}

export function QuestSessionAppearancesSection({
  sessionAppearances,
  sessions,
  npcs,
  locations,
}: QuestSessionAppearancesSectionProps) {
  if (sessionAppearances.length === 0) return null;

  return (
    <div className="space-y-2">
      <Label className="flex items-center gap-2 text-xs">
        <Calendar className="h-3 w-3 text-blue-500" />
        Session Appearances
      </Label>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {sessionAppearances.map((appearance, idx) => {
          const session = sessions.find(s => s.id === appearance.sessionId);
          const sessionNPCs = session?.npcsInvolved ?? [];
          const sessionLocationIds = session?.locationIds ?? [];

          return (
            <Card key={appearance.sessionId ?? idx} className="bg-muted/20">
              <CardContent className="p-2">
                <div className="flex items-center gap-2">
                  <Calendar className="h-3 w-3 flex-shrink-0 text-blue-500" />
                  <div className="min-w-0 flex-1 truncate text-sm font-medium">
                    S{appearance.sessionNumber}
                    {appearance.sessionTitle && `: ${appearance.sessionTitle}`}
                  </div>
                </div>
                {appearance.notes && (
                  <p className="text-muted-foreground mt-1 line-clamp-2 text-xs">
                    {appearance.notes}
                  </p>
                )}
                {sessionNPCs.length > 0 && (
                  <div className="mt-1 flex flex-wrap gap-1">
                    {sessionNPCs.map(npcInv => {
                      const npc = npcs.find(n => n.id === npcInv.npcId);
                      return (
                        <Badge
                          key={npcInv.id}
                          variant="outline"
                          className="gap-0.5 px-1 py-0 text-[10px]"
                        >
                          <User className="h-2 w-2" />
                          {npc?.name ?? npcInv.npcName ?? 'Unknown'}
                          {npcInv.role && ` (${npcInv.role})`}
                        </Badge>
                      );
                    })}
                  </div>
                )}
                {sessionLocationIds.length > 0 && (
                  <div className="mt-1 flex flex-wrap gap-1">
                    {sessionLocationIds.map(locId => {
                      const loc = locations.find(l => l.id === locId);
                      return (
                        <Badge
                          key={locId}
                          variant="outline"
                          className="gap-0.5 px-1 py-0 text-[10px]"
                        >
                          <Map className="h-2 w-2" />
                          {loc?.name ?? 'Unknown'}
                        </Badge>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

interface QuestLocationsSectionProps {
  locationIds: string[];
  locations: CampaignLocation[];
  onAddLocation: () => void;
  onRemoveLocation: (id: string) => void;
}

export function QuestLocationsSection({
  locationIds,
  locations,
  onAddLocation,
  onRemoveLocation,
}: QuestLocationsSectionProps) {
  const getLocationName = (id: string) =>
    locations.find(l => l.id === id)?.name ?? 'Unknown';

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <Label className="flex items-center gap-2 text-xs">
          <Map className="h-3 w-3 text-green-500" />
          Related Locations
        </Label>
        <Button
          variant="ghost"
          size="sm"
          onClick={onAddLocation}
          className="h-6 gap-1 px-2 text-xs"
        >
          <Plus className="h-3 w-3" />
          Add Location
        </Button>
      </div>
      {locationIds.length === 0 ? (
        <p className="text-muted-foreground text-xs italic">
          No locations linked
        </p>
      ) : (
        <div className="flex flex-wrap gap-1">
          {locationIds.map(id => (
            <Badge key={id} variant="secondary" className="gap-1 pr-1">
              <Map className="h-3 w-3" />
              {getLocationName(id)}
              <button
                type="button"
                onClick={() => onRemoveLocation(id)}
                className="hover:text-destructive ml-1"
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          ))}
        </div>
      )}
    </div>
  );
}

interface QuestOrganizationsSectionProps {
  organizationIds: string[];
  organizations: QuestOrganization[];
  onAddOrganization: () => void;
  onRemoveOrganization: (id: string) => void;
}

interface QuestOrganization {
  id: string;
  name: string;
}

export function QuestOrganizationsSection({
  organizationIds,
  organizations,
  onAddOrganization,
  onRemoveOrganization,
}: QuestOrganizationsSectionProps) {
  const getOrgName = (id: string) =>
    organizations.find(o => o.id === id)?.name ?? 'Unknown';

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <Label className="flex items-center gap-2 text-xs">
          <Building2 className="h-3 w-3 text-purple-500" />
          Organizations
        </Label>
        <Button
          variant="ghost"
          size="sm"
          onClick={onAddOrganization}
          className="h-6 gap-1 px-2 text-xs"
        >
          <Plus className="h-3 w-3" />
          Add Organization
        </Button>
      </div>
      {organizationIds.length === 0 ? (
        <p className="text-muted-foreground text-xs italic">
          No organizations linked
        </p>
      ) : (
        <div className="flex flex-wrap gap-1">
          {organizationIds.map(id => (
            <Badge key={id} variant="secondary" className="gap-1 pr-1">
              <Building2 className="h-3 w-3" />
              {getOrgName(id)}
              <button
                type="button"
                onClick={() => onRemoveOrganization(id)}
                className="hover:text-destructive ml-1"
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          ))}
        </div>
      )}
    </div>
  );
}
