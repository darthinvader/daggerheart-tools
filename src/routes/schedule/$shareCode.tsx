// Public Scheduling Vote Page — players access this via a shareable link
// Route: /schedule/$shareCode

import {
  createFileRoute,
  type ErrorComponentProps,
} from '@tanstack/react-router';
import {
  CalendarCheck,
  Check,
  Clock,
  HelpCircle,
  Save,
  Trophy,
  X,
} from 'lucide-react';
import type { ComponentType, ReactNode } from 'react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';

import { useAuth } from '@/components/providers';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RouteErrorFallback } from '@/components/ui/route-error-fallback';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import type { SlotSummary } from '@/features/scheduling/scheduling-helpers';
import {
  buildVoteMap,
  computeBestSlots,
  computeSlotSummaries,
} from '@/features/scheduling/scheduling-helpers';
import {
  getSchedulingPollByShareCode,
  submitSchedulingVote,
} from '@/features/scheduling/scheduling-storage';
import type {
  PollSlot,
  PollVote,
  PollVoteValue,
  SchedulingPoll,
} from '@/lib/schemas/scheduling';
import { cn } from '@/lib/utils';

export const Route = createFileRoute('/schedule/$shareCode')({
  component: ScheduleVotePage,
  errorComponent: ({ error }: ErrorComponentProps) => (
    <RouteErrorFallback error={error} />
  ),
});

// =====================================================================================
// Lookup maps — eliminates if/else and ternary chains
// =====================================================================================

const VOTE_BADGE_STYLES: Record<PollVoteValue, string> = {
  available: 'border-green-300 text-green-700 dark:text-green-400',
  maybe: 'border-amber-300 text-amber-700 dark:text-amber-400',
  unavailable: 'border-red-300 text-red-700 dark:text-red-400',
};

const VOTE_BADGE_ICONS: Record<PollVoteValue, string> = {
  available: '\u2713',
  maybe: '?',
  unavailable: '\u2717',
};

interface VoteButtonConfig {
  value: PollVoteValue;
  label: string;
  icon: ComponentType<{ className?: string }>;
  activeVariant: 'default' | 'destructive';
}

const VOTE_BUTTON_CONFIGS: VoteButtonConfig[] = [
  {
    value: 'available',
    label: 'Available',
    icon: Check,
    activeVariant: 'default',
  },
  {
    value: 'maybe',
    label: 'Maybe',
    icon: HelpCircle,
    activeVariant: 'default',
  },
  {
    value: 'unavailable',
    label: 'Unavailable',
    icon: X,
    activeVariant: 'destructive',
  },
];

// =====================================================================================
// Shared layout wrapper
// =====================================================================================

function PageContainer({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`container mx-auto max-w-2xl px-4 py-12 ${className}`}>
      {children}
    </div>
  );
}

// =====================================================================================
// Early-return state components
// =====================================================================================

function LoadingState() {
  return (
    <PageContainer>
      <div className="bg-muted mb-6 h-10 w-72 animate-pulse rounded-xl" />
      <div className="space-y-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="bg-muted h-24 animate-pulse rounded-xl" />
        ))}
      </div>
    </PageContainer>
  );
}

function NotFoundState() {
  return (
    <PageContainer className="text-center">
      <div className="bg-muted mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-2xl">
        <CalendarCheck className="text-muted-foreground h-10 w-10" />
      </div>
      <h1 className="mb-2 text-2xl font-bold">Poll Not Found</h1>
      <p className="text-muted-foreground mx-auto max-w-sm leading-relaxed">
        This scheduling poll doesn&apos;t exist or has been deleted. Check the
        link with your GM.
      </p>
    </PageContainer>
  );
}

function LoginRequiredState({ title }: { title: string }) {
  return (
    <PageContainer className="text-center">
      <div className="bg-primary/5 mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-2xl">
        <CalendarCheck className="text-primary/60 h-10 w-10" />
      </div>
      <h1 className="mb-2 text-2xl font-bold">{title}</h1>
      <p className="text-muted-foreground mb-6">
        Please log in to vote on this scheduling poll.
      </p>
      <Button asChild size="lg" className="gap-2 rounded-lg">
        <a href="/login">Log In</a>
      </Button>
    </PageContainer>
  );
}

function ConfirmedState({ poll }: { poll: SchedulingPoll }) {
  const confirmedSlot = poll.slots.find(s => s.id === poll.confirmedSlotId);
  return (
    <PageContainer>
      <Card className="overflow-hidden border-green-300 shadow-md dark:border-green-700">
        <div className="bg-gradient-to-r from-green-500/10 to-emerald-500/10 px-6 py-5">
          <CardTitle className="flex items-center gap-2 text-lg">
            <CalendarCheck className="h-5 w-5 text-green-500" />
            Session Confirmed!
          </CardTitle>
          <CardDescription className="mt-1">{poll.title}</CardDescription>
        </div>
        <CardContent className="pt-5">
          {confirmedSlot && <ConfirmedSlotDetails slot={confirmedSlot} />}
        </CardContent>
      </Card>
    </PageContainer>
  );
}

