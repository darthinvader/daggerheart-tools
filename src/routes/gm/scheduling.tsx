// GM Scheduling Dashboard

import {
  createFileRoute,
  type ErrorComponentProps,
} from '@tanstack/react-router';
import {
  CalendarCheck,
  CalendarPlus,
  CheckCircle2,
  Clock,
  ExternalLink,
  Link2,
  PauseCircle,
  Trash2,
  Users,
} from 'lucide-react';
import { useCallback, useMemo } from 'react';

import { GmSectionTitle } from '@/components/gm/gm-page-shell';
import { GmEmptyState, GmSurfaceCard } from '@/components/gm/gm-surface';
import { GmWorkspacePage } from '@/components/gm/gm-workspace-page';
import { PollCreateForm } from '@/components/scheduling/poll-create-form';
import { PollVotingCard } from '@/components/scheduling/poll-voting-card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { RouteErrorFallback } from '@/components/ui/route-error-fallback';
import {
  computeBestSlots,
  computeSlotSummaries,
} from '@/features/scheduling/scheduling-helpers';
import type { SchedulingVoteInput } from '@/features/scheduling/scheduling-storage';
import type { SchedulingPoll } from '@/lib/schemas/scheduling';
import { cn } from '@/lib/utils';
import { useSchedulingState } from './-use-scheduling-state';

export const Route = createFileRoute('/gm/scheduling')({
  component: SchedulingDashboard,
  errorComponent: ({ error }: ErrorComponentProps) => (
    <RouteErrorFallback error={error} />
  ),
});

function SchedulingDashboard() {
  const {
    loading,
    ui,
    openPolls,
    closedPolls,
    toggleShowCreate,
    openShowCreate,
    closeShowCreate,
    toggleExpandPoll,
    handleCreate,
    handleConfirmSlot,
    handleArchivePoll,
    handleDeletePoll,
    copyShareLink,
  } = useSchedulingState();

  const { showCreate, expandedPollId } = ui;
  const hasNoPolls = openPolls.length === 0 && closedPolls.length === 0;

  if (loading) {
    return <SchedulingLoadingSkeleton />;
  }

  return (
    <GmWorkspacePage
      icon={CalendarCheck}
      tone="violet"
      title="Session scheduling"
      description="Create polls and share voting links with your players."
      contentWidth="full"
      actions={
        <Button onClick={toggleShowCreate} className="gap-2">
          <CalendarPlus className="size-4" />
          New poll
        </Button>
      }
    >
      {showCreate && (
        <GmSurfaceCard
          title="Create poll"
          description="Add time slots — players vote via a shareable link."
          icon={CalendarPlus}
          tone="violet"
          className="mb-2.5"
        >
          <PollCreateForm onSubmit={handleCreate} onCancel={closeShowCreate} />
        </GmSurfaceCard>
      )}

      {hasNoPolls && !showCreate && (
        <SchedulingEmptyState onCreate={openShowCreate} />
      )}

      <PollListSection
        title="Active Polls"
        polls={openPolls}
        expandedPollId={expandedPollId}
        onToggleExpand={toggleExpandPoll}
        onCopyLink={copyShareLink}
        onConfirmSlot={handleConfirmSlot}
        onArchive={handleArchivePoll}
        onDelete={handleDeletePoll}
        className="mb-4"
      />

      <PollListSection
        title="Past Polls"
        titleClassName="text-muted-foreground"
        polls={closedPolls}
        expandedPollId={expandedPollId}
        onToggleExpand={toggleExpandPoll}
        onCopyLink={copyShareLink}
        onConfirmSlot={handleConfirmSlot}
        onArchive={handleArchivePoll}
        onDelete={handleDeletePoll}
      />
    </GmWorkspacePage>
  );
}

function SchedulingLoadingSkeleton() {
  return (
    <GmWorkspacePage
      icon={CalendarCheck}
      tone="violet"
      title="Session scheduling"
      description="Loading polls…"
    >
      <div className="space-y-2">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="bg-muted h-20 animate-pulse rounded-lg" />
        ))}
      </div>
    </GmWorkspacePage>
  );
}

interface SchedulingEmptyStateProps {
  onCreate: () => void;
}

function SchedulingEmptyState({ onCreate }: SchedulingEmptyStateProps) {
  return (
    <GmEmptyState
      icon={CalendarCheck}
      title="No scheduling polls yet"
      description="Create a poll with time slots, then share the voting link with your players."
      action={
        <Button onClick={onCreate} className="gap-2">
          <CalendarPlus className="size-4" />
          Create your first poll
        </Button>
      }
    />
  );
}

interface PollListSectionProps {
  title: string;
  titleClassName?: string;
  polls: SchedulingPoll[];
  expandedPollId: string | null;
  onToggleExpand: (pollId: string) => void;
  onCopyLink: (shareCode: string) => Promise<void>;
  onConfirmSlot: (pollId: string, slotId: string) => Promise<void>;
  onArchive: (pollId: string) => Promise<void>;
  onDelete: (pollId: string) => Promise<void>;
  className?: string;
}

function PollListSection({
  title,
  titleClassName,
  polls,
  expandedPollId,
  onToggleExpand,
  onCopyLink,
  onConfirmSlot,
  onArchive,
  onDelete,
  className,
}: PollListSectionProps) {
  if (polls.length === 0) return null;

  return (
    <div className={className ? `space-y-3 ${className}` : 'space-y-3'}>
      <GmSectionTitle title={title} className={titleClassName} />
      <div className="gm-list-stack">
        {polls.map(poll => (
          <PollCard
            key={poll.id}
            poll={poll}
            isExpanded={expandedPollId === poll.id}
            onToggleExpand={() => onToggleExpand(poll.id)}
            onCopyLink={() => onCopyLink(poll.shareCode)}
            onConfirmSlot={slotId => onConfirmSlot(poll.id, slotId)}
            onArchive={() => onArchive(poll.id)}
            onDelete={() => onDelete(poll.id)}
          />
        ))}
      </div>
    </div>
  );
}

