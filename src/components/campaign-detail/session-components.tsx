// Session components - Enhanced with NPC involvement tracking

import { Plus, Scroll } from 'lucide-react';
import {
  Fragment,
  useCallback,
  useDeferredValue,
  useMemo,
  useState,
} from 'react';

import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Collapsible, CollapsibleContent } from '@/components/ui/collapsible';
import { EmptyState } from '@/components/ui/empty-state';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import type {
  CampaignLocation,
  CampaignNPC,
  CampaignOrganization,
  CampaignQuest,
  SessionNote,
  SessionNPCInvolvement,
} from '@/lib/schemas/campaign';
import {
  useEntityCardState,
  useModalState,
  useNPCInvolvementHandlers,
} from './entity-card-utils';
import { EntityFilterBanner } from './entity-filter-banner';
import { scrollToEntityCard } from './entity-list-utils';
import {
  SessionBasicInfoSection,
  SessionCardHeader,
  SessionHighlightsSection,
  SessionLocationsSection,
  SessionModalsSection,
  SessionNPCsSection,
  SessionOrganizationsSection,
  SessionPlayerNotesSection,
  SessionQuestProgressSection,
  SessionQuestsSection,
  SessionRewardsSection,
} from './session-card-sections';
import { useHighlightHandlers } from './use-highlight-handlers';
import { useSessionCardHandlers } from './use-session-card-handlers';
import { useSessionEntityHandlers } from './use-session-entity-handlers';

// =====================================================================================
// Types
// =====================================================================================

interface EditableSessionsProps {
  sessions: SessionNote[];
  npcs: CampaignNPC[];
  locations: CampaignLocation[];
  quests: CampaignQuest[];
  organizations: CampaignOrganization[];
  campaignId: string;
  onSaveStart: () => void;
  onPendingChange: () => void;
  onSaveEnd: () => void;
  onSessionsChange: () => void;
  onNPCsChange?: () => void;
  onLocationsChange?: () => void;
  onQuestsChange?: () => void;
  onOrganizationsChange?: () => void;
}

// =====================================================================================
// Session Timeline
// =====================================================================================

function SessionTimeline({ sessions }: { sessions: SessionNote[] }) {
  if (sessions.length < 2) return null;

  return (
    <div className="mb-4 overflow-x-auto pb-2">
      <div className="flex min-w-fit items-center gap-1 px-2">
        {sessions.map((s, i) => {
          const color =
            s.status === 'completed'
              ? 'bg-green-500'
              : s.status === 'in-progress'
                ? 'bg-amber-500'
                : 'bg-blue-400';
          return (
            <Fragment key={s.id}>
              {i > 0 && <div className="bg-border h-0.5 w-4 flex-shrink-0" />}
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    className={`h-3 w-3 flex-shrink-0 rounded-full ${color} ring-offset-1 transition-all hover:ring-2`}
                    onClick={() =>
                      document
                        .getElementById(`session-${s.id}`)
                        ?.scrollIntoView({ behavior: 'smooth' })
                    }
                  />
                </TooltipTrigger>
                <TooltipContent>Session {s.sessionNumber}</TooltipContent>
              </Tooltip>
            </Fragment>
          );
        })}
      </div>
    </div>
  );
}

// =====================================================================================
// Main Component
// =====================================================================================