function ConfirmedSlotDetails({ slot }: { slot: PollSlot }) {
  return (
    <div className="flex items-center gap-2 text-sm font-medium">
      <Clock className="text-muted-foreground h-4 w-4" />
      <span>
        {new Date(slot.startTime).toLocaleDateString(undefined, {
          weekday: 'long',
          month: 'long',
          day: 'numeric',
        })}
      </span>
      <span className="text-muted-foreground">
        {new Date(slot.startTime).toLocaleTimeString(undefined, {
          hour: 'numeric',
          minute: '2-digit',
        })}{' '}
        –{' '}
        {new Date(slot.endTime).toLocaleTimeString(undefined, {
          hour: 'numeric',
          minute: '2-digit',
        })}
      </span>
      {slot.label && <Badge variant="secondary">{slot.label}</Badge>}
    </div>
  );
}

function ArchivedState({ title }: { title: string }) {
  return (
    <PageContainer className="text-center">
      <div className="bg-muted mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-2xl">
        <CalendarCheck className="text-muted-foreground h-10 w-10" />
      </div>
      <h1 className="mb-2 text-2xl font-bold">{title}</h1>
      <p className="text-muted-foreground mx-auto max-w-sm leading-relaxed">
        This poll has been closed. No more votes are being accepted.
      </p>
    </PageContainer>
  );
}

// =====================================================================================
// Slot sub-components — extracted from the voting interface
// =====================================================================================

function SlotTimeHeader({ slot, isBest }: { slot: PollSlot; isBest: boolean }) {
  return (
    <div className="mb-3 flex flex-wrap items-center gap-2">
      <Clock className="text-muted-foreground h-4 w-4" />
      <span className="text-sm font-semibold">
        {new Date(slot.startTime).toLocaleDateString(undefined, {
          weekday: 'short',
          month: 'short',
          day: 'numeric',
        })}
      </span>
      <span className="text-muted-foreground text-sm">
        {new Date(slot.startTime).toLocaleTimeString(undefined, {
          hour: 'numeric',
          minute: '2-digit',
        })}{' '}
        –{' '}
        {new Date(slot.endTime).toLocaleTimeString(undefined, {
          hour: 'numeric',
          minute: '2-digit',
        })}
      </span>
      {slot.label && (
        <Badge variant="secondary" className="rounded-md text-[11px]">
          {slot.label}
        </Badge>
      )}
      {isBest && (
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger>
              <span className="flex items-center gap-1 rounded-full bg-amber-500/10 px-2 py-0.5 text-[11px] font-semibold text-amber-600">
                <Trophy className="h-3 w-3" />
                Best
              </span>
            </TooltipTrigger>
            <TooltipContent>Best slot so far</TooltipContent>
          </Tooltip>
        </TooltipProvider>
      )}
    </div>
  );
}

function VoteButtons({
  slotId,
  currentVote,
  onVote,
}: {
  slotId: string;
  currentVote: PollVoteValue | undefined;
  onVote: (slotId: string, value: PollVoteValue) => void;
}) {
  return (
    <div className="mb-3 flex gap-2">
      {VOTE_BUTTON_CONFIGS.map(config => {
        const isActive = currentVote === config.value;
        const variant = isActive ? config.activeVariant : 'outline';
        const Icon = config.icon;
        return (
          <Button
            key={config.value}
            variant={variant}
            size="sm"
            onClick={() => onVote(slotId, config.value)}
            className="gap-1"
          >
            <Icon className="h-3 w-3" />
            {config.label}
          </Button>
        );
      })}
    </div>
  );
}

function VoteBadge({ vote }: { vote: PollVote }) {
  const colorClass = VOTE_BADGE_STYLES[vote.value];
  const icon = VOTE_BADGE_ICONS[vote.value];
  return (
    <Badge variant="outline" className={`text-xs ${colorClass}`}>
      {vote.playerName}: {icon}
    </Badge>
  );
}

function ExistingVotesList({ votes }: { votes: PollVote[] }) {
  if (votes.length === 0) return null;
  return (
    <div className="mt-2 flex flex-wrap gap-1">
      {votes.map(vote => (
        <VoteBadge key={vote.playerId} vote={vote} />
      ))}
    </div>
  );
}