interface PollCardProps {
  poll: SchedulingPoll;
  isExpanded: boolean;
  onToggleExpand: () => void;
  onCopyLink: () => void;
  onConfirmSlot: (slotId: string) => Promise<void>;
  onArchive: () => Promise<void>;
  onDelete: () => Promise<void>;
}

const STATUS_CONFIG: Record<
  string,
  {
    label: string;
    variant: 'default' | 'secondary' | 'outline' | 'destructive';
    icon: React.ElementType;
    color: string;
  }
> = {
  open: {
    label: 'Open',
    variant: 'default',
    icon: PauseCircle,
    color: 'text-blue-500',
  },
  confirmed: {
    label: 'Confirmed',
    variant: 'secondary',
    icon: CheckCircle2,
    color: 'text-green-500',
  },
  archived: {
    label: 'Archived',
    variant: 'outline',
    icon: Clock,
    color: 'text-muted-foreground',
  },
};

function PollCard({
  poll,
  isExpanded,
  onToggleExpand,
  onCopyLink,
  onConfirmSlot,
  onArchive,
  onDelete,
}: PollCardProps) {
  const status = STATUS_CONFIG[poll.status] ?? STATUS_CONFIG.open;
  const StatusIcon = status.icon;
  const totalVoters = new Set(
    poll.slots.flatMap(s => s.votes.map(v => v.playerId))
  ).size;

  const slotSummaries = useMemo(() => computeSlotSummaries(poll), [poll]);
  const bestSlots = useMemo(() => computeBestSlots(poll), [poll]);

  const confirmedSlot = poll.confirmedSlotId
    ? poll.slots.find(s => s.id === poll.confirmedSlotId)
    : undefined;

  const noopSubmitVotes = useCallback(async (_votes: SchedulingVoteInput[]) => {
    // GM can't vote from dashboard — use the share link
  }, []);

  return (
    <article
      className={cn(
        'gm-surface-card overflow-hidden rounded-lg',
        poll.status === 'confirmed' && 'ring-1 ring-green-500/30'
      )}
    >
      <header
        className="cursor-pointer px-3 py-2.5 sm:px-3.5"
        onClick={onToggleExpand}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2 text-sm leading-tight font-medium">
              <StatusIcon className={cn('size-4', status.color)} />
              <span className="truncate">{poll.title}</span>
              <Badge
                variant={status.variant}
                className="shrink-0 rounded-md text-[10px]"
              >
                {status.label}
              </Badge>
            </div>
            {poll.description ? (
              <p className="text-muted-foreground mt-1 text-xs">
                {poll.description}
              </p>
            ) : null}
          </div>
          <div className="text-muted-foreground flex shrink-0 items-center gap-1">
            <Users className="size-3.5" />
            <span className="text-xs font-medium">{totalVoters}</span>
          </div>
        </div>

        {confirmedSlot ? (
          <div className="mt-2.5 flex items-center gap-2 rounded-md bg-green-500/8 px-2.5 py-1.5 text-xs font-medium">
            <Clock className="size-3.5 text-green-600 dark:text-green-400" />
            <span>
              {new Date(confirmedSlot.startTime).toLocaleDateString(undefined, {
                weekday: 'short',
                month: 'short',
                day: 'numeric',
              })}
            </span>
            <span className="text-muted-foreground">
              {new Date(confirmedSlot.startTime).toLocaleTimeString(undefined, {
                hour: 'numeric',
                minute: '2-digit',
              })}{' '}
              –{' '}
              {new Date(confirmedSlot.endTime).toLocaleTimeString(undefined, {
                hour: 'numeric',
                minute: '2-digit',
              })}
            </span>
          </div>
        ) : null}
      </header>

      <div className="px-3 pb-3 sm:px-3.5">
        <div className="flex flex-wrap gap-1.5">
          <Button
            variant="secondary"
            size="sm"
            onClick={e => {
              e.stopPropagation();
              onCopyLink();
            }}
            className="h-8 gap-1.5"
          >
            <Link2 className="size-3.5" />
            Copy link
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={e => {
              e.stopPropagation();
              window.open(`/schedule/${poll.shareCode}`, '_blank');
            }}
            className="h-8 gap-1.5"
          >
            <ExternalLink className="size-3.5" />
            Vote page
          </Button>
          {poll.status === 'open' ? (
            <Button
              variant="ghost"
              size="sm"
              onClick={e => {
                e.stopPropagation();
                onArchive();
              }}
              className="h-8"
            >
              Archive
            </Button>
          ) : null}
          <Button
            variant="ghost"
            size="sm"
            onClick={e => {
              e.stopPropagation();
              onDelete();
            }}
            className="text-destructive hover:bg-destructive/10 h-8 gap-1.5"
          >
            <Trash2 className="size-3.5" />
            Delete
          </Button>
        </div>

        {isExpanded ? (
          <div className="bg-muted/25 mt-3 rounded-lg p-3">
            <PollVotingCard
              poll={poll}
              slotSummaries={slotSummaries}
              bestSlots={bestSlots}
              missingPlayers={[]}
              myVotes={new Map()}
              isGM
              submitting={false}
              onSubmitVotes={noopSubmitVotes}
              onConfirmSlot={onConfirmSlot}
              onArchivePoll={onArchive}
            />
          </div>
        ) : null}
      </div>
    </article>
  );
}
