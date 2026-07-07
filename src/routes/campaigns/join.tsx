import {
  useMutation,
  type UseMutationResult,
  useQuery,
} from '@tanstack/react-query';
import { createFileRoute, Link } from '@tanstack/react-router';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Crown,
  Dices,
  Loader2,
  LogIn,
  MapPin,
  Shield,
  Sword,
  User,
  Users,
  XCircle,
} from 'lucide-react';
import { useMemo, useState } from 'react';

import { useAuth } from '@/components/providers';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RouteErrorFallback } from '@/components/ui/route-error-fallback';
import { Skeleton } from '@/components/ui/skeleton';
import {
  fetchCampaignInvitePreview,
  joinCampaignByInviteCode,
} from '@/features/campaigns/campaign-storage';
import { useCharactersQuery } from '@/features/characters/use-characters-query';
import type { CharacterSummary } from '@/lib/api/characters';
import { cn } from '@/lib/utils';

export const Route = createFileRoute('/campaigns/join')({
  component: JoinCampaignPage,
  errorComponent: ({ error }) => <RouteErrorFallback error={error} />,
  validateSearch: (search: Record<string, unknown>): { code?: string } => ({
    code: typeof search.code === 'string' ? search.code : undefined,
  }),
});

// ─────────────────────────────────────────────────────────────────────────────
// Hook
// ─────────────────────────────────────────────────────────────────────────────

