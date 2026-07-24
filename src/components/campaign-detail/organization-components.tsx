// Organization components - Enhanced with consistent modal-based entity selection

import { Building2, Plus } from 'lucide-react';
import { useDeferredValue, useMemo, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type {
  CampaignLocation,
  CampaignNPC,
  CampaignOrganization,
  CampaignQuest,
} from '@/lib/schemas/campaign';
import { EntityFilterBanner } from './entity-filter-banner';
import { entityCardDomId, useEntityAddFocus } from './entity-list-utils';
import {
  ORGANIZATION_TYPE_OPTIONS,
  OrganizationCard,
} from './organization-card';
import { QuickAddDialog } from './quick-add-dialog';
import { useOrganizationEntityHandlers } from './use-organization-entity-handlers';

type OrganizationType = CampaignOrganization['type'];

interface EditableOrganizationsProps {
  organizations: CampaignOrganization[];
  npcs: CampaignNPC[];
  locations: CampaignLocation[];
  quests: CampaignQuest[];
  campaignId: string;
  onSaveStart: () => void;
  onPendingChange: () => void;
  onSaveEnd: () => void;
  onOrganizationsChange: () => void;
  onNPCsChange?: () => void;
  onLocationsChange?: () => void;
  onQuestsChange?: () => void;
}

export function EditableOrganizations({
  organizations,
  npcs,
  locations,
  quests,
  campaignId,
  onSaveStart,
  onPendingChange,
  onSaveEnd,
  onOrganizationsChange,
  onNPCsChange,
  onLocationsChange,
  onQuestsChange,
}: EditableOrganizationsProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [typeFilter, setTypeFilter] = useState<OrganizationType | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const deferredSearchQuery = useDeferredValue(searchQuery);
  const [addDialogOpen, setAddDialogOpen] = useState(false);

  // Entity CRUD handlers (extracted hook)
  const {
    handleAddOrganization,
    handleUpdateOrganization,
    handleDeleteOrganization,
    handleCreateNPC,
    handleCreateLocation,
    handleCreateQuest,
    handleCreateOrganization,
  } = useOrganizationEntityHandlers({
    campaignId,
    onSaveStart,
    onSaveEnd,
    onOrganizationsChange,
    onNPCsChange,
    onLocationsChange,
    onQuestsChange,
  });

  const focusAfterAdd = useEntityAddFocus('organization');

  const clearFilters = () => {
    setSearchQuery('');
    setTypeFilter(null);
  };

  const handleConfirmAdd = async (name: string) => {
    const created = await handleAddOrganization(name);
    if (created) {
      focusAfterAdd(created.id, {
        expand: id => setExpandedId(id),
        clearFilters,
      });
    }
  };

  const filteredOrganizations = useMemo(
    () =>
      organizations
        .filter(org => (typeFilter ? org.type === typeFilter : true))
        .filter(org => {
          const query = deferredSearchQuery.trim().toLowerCase();
          if (!query) return true;
          return [org.name, org.type, org.tags.join(' ')]
            .join(' ')
            .toLowerCase()
            .includes(query);
        }),
    [organizations, typeFilter, deferredSearchQuery]
  );

  const sortedOrganizations = useMemo(
    () =>
      [...filteredOrganizations].sort((a, b) => a.name.localeCompare(b.name)),
    [filteredOrganizations]
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <Button
          onClick={() => setAddDialogOpen(true)}
          className="w-full sm:w-auto"
        >
          <Plus className="mr-2 h-4 w-4" />
          Add Organization
        </Button>
        <div className="relative flex-1">
          <Input
            value={searchQuery}
            onChange={event => setSearchQuery(event.target.value)}
            placeholder="Search organizations..."
            className="pr-8 pl-9"
          />
          <Building2 className="text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="text-muted-foreground hover:text-foreground absolute top-1/2 right-2 h-4 w-4 -translate-y-1/2"
            >
              ×
            </button>
          )}
        </div>
        <Select
          value={typeFilter ?? 'all'}
          onValueChange={value =>
            setTypeFilter(value === 'all' ? null : (value as OrganizationType))
          }
        >
          <SelectTrigger className="w-full sm:w-40">
            <SelectValue placeholder="Filter by type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            {ORGANIZATION_TYPE_OPTIONS.map(option => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <EntityFilterBanner
        hiddenCount={organizations.length - sortedOrganizations.length}
        onClear={clearFilters}
      />

      {organizations.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="py-12">
            <EmptyState
              icon={Building2}
              title="No organizations created yet"
              description="Create the guilds, governments, cults, and factions that shape your world. Track their goals, resources, and relationships with the party."
              action={{
                label: 'Add First Organization',
                onClick: () => setAddDialogOpen(true),
                variant: 'outline',
              }}
            />
          </CardContent>
        </Card>
      ) : sortedOrganizations.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="py-12">
            <EmptyState
              icon={Building2}
              title="No organizations found"
              description="Try adjusting your search or filters to find what you're looking for."
              action={{
                label: 'Clear Filters',
                onClick: () => {
                  setSearchQuery('');
                  setTypeFilter(null);
                },
                variant: 'outline',
              }}
            />
          </CardContent>
        </Card>
      ) : (
        sortedOrganizations.map(organization => (
          <div
            key={organization.id}
            id={entityCardDomId('organization', organization.id)}
          >
            <OrganizationCard
              organization={organization}
              npcs={npcs}
              locations={locations}
              quests={quests}
              otherOrganizations={organizations.filter(
                o => o.id !== organization.id
              )}
              isExpanded={expandedId === organization.id}
              onToggle={() =>
                setExpandedId(
                  expandedId === organization.id ? null : organization.id
                )
              }
              onUpdate={updates =>
                handleUpdateOrganization(organization.id, updates)
              }
              onDelete={() => handleDeleteOrganization(organization.id)}
              onCreateNPC={handleCreateNPC}
              onCreateLocation={handleCreateLocation}
              onCreateQuest={handleCreateQuest}
              onCreateOrganization={handleCreateOrganization}
              onSaveStart={onSaveStart}
              onPendingChange={onPendingChange}
            />
          </div>
        ))
      )}

      <QuickAddDialog
        open={addDialogOpen}
        onOpenChange={setAddDialogOpen}
        title="Add New Organization"
        label="Add Organization"
        fieldLabel="Organization name"
        placeholder="e.g. The Silver Compact"
        defaultName="New Organization"
        description="Guilds, factions, governments, and other groups in your world."
        onConfirm={handleConfirmAdd}
      />
    </div>
  );
}