export function EditableSessions({
  sessions,
  npcs,
  locations,
  quests,
  organizations,
  campaignId,
  onSaveStart,
  onPendingChange,
  onSaveEnd,
  onSessionsChange,
  onNPCsChange,
  onLocationsChange,
  onQuestsChange,
  onOrganizationsChange,
}: EditableSessionsProps) {
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());
  const [searchQuery, setSearchQuery] = useState('');
  const deferredSearchQuery = useDeferredValue(searchQuery);

  const nextSessionNumber =
    sessions.length > 0
      ? Math.max(...sessions.map(s => s.sessionNumber)) + 1
      : 1;

  // Entity CRUD handlers (extracted hook)
  const {
    error,
    handleAddSession,
    handleUpdateSession,
    handleDeleteSession,
    handleCreateNPC,
    handleCreateLocation,
    handleCreateQuest,
    handleCreateOrganization,
  } = useSessionEntityHandlers({
    campaignId,
    nextSessionNumber,
    onSaveStart,
    onSaveEnd,
    onSessionsChange,
    onNPCsChange,
    onLocationsChange,
    onQuestsChange,
    onOrganizationsChange,
  });

  const clearFilters = () => setSearchQuery('');

  const handleAddSessionWithFocus = async () => {
    const created = await handleAddSession();
    if (created) {
      setExpandedIds(prev => new Set(prev).add(created.id));
      clearFilters();
      scrollToEntityCard('session', created.id);
    }
  };

  const sortedSessions = useMemo(
    () => [...sessions].sort((a, b) => b.sessionNumber - a.sessionNumber),
    [sessions]
  );
  const filteredSessions = useMemo(
    () =>
      sortedSessions.filter(session => {
        const query = deferredSearchQuery.trim().toLowerCase();
        if (!query) return true;
        return [
          session.title,
          session.summary,
          session.questProgress,
          String(session.sessionNumber),
        ]
          .join(' ')
          .toLowerCase()
          .includes(query);
      }),
    [sortedSessions, deferredSearchQuery]
  );

  return (
    <div className="space-y-4">
      {error && (
        <Alert variant="destructive">
          <AlertTitle>Session update failed</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <Button
          onClick={() => void handleAddSessionWithFocus()}
          className="w-full sm:w-auto"
        >
          <Plus className="mr-2 h-4 w-4" />
          Add Session {nextSessionNumber}
        </Button>
        <div className="relative flex-1">
          <Input
            value={searchQuery}
            onChange={event => setSearchQuery(event.target.value)}
            placeholder="Search sessions..."
            className="pr-8 pl-9"
          />
          <Scroll className="text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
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
      </div>

      <EntityFilterBanner
        hiddenCount={sessions.length - filteredSessions.length}
        onClear={clearFilters}
      />

      {filteredSessions.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="py-12">
            <EmptyState
              icon={Scroll}
              title={
                sessions.length === 0
                  ? 'No sessions recorded yet'
                  : 'No sessions found'
              }
              description={
                sessions.length === 0
                  ? 'Record what happens each session — key events, NPC interactions, quest progress, and memorable moments.'
                  : "Try adjusting your search to find what you're looking for."
              }
              action={{
                label:
                  sessions.length === 0 ? 'Add First Session' : 'Clear Search',
                onClick:
                  sessions.length === 0
                    ? handleAddSession
                    : () => setSearchQuery(''),
                variant: 'outline',
              }}
            />
          </CardContent>
        </Card>
      ) : (
        <>
          <SessionTimeline sessions={filteredSessions} />
          <div className="mb-2 flex items-center justify-between">
            <span className="text-muted-foreground text-sm">
              {filteredSessions.length} sessions
            </span>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => {
                const allExpanded = filteredSessions.every(s =>
                  expandedIds.has(s.id)
                );
                setExpandedIds(
                  allExpanded
                    ? new Set()
                    : new Set(filteredSessions.map(s => s.id))
                );
              }}
            >
              {filteredSessions.every(s => expandedIds.has(s.id))
                ? 'Collapse All'
                : 'Expand All'}
            </Button>
          </div>
          {filteredSessions.map(session => (
            <div key={session.id} id={`session-${session.id}`}>
              <SessionCard
                session={session}
                npcs={npcs}
                locations={locations}
                quests={quests}
                organizations={organizations}
                isExpanded={expandedIds.has(session.id)}
                onToggle={() =>
                  setExpandedIds(prev => {
                    const next = new Set(prev);
                    if (next.has(session.id)) next.delete(session.id);
                    else next.add(session.id);
                    return next;
                  })
                }
                onUpdate={updates => handleUpdateSession(session.id, updates)}
                onDelete={() => handleDeleteSession(session.id)}
                onCreateNPC={handleCreateNPC}
                onCreateLocation={handleCreateLocation}
                onCreateQuest={handleCreateQuest}
                onCreateOrganization={handleCreateOrganization}
                onSaveStart={onSaveStart}
                onPendingChange={onPendingChange}
              />
            </div>
          ))}
        </>
      )}
    </div>
  );
}