function useJoinCampaignState(code: string | undefined) {
  const { isAuthenticated, user } = useAuth();
  const [inviteCode, setInviteCode] = useState(code ?? '');
  const [selectedCharacterId, setSelectedCharacterId] = useState('');
  const [joinedCampaignId, setJoinedCampaignId] = useState<string | null>(null);

  const playerName = useMemo(() => {
    const metadata = user?.user_metadata as {
      full_name?: string;
      name?: string;
    };
    return (
      metadata?.full_name ??
      metadata?.name ??
      user?.email?.split('@')[0] ??
      'Player'
    );
  }, [user]);

  const { data: invitePreview, isLoading: isInviteLoading } = useQuery({
    queryKey: ['campaign-invite-preview', inviteCode],
    queryFn: () => fetchCampaignInvitePreview(inviteCode),
    enabled: isAuthenticated && inviteCode.trim().length > 0,
    retry: false,
  });

  const { data: characters, isLoading: isCharactersLoading } =
    useCharactersQuery();
  const activeCharacters = (characters ?? []).filter(
    character => !character.deletedAt
  );

  const joinMutation = useMutation({
    mutationFn: async () => {
      const selectedCharacter = activeCharacters.find(
        character => character.id === selectedCharacterId
      );

      return joinCampaignByInviteCode({
        inviteCode: inviteCode.trim(),
        playerName,
        characterId: selectedCharacter?.id ?? null,
        characterName: selectedCharacter?.name ?? null,
      });
    },
    onSuccess: campaignId => {
      setJoinedCampaignId(campaignId);
    },
  });

  const inviteIsValid = Boolean(invitePreview);
  const canJoin =
    isAuthenticated &&
    inviteIsValid &&
    Boolean(selectedCharacterId) &&
    !joinMutation.isPending;

  return {
    isAuthenticated,
    inviteCode,
    setInviteCode,
    invitePreview,
    inviteIsValid,
    isInviteLoading,
    activeCharacters,
    isCharactersLoading,
    selectedCharacterId,
    setSelectedCharacterId,
    joinMutation,
    canJoin,
    joinedCampaignId,
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// StepIndicator
// ─────────────────────────────────────────────────────────────────────────────

function StepIndicator({ currentStep }: { currentStep: 1 | 2 | 3 }) {
  const steps = [
    { num: 1, label: 'Enter Code' },
    { num: 2, label: 'Pick Character' },
    { num: 3, label: 'Join' },
  ];

  return (
    <div className="mb-8 flex items-center justify-center gap-2">
      {steps.map((step, idx) => {
        const isActive = step.num === currentStep;
        const isCompleted = step.num < currentStep;
        const isLast = idx === steps.length - 1;

        return (
          <div key={step.num} className="flex items-center gap-2">
            <div className="flex flex-col items-center gap-1">
              <div
                className={cn(
                  'flex size-8 items-center justify-center rounded-full text-xs font-bold transition-colors',
                  isActive &&
                    'bg-primary text-primary-foreground ring-primary/20 ring-2',
                  isCompleted && 'bg-success text-success-foreground',
                  !isActive && !isCompleted && 'bg-muted text-muted-foreground'
                )}
              >
                {isCompleted ? <CheckCircle2 className="size-4" /> : step.num}
              </div>
              <span
                className={cn(
                  'text-[10px] font-medium tracking-wide uppercase',
                  isActive ? 'text-foreground' : 'text-muted-foreground'
                )}
              >
                {step.label}
              </span>
            </div>
            {!isLast && (
              <div
                className={cn(
                  'mb-4 h-px w-8 transition-colors',
                  isCompleted ? 'bg-success' : 'bg-border'
                )}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// JoinCampaignAuthCard
// ─────────────────────────────────────────────────────────────────────────────

function JoinCampaignAuthCard() {
  return (
    <div className="container mx-auto max-w-xl px-4 py-8">
      <StepIndicator currentStep={1} />
      <Card className="border shadow-lg">
        <CardHeader className="text-center">
          <div className="bg-primary/10 mx-auto mb-4 flex size-14 items-center justify-center rounded-xl">
            <Users className="text-primary size-7" />
          </div>
          <CardTitle className="text-2xl font-bold tracking-tight">
            Join a Campaign
          </CardTitle>
          <CardDescription className="text-base">
            Sign in to accept an invite and attach one of your characters.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Button asChild className="w-full" size="lg">
            <Link to="/login">
              <LogIn className="mr-2 size-5" />
              Sign in to continue
            </Link>
          </Button>
          <p className="text-muted-foreground text-center text-xs">
            Don&apos;t have an account?{' '}
            <Link to="/login" className="text-primary font-medium">
              Create one — it&apos;s free
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// InviteDetailsCard
// ─────────────────────────────────────────────────────────────────────────────

function InviteDetailsCard({
  inviteCode,
  onInviteCodeChange,
  invitePreview,
  isInviteLoading,
  inviteIsValid,
}: {
  inviteCode: string;
  onInviteCodeChange: (value: string) => void;
  invitePreview: Awaited<ReturnType<typeof fetchCampaignInvitePreview>>;
  isInviteLoading: boolean;
  inviteIsValid: boolean;
}) {
  const showError =
    inviteCode.trim().length > 0 && !isInviteLoading && !inviteIsValid;

  return (
    <Card className="border shadow-sm">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base font-semibold">
          <MapPin className="text-primary size-4" />
          Invite Details
        </CardTitle>
        <CardDescription>
          Use the 12-character code your GM shared with you.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="invite-code" className="text-sm font-medium">
            Invite Code
          </Label>
          <div className="relative">
            <Input
              id="invite-code"
              value={inviteCode}
              onChange={event =>
                onInviteCodeChange(
                  event.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '')
                )
              }
              placeholder="XXXX-XXXX-XXXX"
              maxLength={12}
              className={cn(
                'font-mono text-sm tracking-widest uppercase',
                showError && 'border-destructive'
              )}
              aria-invalid={showError ? 'true' : undefined}
            />
            {isInviteLoading && (
              <Loader2 className="text-muted-foreground absolute top-1/2 right-3 size-4 -translate-y-1/2 animate-spin" />
            )}
            {inviteIsValid && !isInviteLoading && (
              <CheckCircle2 className="text-success absolute top-1/2 right-3 size-4 -translate-y-1/2" />
            )}
          </div>
        </div>

        {showError && (
          <Alert variant="destructive">
            <XCircle className="size-4" />
            <AlertTitle>Invalid invite code</AlertTitle>
            <AlertDescription>
              Double-check the code or ask your GM for a fresh invite.
            </AlertDescription>
          </Alert>
        )}

        {inviteIsValid && invitePreview && (
          <div className="border-success/20 bg-success/5 space-y-3 rounded-lg border p-4">
            <div className="flex items-center gap-3">
              <div className="bg-success/10 flex size-10 items-center justify-center rounded-lg">
                <Crown className="text-success size-5" />
              </div>
              <div>
                <p className="font-semibold">{invitePreview.name}</p>
                <Badge variant="secondary" className="mt-0.5 text-[10px]">
                  {invitePreview.status}
                </Badge>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// CharacterSelectCard
// ─────────────────────────────────────────────────────────────────────────────

function CharacterCard({
  character,
  isSelected,
  onSelect,
}: {
  character: CharacterSummary;
  isSelected: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={cn(
        'relative flex w-full items-center gap-3 rounded-lg border p-3 text-left transition-all',
        'hover:border-primary/50 hover:bg-primary/5',
        isSelected && 'border-primary bg-primary/5 ring-primary/20 ring-1'
      )}
      aria-pressed={isSelected}
    >
      <div
        className={cn(
          'flex size-10 shrink-0 items-center justify-center rounded-lg transition-colors',
          isSelected ? 'bg-primary text-primary-foreground' : 'bg-muted'
        )}
      >
        <User className="size-5" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium">{character.name}</p>
        <p className="text-muted-foreground text-xs">
          {character.className ?? 'No class'}
          {character.ancestry ? ` • ${character.ancestry}` : ''}
          {character.level ? ` • Level ${character.level}` : ''}
        </p>
      </div>
      {isSelected && <CheckCircle2 className="text-primary size-5 shrink-0" />}
    </button>
  );
}

function CharacterSelectCard({
  activeCharacters,
  isCharactersLoading,
  selectedCharacterId,
  onSelectCharacter,
  joinMutation,
  canJoin,
  joinedCampaignId,
}: {
  activeCharacters: CharacterSummary[];
  isCharactersLoading: boolean;
  selectedCharacterId: string;
  onSelectCharacter: (value: string) => void;
  joinMutation: UseMutationResult<string, Error, void, unknown>;
  canJoin: boolean;
  joinedCampaignId: string | null;
}) {
  const hasNoCharacters = activeCharacters.length === 0 && !isCharactersLoading;

  return (
    <Card className="mt-6 border shadow-sm">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base font-semibold">
          <Sword className="text-primary size-4" />
          Select Your Character
        </CardTitle>
        <CardDescription>
          Choose which character will join this campaign.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {isCharactersLoading && (
          <div className="space-y-3">
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
          </div>
        )}

        {hasNoCharacters && (
          <Alert variant="destructive">
            <AlertTriangle className="size-4" />
            <AlertTitle>No characters available</AlertTitle>
            <AlertDescription className="space-y-3">
              <p>Create a character before joining a campaign.</p>
              <Button asChild size="sm" variant="outline">
                <Link to="/character/new">
                  <Dices className="mr-1 size-4" />
                  Create Character
                </Link>
              </Button>
            </AlertDescription>
          </Alert>
        )}

        {!isCharactersLoading && activeCharacters.length > 0 && (
          <div className="space-y-2">
            <Label className="text-sm font-medium">Your Characters</Label>
            <div className="space-y-2">
              {activeCharacters.map(character => (
                <CharacterCard
                  key={character.id}
                  character={character}
                  isSelected={selectedCharacterId === character.id}
                  onSelect={() => onSelectCharacter(character.id)}
                />
              ))}
            </div>
          </div>
        )}

        {joinMutation.isError && (
          <Alert variant="destructive">
            <XCircle className="size-4" />
            <AlertTitle>Could not join</AlertTitle>
            <AlertDescription>
              Please try again or ask your GM for help.
            </AlertDescription>
          </Alert>
        )}

        {joinedCampaignId && joinMutation.isSuccess && (
          <div className="border-success/20 bg-success/5 space-y-4 rounded-lg border p-4">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="text-success mt-0.5 size-5 shrink-0" />
              <div>
                <p className="text-success font-semibold">
                  Joined successfully
                </p>
                <p className="text-sm">
                  You have been added to the campaign. Open your character sheet
                  to continue playing.
                </p>
              </div>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row">
              {selectedCharacterId ? (
                <Button asChild className="flex-1">
                  <Link
                    to="/character/view/$characterId"
                    params={{ characterId: selectedCharacterId }}
                  >
                    Open Character Sheet
                    <ArrowRight className="ml-1 size-4" />
                  </Link>
                </Button>
              ) : null}
              <Button asChild variant="outline" className="flex-1">
                <Link to="/">Back to Home</Link>
              </Button>
            </div>
          </div>
        )}

        {!joinedCampaignId && (
          <Button
            className="w-full"
            onClick={() => joinMutation.mutate(undefined)}
            disabled={!canJoin}
            isLoading={joinMutation.isPending}
            loadingText="Joining..."
          >
            <Shield className="mr-2 size-4" />
            Join Campaign
          </Button>
        )}

        {!hasNoCharacters && !joinedCampaignId && (
          <div className="text-muted-foreground text-center text-xs">
            Need a new character?{' '}
            <Link to="/character/new" className="text-primary font-medium">
              Create one now
            </Link>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// JoinCampaignPage
// ─────────────────────────────────────────────────────────────────────────────

function JoinCampaignPage() {
  const { code } = Route.useSearch();
  const state = useJoinCampaignState(code);

  if (!state.isAuthenticated) {
    return <JoinCampaignAuthCard />;
  }

  const currentStep: 1 | 2 | 3 = state.joinedCampaignId
    ? 3
    : state.inviteIsValid
      ? 2
      : 1;

  return (
    <div className="container mx-auto max-w-2xl px-4 py-8">
      <StepIndicator currentStep={currentStep} />

      <div className="mb-6 text-center">
        <div className="bg-primary/10 mx-auto mb-4 flex size-14 items-center justify-center rounded-xl">
          <Users className="text-primary size-7" />
        </div>
        <h1 className="text-3xl font-bold tracking-tight">Join a Campaign</h1>
        <p className="text-muted-foreground mt-2 text-base">
          Enter the invite code and choose which character to bring
        </p>
      </div>

      <InviteDetailsCard
        inviteCode={state.inviteCode}
        onInviteCodeChange={state.setInviteCode}
        invitePreview={state.invitePreview}
        isInviteLoading={state.isInviteLoading}
        inviteIsValid={state.inviteIsValid}
      />

      {state.inviteIsValid && (
        <CharacterSelectCard
          activeCharacters={state.activeCharacters}
          isCharactersLoading={state.isCharactersLoading}
          selectedCharacterId={state.selectedCharacterId}
          onSelectCharacter={state.setSelectedCharacterId}
          joinMutation={state.joinMutation}
          canJoin={state.canJoin}
          joinedCampaignId={state.joinedCampaignId}
        />
      )}
    </div>
  );
}
