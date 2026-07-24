// Quest components - Enhanced with NPC/PC involvement and organization links

import { Plus, Target } from 'lucide-react';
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
  SessionNote,
} from '@/lib/schemas/campaign';

import { EntityFilterBanner } from './entity-filter-banner';
import { entityCardDomId, useEntityAddFocus } from './entity-list-utils';
import { QuestCard } from './quest-card';
import {
  QUEST_STATUS_OPTIONS,
  QUEST_TYPE_OPTIONS,
} from './quest-card-sections';
import { QuickAddDialog } from './quick-add-dialog';
import { useQuestEntityHandlers } from './use-quest-entity-handlers';

interface EditableQuestsProps {
  quests: CampaignQuest[];
  npcs: CampaignNPC[];
  locations: CampaignLocation[];
  sessions: SessionNote[];
  organizations: CampaignOrganization[];
  campaignId: string;
  onSaveStart: () => void;
  onPendingChange: () => void;
  onSaveEnd: () => void;
  onQuestsChange: () => void;
  onNPCsChange?: () => void;
  onLocationsChange?: () => void;
  onOrganizationsChange?: () => void;
}

export function EditableQuests({
  quests,
  npcs,
  locations,
  sessions,
  organizations,
  campaignId,
  onSaveStart,
  onPendingChange,
  onSaveEnd,
  onQuestsChange,
  onNPCsChange,
  onLocationsChange,
  onOrganizationsChange,
}: EditableQuestsProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<
    CampaignQuest['status'] | null
  >(null);
  const [typeFilter, setTypeFilter] = useState<CampaignQuest['type'] | null>(
    null
  );
  const [searchQuery, setSearchQuery] = useState('');
  const deferredSearchQuery = useDeferredValue(searchQuery);
  const [addDialogOpen, setAddDialogOpen] = useState(false);

  // Entity CRUD handlers (extracted hook)
  const {
    handleAddQuest,
    handleUpdateQuest,
    handleDeleteQuest,
    handleCreateNPC,
    handleCreateLocation,
    handleCreateOrganization,
  } = useQuestEntityHandlers({
    campaignId,
    onSaveStart,
    onSaveEnd,
    onQuestsChange,
    onNPCsChange,
    onLocationsChange,
    onOrganizationsChange,
  });

  const focusAfterAdd = useEntityAddFocus('quest');

  const clearFilters = () => {
    setSearchQuery('');
    setStatusFilter(null);
    setTypeFilter(null);
  };

  const handleConfirmAdd = async (title: string) => {
    const created = await handleAddQuest(title);
    if (created) {
      focusAfterAdd(created.id, {
        expand: id => setExpandedId(id),
        clearFilters,
      });
    }
  };

  const filteredQuests = useMemo(
    () =>
      quests
        .filter(q => (statusFilter ? q.status === statusFilter : true))
        .filter(q => (typeFilter ? q.type === typeFilter : true))
        .filter(q => {
          const query = deferredSearchQuery.trim().toLowerCase();
          if (!query) return true;
          return [q.title, q.description, q.tags.join(' ')]
            .join(' ')
            .toLowerCase()
            .includes(query);
        }),
    [quests, statusFilter, typeFilter, deferredSearchQuery]
  );

  const priorityOrder = { urgent: 0, high: 1, medium: 2, low: 3 };
  const statusOrder = {
    active: 0,
    available: 1,
    completed: 2,
    failed: 3,
    abandoned: 4,
  };

  const sortedQuests = useMemo(
    () =>
      [...filteredQuests].sort((a, b) => {
        const statusDiff = statusOrder[a.status] - statusOrder[b.status];
        if (statusDiff !== 0) return statusDiff;
        return priorityOrder[a.priority] - priorityOrder[b.priority];
      }),
    [filteredQuests]
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <Button
          onClick={() => setAddDialogOpen(true)}
          className="w-full sm:w-auto"
        >
          <Plus className="mr-2 h-4 w-4" />
          Add Quest
        </Button>
        <div className="relative flex-1">
          <Input
            value={searchQuery}
            onChange={event => setSearchQuery(event.target.value)}
            placeholder="Search quests..."
            className="pr-8 pl-9"
          />
          <Target className="text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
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
        <div className="flex gap-2">
          <Select
            value={statusFilter ?? 'all'}
            onValueChange={v =>
              setStatusFilter(
                v === 'all' ? null : (v as CampaignQuest['status'])
              )
            }
          >
            <SelectTrigger className="w-full sm:w-32">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              {QUEST_STATUS_OPTIONS.map(option => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select
            value={typeFilter ?? 'all'}
            onValueChange={v =>
              setTypeFilter(v === 'all' ? null : (v as CampaignQuest['type']))
            }
          >
            <SelectTrigger className="w-full sm:w-32">
              <SelectValue placeholder="Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              {QUEST_TYPE_OPTIONS.map(option => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <EntityFilterBanner
        hiddenCount={quests.length - sortedQuests.length}
        onClear={clearFilters}
      />

      {quests.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="py-12">
            <EmptyState
              icon={Target}
              title="No quests created yet"
              description="Track your story threads — main storylines, side quests, rumors, and plot hooks. Link NPCs and locations involved to keep everything connected."
              action={{
                label: 'Add First Quest',
                onClick: () => setAddDialogOpen(true),
                variant: 'outline',
              }}
            />
          </CardContent>
        </Card>
      ) : sortedQuests.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="py-12">
            <EmptyState
              icon={Target}
              title="No quests found"
              description="Try adjusting your search or filters to find what you're looking for."
              action={{
                label: 'Clear Filters',
                onClick: () => {
                  setSearchQuery('');
                  setStatusFilter(null);
                  setTypeFilter(null);
                },
                variant: 'outline',
              }}
            />
          </CardContent>
        </Card>
      ) : (
        sortedQuests.map(quest => (
          <div key={quest.id} id={entityCardDomId('quest', quest.id)}>
            <QuestCard
              quest={quest}
              npcs={npcs}
              locations={locations}
              sessions={sessions}
              organizations={organizations}
              isExpanded={expandedId === quest.id}
              onToggle={() =>
                setExpandedId(expandedId === quest.id ? null : quest.id)
              }
              onUpdate={updates => handleUpdateQuest(quest.id, updates)}
              onDelete={() => handleDeleteQuest(quest.id)}
              onCreateNPC={handleCreateNPC}
              onCreateLocation={handleCreateLocation}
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
        title="Add New Quest"
        label="Add Quest"
        fieldLabel="Quest title"
        placeholder="e.g. Recover the Sunstone"
        defaultName="New Quest"
        description="Main plots, side quests, rumors, and objectives for your party."
        onConfirm={handleConfirmAdd}
      />
    </div>
  );
}
