// NPC card sub-components - linked entities and relationship sections

import { Building2, MapPin as Map } from 'lucide-react';

import type { CampaignNPC, CampaignOrganization } from '@/lib/schemas/campaign';
import { RemovableBadge } from './entity-modals';
import {
  NPCRelationshipBadgeList,
  OrgRelationshipBadgeList,
} from './entity-relationship-components';
import {
  NPCAlliesSection,
  NPCEnemiesSection,
  NPCKnownLocationsSection,
  NPCOrganizationsSection,
} from './npc-card-sections';

// =====================================================================================
// Shared Sub-components
// =====================================================================================

interface LinkedBadgeListProps {
  ids: string[];
  emptyMessage: string;
  icon: React.ReactNode;
  getName: (id: string) => string;
  onRemove: (id: string) => void;
}

function LinkedBadgeList({
  ids,
  emptyMessage,
  icon,
  getName,
  onRemove,
}: LinkedBadgeListProps) {
  if (ids.length === 0) {
    return (
      <span className="text-muted-foreground text-sm">{emptyMessage}</span>
    );
  }
  return ids.map(id => (
    <RemovableBadge key={id} icon={icon} onRemove={() => onRemove(id)}>
      {getName(id)}
    </RemovableBadge>
  ));
}

// =====================================================================================
// Linked Entities Sub-component (orgs + locations)
// =====================================================================================

interface NPCLinkedEntitiesSectionProps {
  orgIds: string[];
  locationIds: string[];
  getOrgName: (id: string) => string;
  getLocationName: (id: string) => string;
  onRemoveOrg: (id: string) => void;
  onRemoveLocation: (id: string) => void;
  onOpenOrgPicker: () => void;
  onOpenLocationPicker: () => void;
}

export function NPCLinkedEntitiesSection({
  orgIds,
  locationIds,
  getOrgName,
  getLocationName,
  onRemoveOrg,
  onRemoveLocation,
  onOpenOrgPicker,
  onOpenLocationPicker,
}: NPCLinkedEntitiesSectionProps) {
  return (
    <>
      <NPCOrganizationsSection onOpenPicker={onOpenOrgPicker}>
        <LinkedBadgeList
          ids={orgIds}
          emptyMessage="No organizations linked"
          icon={<Building2 className="h-3 w-3" />}
          getName={getOrgName}
          onRemove={onRemoveOrg}
        />
      </NPCOrganizationsSection>

      <NPCKnownLocationsSection onOpenPicker={onOpenLocationPicker}>
        <LinkedBadgeList
          ids={locationIds}
          emptyMessage="No locations linked"
          icon={<Map className="h-3 w-3" />}
          getName={getLocationName}
          onRemove={onRemoveLocation}
        />
      </NPCKnownLocationsSection>
    </>
  );
}

// =====================================================================================
// Relationships Sub-component (allies + enemies)
// =====================================================================================

interface NPCRelationshipsSectionProps {
  otherNPCs: CampaignNPC[];
  organizations: CampaignOrganization[];
  allyNpcIds: string[];
  enemyNpcIds: string[];
  allyOrgIds: string[];
  enemyOrgIds: string[];
  onToggleAllyNpc: (id: string) => void;
  onToggleEnemyNpc: (id: string) => void;
  onToggleAllyOrg: (id: string) => void;
  onToggleEnemyOrg: (id: string) => void;
  onOpenAllyNPCPicker: () => void;
  onOpenEnemyNPCPicker: () => void;
  onOpenAllyOrgPicker: () => void;
  onOpenEnemyOrgPicker: () => void;
}

export function NPCRelationshipsSection({
  otherNPCs,
  organizations,
  allyNpcIds,
  enemyNpcIds,
  allyOrgIds,
  enemyOrgIds,
  onToggleAllyNpc,
  onToggleEnemyNpc,
  onToggleAllyOrg,
  onToggleEnemyOrg,
  onOpenAllyNPCPicker,
  onOpenEnemyNPCPicker,
  onOpenAllyOrgPicker,
  onOpenEnemyOrgPicker,
}: NPCRelationshipsSectionProps) {
  return (
    <>
      {/* Allies Section */}
      <NPCAlliesSection
        alliesNPCContent={
          <NPCRelationshipBadgeList
            label="Allied NPCs"
            npcs={otherNPCs}
            selectedIds={allyNpcIds}
            onToggle={onToggleAllyNpc}
            onAddClick={onOpenAllyNPCPicker}
          />
        }
        alliesOrgContent={
          <OrgRelationshipBadgeList
            label="Allied Organizations"
            organizations={organizations}
            selectedIds={allyOrgIds}
            onToggle={onToggleAllyOrg}
            onAddClick={onOpenAllyOrgPicker}
          />
        }
      />

      {/* Enemies Section */}
      <NPCEnemiesSection
        enemiesNPCContent={
          <NPCRelationshipBadgeList
            label="Enemy NPCs"
            npcs={otherNPCs}
            selectedIds={enemyNpcIds}
            onToggle={onToggleEnemyNpc}
            onAddClick={onOpenEnemyNPCPicker}
            isEnemy
          />
        }
        enemiesOrgContent={
          <OrgRelationshipBadgeList
            label="Enemy Organizations"
            organizations={organizations}
            selectedIds={enemyOrgIds}
            onToggle={onToggleEnemyOrg}
            onAddClick={onOpenEnemyOrgPicker}
            isEnemy
          />
        }
      />
    </>
  );
}