function VoteSlotCard({
  summary,
  isBest,
  currentVote,
  onVote,
}: {
  summary: SlotSummary;
  isBest: boolean;
  currentVote: PollVoteValue | undefined;
  onVote: (slotId: string, value: PollVoteValue) => void;
}) {
  const { slot } = summary;
  const totalVotes = summary.available + summary.maybe + summary.unavailable;
  const availabilityPct =
    totalVotes > 0 ? Math.round((summary.available / totalVotes) * 100) : 0;

  return (
    <div
      className={cn(
        'rounded-xl border p-4 transition-all',
        isBest
          ? 'border-green-300 bg-green-50/60 shadow-sm dark:border-green-700 dark:bg-green-950/20'
          : 'bg-card',
        currentVote && !isBest && 'border-primary/30'
      )}
    >
      <SlotTimeHeader slot={slot} isBest={isBest} />
      <VoteButtons slotId={slot.id} currentVote={currentVote} onVote={onVote} />

      {/* Availability bar */}
      <div className="mb-2 space-y-1">
        <div className="flex items-center justify-between text-[11px]">
          <span className="text-muted-foreground">
            {summary.available} available · {summary.maybe} maybe ·{' '}
            {summary.unavailable} unavailable
          </span>
          {summary.meetsQuorum && (
            <span className="font-medium text-green-600">Quorum met</span>
          )}
        </div>
        <div className="bg-muted h-2 overflow-hidden rounded-full">
          <div
            className={cn(
              'h-full rounded-full transition-all',
              isBest ? 'bg-green-500' : 'bg-primary'
            )}
            style={{ width: `${availabilityPct}%` }}
          />
        </div>
      </div>

      <ExistingVotesList votes={slot.votes} />
    </div>
  );
}

// =====================================================================================
// Voting interface — the "open" poll state
// =====================================================================================

