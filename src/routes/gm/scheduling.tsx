// GM Scheduling Dashboard — list, create, and manage scheduling polls
// Route: /gm/scheduling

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

import { PollCreateForm } from '@/components/scheduling/poll-create-form';
import { PollVotingCard } from '@/components/scheduling/poll-voting-card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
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
    <div className="container mx-auto px-4 py-8">
      <SchedulingHeader onToggleCreate={toggleShowCreate} />

      {showCreate && (
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="text-base">Create Scheduling Poll</CardTitle>
            <CardDescription>
              Add time slots for your next session. Players will vote via a
              shareable link.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <PollCreateForm
              onSubmit={handleCreate}
              onCancel={closeShowCreate}
            />
          </CardContent>
        </Card>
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
        className="mb-8"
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
    </div>
  );
}

// =====================================================================================
// Sub-components
// =====================================================================================

function SchedulingLoadingSkeleton() {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="bg-muted mb-6 h-8 w-48 animate-pulse rounded" />
      <div className="space-y-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="bg-muted h-24 animate-pulse rounded-lg" />
        ))}
      </div>
    </div>
  );
}

interface SchedulingHeaderProps {
  onToggleCreate: () => void;
}

function SchedulingHeader({ onToggleCreate }: SchedulingHeaderProps) {
  return (
    <div className="mb-6 flex items-center justify-between">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold">
          <CalendarCheck className="h-6 w-6 text-blue-500" />
          Session Scheduling
        </h1>
        <p className="text-muted-foreground mt-1 text-sm">
          Create polls and share voting links with your players
        </p>
      </div>
      <Button onClick={onToggleCreate} className="gap-2">
        <CalendarPlus className="h-4 w-4" />
        New Poll
      </Button>
    </div>
  );
}

interface SchedulingEmptyStateProps {
  onCreate: () => void;
}

function SchedulingEmptyState({ onCreate }: SchedulingEmptyStateProps) {
  return (
    <Card className="border-dashed">
      <CardContent className="flex flex-col items-center justify-center py-16 text-center">
        <div className="bg-primary/5 mb-4 flex size-16 items-center justify-center rounded-2xl">
          <CalendarCheck className="text-primary/60 h-8 w-8" />
        </div>
        <h3 className="mb-1 text-lg font-semibold">No scheduling polls yet</h3>
        <p className="text-muted-foreground mb-6 max-w-sm text-sm leading-relaxed">
          Create a poll with time slots, then share the voting link with your
          players so they can mark their availability.
        </p>
        <Button onClick={onCreate} className="gap-2" size="lg">
          <CalendarPlus className="h-4 w-4" />
          Create Your First Poll
        </Button>
      </CardContent>
    </Card>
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
    <div className={className ? `space-y-4 ${className}` : 'space-y-4'}>
      <h2
        className={
          titleClassName
            ? `text-lg font-semibold ${titleClassName}`
            : 'text-lg font-semibold'
        }
      >
        {title}
      </h2>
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
  );
}

// =====================================================================================
// Poll card component
// =====================================================================================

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
    <Card
      className={cn(
        'overflow-hidden transition-all',
        poll.status === 'confirmed' && 'border-green-300 dark:border-green-700'
      )}
    >
      <CardHeader className="cursor-pointer pb-3" onClick={onToggleExpand}>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <CardTitle className="flex flex-wrap items-center gap-2 text-base leading-tight">
              <StatusIcon className={cn('h-4 w-4', status.color)} />
              <span className="truncate">{poll.title}</span>
              <Badge
                variant={status.variant}
                className="shrink-0 rounded-md text-[10px]"
              >
                {status.label}
              </Badge>
            </CardTitle>
            {poll.description && (
              <CardDescription className="mt-1 text-sm">
                {poll.description}
              </CardDescription>
            )}
          </div>
          <div className="text-muted-foreground flex shrink-0 items-center gap-1">
            <Users className="h-3.5 w-3.5" />
            <span className="text-xs font-medium">{totalVoters}</span>
          </div>
        </div>

        {/* Confirmed slot summary */}
        {confirmedSlot && (
          <div className="mt-3 flex items-center gap-2 rounded-lg bg-green-50/50 px-3 py-2 text-sm font-medium dark:bg-green-950/20">
            <Clock className="h-4 w-4 text-green-500" />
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
        )}
      </CardHeader>

      {/* Actions bar (always visible) */}
      <CardContent className="pt-0">
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={e => {
              e.stopPropagation();
              onCopyLink();
            }}
            className="gap-1.5 rounded-lg"
          >
            <Link2 className="h-3.5 w-3.5" />
            Copy Link
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={e => {
              e.stopPropagation();
              window.open(`/schedule/${poll.shareCode}`, '_blank');
            }}
            className="gap-1.5 rounded-lg"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            Open Vote Page
          </Button>
          {poll.status === 'open' && (
            <Button
              variant="ghost"
              size="sm"
              onClick={e => {
                e.stopPropagation();
                onArchive();
              }}
              className="gap-1.5 rounded-lg"
            >
              Archive
            </Button>
          )}
          <Button
            variant="ghost"
            size="sm"
            onClick={e => {
              e.stopPropagation();
              onDelete();
            }}
            className="gap-1.5 text-red-500 hover:bg-red-50 hover:text-red-600"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Delete
          </Button>
        </div>

        {/* Expanded view: detailed voting card */}
        {isExpanded && (
          <div className="bg-muted/20 mt-4 rounded-xl border p-4">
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
        )}
      </CardContent>
    </Card>
  );
}
