/**
 * NPC card sections — relationship clusters.
 *
 * Labeled badge clusters for organizations, known locations, allies, and
 * enemies. Each renders a header with an add button (where applicable) and a
 * flex-wrap container of badges passed in as children.
 */
import { Building2, Heart, Map, Swords } from 'lucide-react';
import type { ReactNode } from 'react';

import { Button } from '@/components/ui/button';

interface NPCOrganizationsSectionProps {
  children: ReactNode;
  onOpenPicker: () => void;
}

export function NPCOrganizationsSection({
  children,
  onOpenPicker,
}: NPCOrganizationsSectionProps) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="flex items-center gap-2 text-sm font-medium">
          <Building2 className="h-3 w-3 text-purple-500" />
          Organizations
        </span>
        <Button
          variant="ghost"
          size="sm"
          className="h-6 gap-1 px-2 text-xs"
          onClick={onOpenPicker}
        >
          Add Organization
        </Button>
      </div>
      <div className="flex flex-wrap gap-1.5">{children}</div>
    </div>
  );
}

interface NPCKnownLocationsSectionProps {
  children: ReactNode;
  onOpenPicker: () => void;
}

export function NPCKnownLocationsSection({
  children,
  onOpenPicker,
}: NPCKnownLocationsSectionProps) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="flex items-center gap-2 text-sm font-medium">
          <Map className="h-3 w-3 text-emerald-500" />
          Known Locations
        </span>
        <Button
          variant="ghost"
          size="sm"
          className="h-6 gap-1 px-2 text-xs"
          onClick={onOpenPicker}
        >
          Add Location
        </Button>
      </div>
      <div className="flex flex-wrap gap-1.5">{children}</div>
    </div>
  );
}

interface NPCAlliesSectionProps {
  alliesNPCContent: ReactNode;
  alliesOrgContent: ReactNode;
}

export function NPCAlliesSection({
  alliesNPCContent,
  alliesOrgContent,
}: NPCAlliesSectionProps) {
  return (
    <div className="space-y-4">
      <h4 className="flex items-center gap-2 font-medium text-green-600">
        <Heart className="h-4 w-4" />
        Allies
      </h4>
      {alliesNPCContent}
      {alliesOrgContent}
    </div>
  );
}

interface NPCEnemiesSectionProps {
  enemiesNPCContent: ReactNode;
  enemiesOrgContent: ReactNode;
}

export function NPCEnemiesSection({
  enemiesNPCContent,
  enemiesOrgContent,
}: NPCEnemiesSectionProps) {
  return (
    <div className="space-y-4">
      <h4 className="flex items-center gap-2 font-medium text-red-600">
        <Swords className="h-4 w-4" />
        Enemies
      </h4>
      {enemiesNPCContent}
      {enemiesOrgContent}
    </div>
  );
}