// =====================================================================================
// Session Card Component
// =====================================================================================

interface SessionCardProps {
  session: SessionNote;
  npcs: CampaignNPC[];
  locations: CampaignLocation[];
  quests: CampaignQuest[];
  organizations: CampaignOrganization[];
  isExpanded: boolean;
  onToggle: () => void;
  onUpdate: (
    updates: Partial<Omit<SessionNote, 'id' | 'createdAt' | 'updatedAt'>>
  ) => void;
  onDelete: () => void;
  onCreateNPC: (name: string) => Promise<string>;
  onCreateLocation: (
    name: string,
    type: CampaignLocation['type']
  ) => Promise<string>;
  onCreateQuest: (
    title: string,
    type: CampaignQuest['type']
  ) => Promise<string>;
  onCreateOrganization: (
    name: string,
    type: CampaignOrganization['type']
  ) => Promise<string>;
  onSaveStart: () => void;
  onPendingChange: () => void;
}

function normalizeSession(session: SessionNote): SessionNote {
  return {
    ...session,
    npcsInvolved: session.npcsInvolved ?? [],
    npcsInvolvedIds: session.npcsInvolvedIds ?? [],
    npcsInvolvedCustom: session.npcsInvolvedCustom ?? [],
    locationIds: session.locationIds ?? [],
    locationsCustom: session.locationsCustom ?? [],
    questIds: session.questIds ?? [],
    questsInvolvedCustom: session.questsInvolvedCustom ?? [],
    organizationIds: session.organizationIds ?? [],
    keyHighlights: session.keyHighlights ?? [],
  };
}

const SESSION_MODAL_KEYS = [
  'npcPicker',
  'locationPicker',
  'questPicker',
  'orgPicker',
] as const;
type SessionModalKey = (typeof SESSION_MODAL_KEYS)[number];