function VotingInterface({
  poll,
  playerName,
  onPlayerNameChange,
  slotSummaries,
  bestSlotIds,
  stagedVotes,
  onVote,
  onSubmit,
  submitting,
  hasLocalChanges,
}: {
  poll: SchedulingPoll;
  playerName: string;
  onPlayerNameChange: (name: string) => void;
  slotSummaries: SlotSummary[];
  bestSlotIds: Set<string>;
  stagedVotes: Map<string, PollVoteValue>;
  onVote: (slotId: string, value: PollVoteValue) => void;
  onSubmit: () => void;
  submitting: boolean;
  hasLocalChanges: boolean;
}) {
  const votedCount = stagedVotes.size;

  return (
    <div className="container mx-auto max-w-2xl px-4 py-8">
      <Card className="overflow-hidden border-0 shadow-lg">
        <div className="bg-gradient-to-r from-blue-500/10 to-purple-500/10 px-6 py-5">
          <CardTitle className="flex items-center gap-2 text-lg">
            <CalendarCheck className="h-5 w-5 text-blue-500" />
            {poll.title}
          </CardTitle>
          {poll.description && (
            <CardDescription className="mt-1 text-sm">
              {poll.description}
            </CardDescription>
          )}
        </div>
        <CardContent className="space-y-6 pt-5">
          {/* Player name input */}
          <div className="space-y-2">
            <Label htmlFor="player-name" className="text-sm font-medium">
              Your Name
            </Label>
            <Input
              id="player-name"
              value={playerName}
              onChange={e => onPlayerNameChange(e.target.value)}
              placeholder="Enter your name"
              required
              className="h-10"
            />
          </div>

          {/* Time slots */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label className="text-sm font-medium">When can you play?</Label>
              {votedCount > 0 && (
                <span className="text-muted-foreground text-xs">
                  {votedCount} of {slotSummaries.length} slots voted
                </span>
              )}
            </div>
            <div className="space-y-3">
              {slotSummaries.map(summary => (
                <VoteSlotCard
                  key={summary.slot.id}
                  summary={summary}
                  isBest={bestSlotIds.has(summary.slot.id)}
                  currentVote={stagedVotes.get(summary.slot.id)}
                  onVote={onVote}
                />
              ))}
            </div>
          </div>

          {/* Submit */}
          <Button
            onClick={onSubmit}
            disabled={submitting || !hasLocalChanges || !playerName.trim()}
            className="w-full gap-2"
            size="lg"
          >
            <Save className="h-4 w-4" />
            {submitting
              ? 'Submitting...'
              : `Submit Availability (${votedCount} slot${votedCount !== 1 ? 's' : ''})`}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

// =====================================================================================
// Main page component
// =====================================================================================

function useSchedulingPoll(shareCode: string, currentUserId: string) {
  const [poll, setPoll] = useState<SchedulingPoll | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  // Local staged votes: slotId -> value
  const [stagedVotes, setStagedVotes] = useState<Map<string, PollVoteValue>>(
    new Map()
  );
  const [hasLocalChanges, setHasLocalChanges] = useState(false);

  useEffect(() => {
    let cancelled = false;
    getSchedulingPollByShareCode(shareCode)
      .then(data => {
        if (cancelled) return;
        if (data) {
          setPoll(data);
          // Pre-populate staged votes from existing votes
          if (currentUserId) {
            setStagedVotes(buildVoteMap(data, currentUserId));
          }
        } else {
          setNotFound(true);
        }
      })
      .catch(() => {
        if (!cancelled) setNotFound(true);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [shareCode, currentUserId]);

  const setVote = useCallback((slotId: string, value: PollVoteValue) => {
    setStagedVotes(prev => {
      const next = new Map(prev);
      next.set(slotId, value);
      return next;
    });
    setHasLocalChanges(true);
  }, []);

  return {
    poll,
    setPoll,
    loading,
    notFound,
    stagedVotes,
    setVote,
    hasLocalChanges,
    setHasLocalChanges,
  };
}

function useVoteSubmit({
  shareCode,
  poll,
  currentUserId,
  playerName,
  stagedVotes,
  setPoll,
  setHasLocalChanges,
}: {
  shareCode: string;
  poll: SchedulingPoll | null;
  currentUserId: string;
  playerName: string;
  stagedVotes: Map<string, PollVoteValue>;
  setPoll: (poll: SchedulingPoll) => void;
  setHasLocalChanges: (value: boolean) => void;
}) {
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = useCallback(async () => {
    if (!poll || !currentUserId) return;
    if (!playerName.trim()) {
      toast.error('Please enter your name');
      return;
    }

    const votes = Array.from(stagedVotes.entries()).map(([slotId, value]) => ({
      slotId,
      value,
    }));

    if (votes.length === 0) {
      toast.error('Please vote on at least one time slot');
      return;
    }

    setSubmitting(true);
    let voteSuccess = false;
    try {
      await submitSchedulingVote(shareCode, playerName.trim(), votes);
      toast.success('Availability submitted!');
      setHasLocalChanges(false);
      voteSuccess = true;
    } catch {
      toast.error('Failed to submit votes');
    } finally {
      setSubmitting(false);
    }

    // Reload to see updated counts — handle failure separately so UI doesn't mislead
    if (voteSuccess) {
      try {
        const updated = await getSchedulingPollByShareCode(shareCode);
        if (updated) setPoll(updated);
      } catch (error) {
        console.error(
          'Failed to reload poll after vote:',
          error instanceof Error ? error.message : error
        );
        toast.error('Vote saved, but failed to refresh results');
      }
    }
  }, [
    poll,
    currentUserId,
    playerName,
    stagedVotes,
    shareCode,
    setPoll,
    setHasLocalChanges,
  ]);

  return { submitting, handleSubmit };
}

function ScheduleVotePage() {
  const { shareCode } = Route.useParams();
  const { user } = useAuth();
  const [playerName, setPlayerName] = useState('');

  const currentUserId = user?.id ?? '';

  const {
    poll,
    setPoll,
    loading,
    notFound,
    stagedVotes,
    setVote,
    hasLocalChanges,
    setHasLocalChanges,
  } = useSchedulingPoll(shareCode, currentUserId);
  const { submitting, handleSubmit } = useVoteSubmit({
    shareCode,
    poll,
    currentUserId,
    playerName,
    stagedVotes,
    setPoll,
    setHasLocalChanges,
  });

  const slotSummaries = useMemo(
    () => (poll ? computeSlotSummaries(poll) : []),
    [poll]
  );

  const bestSlots = useMemo(() => (poll ? computeBestSlots(poll) : []), [poll]);

  const bestSlotIds = useMemo(
    () => new Set(bestSlots.map(s => s.id)),
    [bestSlots]
  );

  if (loading) return <LoadingState />;
  if (notFound || !poll) return <NotFoundState />;
  if (!currentUserId) return <LoginRequiredState title={poll.title} />;
  if (poll.status === 'confirmed') return <ConfirmedState poll={poll} />;
  if (poll.status === 'archived') return <ArchivedState title={poll.title} />;

  return (
    <VotingInterface
      poll={poll}
      playerName={playerName}
      onPlayerNameChange={setPlayerName}
      slotSummaries={slotSummaries}
      bestSlotIds={bestSlotIds}
      stagedVotes={stagedVotes}
      onVote={setVote}
      onSubmit={handleSubmit}
      submitting={submitting}
      hasLocalChanges={hasLocalChanges}
    />
  );
}