function SessionCard({
  session,
  npcs,
  locations,
  quests,
  organizations,
  isExpanded,
  onToggle,
  onUpdate,
  onDelete,
  onCreateNPC,
  onCreateLocation,
  onCreateQuest,
  onCreateOrganization,
  onSaveStart,
  onPendingChange,
}: SessionCardProps) {
  const [editingNpcInvolvement, setEditingNpcInvolvement] =
    useState<SessionNPCInvolvement | null>(null);

  // Use shared entity state hook
  const {
    localEntity: localSession,
    setLocalEntity: setLocalSession,
    scheduleAutoSave,
    handleTextChange,
    handleBlur,
  } = useEntityCardState({
    entity: session,
    normalizer: normalizeSession,
    onUpdate: async updates => {
      await onUpdate(
        updates as Partial<Omit<SessionNote, 'id' | 'createdAt' | 'updatedAt'>>
      );
    },
    onSaveStart,
    onPendingChange,
  });

  // Use shared modal state hook
  const { modals, openModal, setModalOpen } =
    useModalState<SessionModalKey>(SESSION_MODAL_KEYS);

  // Key Highlights handlers (extracted hook)
  const { highlightInput, setHighlightInput, addHighlight, removeHighlight } =
    useHighlightHandlers({
      setLocalEntity: setLocalSession,
      scheduleAutoSave,
    });

  // Consolidated entity handlers hook
  const {
    locationHandlers,
    questHandlers,
    orgHandlers,
    handleDateChange,
    createSessionNPCInvolvement,
  } = useSessionCardHandlers({
    localSession,
    setLocalSession,
    scheduleAutoSave,
  });

  const {
    handleAddNPC,
    handleRemoveNPCById: handleRemoveNPC,
    handleUpdateNPCInvolvement: handleUpdateNPCInvolvementRaw,
  } = useNPCInvolvementHandlers<SessionNote, SessionNPCInvolvement>({
    setLocalEntity: setLocalSession,
    scheduleAutoSave,
    involvementField: 'npcsInvolved',
    createInvolvement: createSessionNPCInvolvement,
  });

  // Wrapper to match existing signature (involvementId, data) -> full involvement
  const handleUpdateNPCInvolvement = useCallback(
    (
      involvementId: string,
      data: {
        role: string;
        actionsTaken: string;
        notes: string;
        locationIds: string[];
        questIds: string[];
      }
    ) => {
      const existing = (localSession.npcsInvolved ?? []).find(
        n => n.id === involvementId
      );
      if (existing) {
        handleUpdateNPCInvolvementRaw({ ...existing, ...data });
      }
    },
    [localSession.npcsInvolved, handleUpdateNPCInvolvementRaw]
  );

  const handleGenerateRecap = useCallback(() => {
    const template = `## Session ${localSession.sessionNumber} Recap\n**Date**: ${localSession.date ?? 'TBD'}\n\n### What Happened\n- \n\n### Key NPCs Encountered\n- \n\n### Important Decisions\n- \n\n### Cliffhanger / Next Session Hook\n- \n\n### Player Highlights\n- `;
    handleTextChange('summary', template);
  }, [localSession.sessionNumber, localSession.date, handleTextChange]);

  const handleRemoveNPCByNpcId = useCallback(
    (npcId: string) => {
      const inv = (localSession.npcsInvolved ?? []).find(
        n => n.npcId === npcId
      );
      if (inv) handleRemoveNPC(inv.id);
    },
    [localSession.npcsInvolved, handleRemoveNPC]
  );

  const handleCloseNpcEditor = useCallback(
    () => setEditingNpcInvolvement(null),
    []
  );

  const handleStatusChange = useCallback(
    (value: SessionNote['status']) => handleTextChange('status', value),
    [handleTextChange]
  );

  return (
    <>
      <Card className="overflow-hidden transition-shadow hover:shadow-md">
        <Collapsible open={isExpanded} onOpenChange={onToggle}>
          <SessionCardHeader
            session={localSession}
            isExpanded={isExpanded}
            onDelete={onDelete}
            onStatusChange={handleStatusChange}
            onGenerateRecap={handleGenerateRecap}
          />

          <CollapsibleContent>
            <SessionCardBody
              localSession={localSession}
              npcs={npcs}
              locations={locations}
              quests={quests}
              organizations={organizations}
              handleTextChange={handleTextChange}
              handleBlur={handleBlur}
              handleDateChange={handleDateChange}
              highlightInput={highlightInput}
              setHighlightInput={setHighlightInput}
              addHighlight={addHighlight}
              removeHighlight={removeHighlight}
              openModal={openModal}
              setEditingNpcInvolvement={setEditingNpcInvolvement}
              handleRemoveNPCByNpcId={handleRemoveNPCByNpcId}
              locationHandlers={locationHandlers}
              questHandlers={questHandlers}
              orgHandlers={orgHandlers}
            />
          </CollapsibleContent>
        </Collapsible>
      </Card>

      <SessionModalsSection
        modals={modals}
        setModalOpen={setModalOpen}
        npcs={npcs}
        locations={locations}
        quests={quests}
        organizations={organizations}
        session={localSession}
        onAddNPC={handleAddNPC}
        onCreateNPC={onCreateNPC}
        onAddLocation={locationHandlers.handleAdd}
        onCreateLocation={onCreateLocation}
        onAddQuest={questHandlers.handleAdd}
        onCreateQuest={onCreateQuest}
        onAddOrganization={orgHandlers.handleAdd}
        onCreateOrganization={onCreateOrganization}
        editingNpcInvolvement={editingNpcInvolvement}
        onCloseNpcEditor={handleCloseNpcEditor}
        onUpdateNPCInvolvement={handleUpdateNPCInvolvement}
      />
    </>
  );
}

// =====================================================================================
// Session Card Body Sub-Component
// =====================================================================================

interface SessionCardBodyProps {
  localSession: SessionNote;
  npcs: CampaignNPC[];
  locations: CampaignLocation[];
  quests: CampaignQuest[];
  organizations: CampaignOrganization[];
  handleTextChange: <K extends keyof SessionNote>(
    field: K,
    value: SessionNote[K]
  ) => void;
  handleBlur: () => void;
  handleDateChange: (value: string) => void;
  highlightInput: string;
  setHighlightInput: (value: string) => void;
  addHighlight: () => void;
  removeHighlight: (index: number) => void;
  openModal: (key: SessionModalKey) => void;
  setEditingNpcInvolvement: (inv: SessionNPCInvolvement | null) => void;
  handleRemoveNPCByNpcId: (npcId: string) => void;
  locationHandlers: {
    handleAdd: (id: string) => void;
    handleRemove: (id: string) => void;
  };
  questHandlers: {
    handleAdd: (id: string) => void;
    handleRemove: (id: string) => void;
  };
  orgHandlers: {
    handleAdd: (id: string) => void;
    handleRemove: (id: string) => void;
  };
}

function SessionCardBody({
  localSession,
  npcs,
  locations,
  quests,
  organizations,
  handleTextChange,
  handleBlur,
  handleDateChange,
  highlightInput,
  setHighlightInput,
  addHighlight,
  removeHighlight,
  openModal,
  setEditingNpcInvolvement,
  handleRemoveNPCByNpcId,
  locationHandlers,
  questHandlers,
  orgHandlers,
}: SessionCardBodyProps) {
  return (
    <CardContent className="space-y-6 pt-6">
      <SessionBasicInfoSection
        session={localSession}
        onTextChange={handleTextChange}
        onBlur={handleBlur}
        onDateChange={handleDateChange}
      />

      <SessionHighlightsSection
        highlights={localSession.keyHighlights ?? []}
        highlightInput={highlightInput}
        onInputChange={setHighlightInput}
        onAddHighlight={addHighlight}
        onRemoveHighlight={removeHighlight}
      />

      <Separator />

      <SessionNPCsSection
        npcsInvolved={localSession.npcsInvolved ?? []}
        npcs={npcs}
        onOpenNpcPicker={() => openModal('npcPicker')}
        onEditNPC={setEditingNpcInvolvement}
        onRemoveNPC={handleRemoveNPCByNpcId}
      />

      <Separator />

      <SessionLocationsSection
        locationIds={localSession.locationIds ?? []}
        locations={locations}
        onOpenLocationPicker={() => openModal('locationPicker')}
        onRemoveLocation={locationHandlers.handleRemove}
      />

      <SessionQuestsSection
        questIds={localSession.questIds ?? []}
        quests={quests}
        onOpenQuestPicker={() => openModal('questPicker')}
        onRemoveQuest={questHandlers.handleRemove}
      />

      <SessionOrganizationsSection
        organizationIds={localSession.organizationIds ?? []}
        organizations={organizations}
        onOpenOrgPicker={() => openModal('orgPicker')}
        onRemoveOrganization={orgHandlers.handleRemove}
      />

      <Separator />

      <SessionQuestProgressSection
        questProgress={localSession.questProgress ?? ''}
        onTextChange={handleTextChange}
        onBlur={handleBlur}
      />

      <SessionRewardsSection
        rewards={localSession.rewards ?? ''}
        onTextChange={handleTextChange}
        onBlur={handleBlur}
      />

      <SessionPlayerNotesSection playerNotes={localSession.playerNotes} />
    </CardContent>
  );
}
