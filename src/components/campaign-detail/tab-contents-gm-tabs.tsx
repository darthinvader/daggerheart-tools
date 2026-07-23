/**
 * Campaign detail — GM-side tabs.
 *
 * GM Tools (lazy), Session Zero (lazy + legacy questions), Players (invite +
 * roster + party inventory). Includes the CharacterNameCell query helper.
 */
import { useQuery } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { Copy, FileText, MessageSquare, Users } from 'lucide-react';
import { lazy, Suspense } from 'react';
import { EditableQuestions } from '@/components/campaign-detail/editable-questions';
import { PartyInventory } from '@/components/campaign-detail/party-inventory';
import { GmEmptyState, GmSurfaceCard } from '@/components/gm/gm-surface';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Textarea } from '@/components/ui/textarea';
import { fetchCharacter } from '@/lib/api/characters';
import type { BattleState } from '@/lib/schemas/battle';
import type {
  Campaign,
  CampaignFrame,
  CampaignPlayer,
} from '@/lib/schemas/campaign';
import type { SessionZero } from '@/lib/schemas/session-zero';
import { CampaignFrameEditSection } from './campaign-studio/campaign-frame-edit-section';
import { CampaignStudioSection } from './campaign-studio/campaign-studio-section';
import type { ChecklistItem } from './gm-tools/types';
import { CampaignPanelSkeleton } from './tab-contents-shared';

const GMToolsPanel = lazy(() =>
  import('./gm-tools/gm-tools-panel').then(m => ({ default: m.GMToolsPanel }))
);
const SessionZeroPanel = lazy(() =>
  import('./session-zero-panel').then(m => ({ default: m.SessionZeroPanel }))
);

const DEFAULT_CHECKLIST_ITEMS: ChecklistItem[] = [
  { id: 'default-1', text: 'Review last session notes', checked: false },
  { id: 'default-2', text: 'Check active quests & objectives', checked: false },
  {
    id: 'default-3',
    text: 'Prepare 2-3 NPC voices/mannerisms',
    checked: false,
  },
  { id: 'default-4', text: 'Have a "yes, and" backup plan', checked: false },
  { id: 'default-5', text: 'Note player character goals', checked: false },
  {
    id: 'default-6',
    text: 'Prepare one memorable description',
    checked: false,
  },
  { id: 'default-7', text: 'Check the Fear track', checked: false },
];

interface GMToolsTabProps {
  campaignId: string;
  battles: BattleState[];
  playerNames?: string[];
  sessionPrepChecklist: ChecklistItem[] | undefined;
  onAddNPC: (
    name: string,
    extra?: { personality?: string; motivation?: string }
  ) => void | Promise<void>;
  onAddLocation: (name: string) => void | Promise<void>;
  onAddQuest: (title: string) => void | Promise<void>;
  onChecklistChange: (items: ChecklistItem[]) => void;
  onDeleteBattle: (battleId: string) => void | Promise<void>;
}

export function GMToolsTabContent({
  campaignId,
  battles,
  playerNames,
  sessionPrepChecklist,
  onAddNPC,
  onAddLocation,
  onAddQuest,
  onChecklistChange,
  onDeleteBattle,
}: GMToolsTabProps) {
  return (
    <div className="flex min-h-0 flex-col gap-3">
      <Suspense fallback={<CampaignPanelSkeleton />}>
        <GMToolsPanel
          variant="workspace"
          campaignId={campaignId}
          battles={battles}
          playerNames={playerNames}
          onAddNPC={onAddNPC}
          onAddLocation={onAddLocation}
          onAddQuest={onAddQuest}
          checklistItems={
            sessionPrepChecklist?.length
              ? sessionPrepChecklist
              : DEFAULT_CHECKLIST_ITEMS
          }
          onChecklistChange={onChecklistChange}
          onDeleteBattle={onDeleteBattle}
        />
      </Suspense>
    </div>
  );
}

interface SessionZeroTabProps {
  campaignId: string;
  frame: CampaignFrame;
  updateFrame: (updates: Partial<CampaignFrame>) => void;
  sessionZero: Campaign['sessionZero'];
  onSessionZeroChange: (sessionZero: SessionZero) => void;
  onBlur: () => void;
}

export function SessionZeroTabContent({
  campaignId,
  frame,
  updateFrame,
  sessionZero,
  onSessionZeroChange,
  onBlur,
}: SessionZeroTabProps) {
  const questionCount = frame.sessionZeroQuestions.length;

  return (
    <CampaignStudioSection className="space-y-6">
      <Suspense fallback={<CampaignPanelSkeleton />}>
        <SessionZeroPanel
          sessionZero={sessionZero}
          onChange={onSessionZeroChange}
          onBlur={onBlur}
        />
      </Suspense>

      <CampaignFrameEditSection
        title="Session zero questions"
        hint="Discussion prompts for your table — frame-specific or custom. Share during session zero or character creation."
        icon={MessageSquare}
        iconClassName="text-teal-500"
        defaultOpen={questionCount > 0}
        storageKey={`${campaignId}:frame:session-zero-questions`}
        badge={
          questionCount > 0 ? (
            <span className="bg-muted text-muted-foreground rounded-full px-2 py-0.5 text-[10px] font-medium tabular-nums">
              {questionCount}
            </span>
          ) : undefined
        }
      >
        <EditableQuestions
          questions={frame.sessionZeroQuestions}
          onChange={sessionZeroQuestions =>
            updateFrame({ sessionZeroQuestions })
          }
          onBlur={onBlur}
        />
      </CampaignFrameEditSection>
    </CampaignStudioSection>
  );
}

interface PlayersTabProps {
  campaign: Campaign;
  inviteLink: string;
  onCopyInviteCode: () => void;
  onCopyInviteLink: () => void;
  onUpdatePartyInventory: (items: Campaign['partyInventory']) => void;
  onUpdatePlayers: (players: Campaign['players']) => void;
}

export function PlayersTabContent({
  campaign,
  inviteLink,
  onCopyInviteCode,
  onCopyInviteLink,
  onUpdatePartyInventory,
  onUpdatePlayers,
}: PlayersTabProps) {
  const players = campaign.players ?? [];

  return (
    <CampaignStudioSection className="space-y-6">
      <GmSurfaceCard
        title="Invite players"
        description="Share the link or invite code so players can join and pick a character."
        icon={FileText}
        tone="blue"
      >
        <div className="space-y-4">
          <div className="space-y-2">
            <Label className="text-xs">Invite link</Label>
            <div className="flex gap-2">
              <Input value={inviteLink} readOnly />
              <Button
                type="button"
                variant="secondary"
                size="icon"
                onClick={onCopyInviteLink}
                disabled={!inviteLink}
                aria-label="Copy invite link"
              >
                <Copy className="size-4" />
              </Button>
            </div>
          </div>
          <div className="space-y-2">
            <Label className="text-xs">Invite code</Label>
            <div className="flex items-center gap-2">
              <Badge variant="secondary" className="font-mono">
                {campaign.inviteCode ?? 'Unavailable'}
              </Badge>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="size-8"
                onClick={onCopyInviteCode}
                disabled={!campaign.inviteCode}
                aria-label="Copy invite code"
              >
                <Copy className="size-4" />
              </Button>
            </div>
          </div>
        </div>
      </GmSurfaceCard>

      <GmSurfaceCard
        title="Players"
        description="Who joined and which character they selected."
        icon={Users}
        tone="emerald"
      >
        {players.length === 0 ? (
          <GmEmptyState
            icon={Users}
            title="No players yet"
            description="Share the invite link above. Once they join, they can select or create a character."
          />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Player</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Character</TableHead>
                <TableHead>Notes</TableHead>
                <TableHead className="text-right">View</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {players.map(player => (
                <TableRow key={player.id}>
                  <TableCell className="font-medium">
                    {player.name || 'Unnamed Player'}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="capitalize">
                      {player.role}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <CharacterNameCell player={player} />
                  </TableCell>
                  <TableCell>
                    <Textarea
                      value={player.notes ?? ''}
                      onChange={e => {
                        const updated = players.map(p =>
                          p.id === player.id
                            ? { ...p, notes: e.target.value }
                            : p
                        );
                        onUpdatePlayers(updated);
                      }}
                      rows={2}
                      placeholder="GM notes..."
                      className="min-w-[160px] text-xs"
                    />
                  </TableCell>
                  <TableCell className="text-right">
                    {player.characterId ? (
                      <Button variant="outline" size="sm" asChild>
                        <Link
                          to="/character/view/$characterId"
                          params={{ characterId: player.characterId }}
                          search={{ tab: 'combat' }}
                        >
                          View
                        </Link>
                      </Button>
                    ) : (
                      <span className="text-muted-foreground text-xs">—</span>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </GmSurfaceCard>

      <PartyInventory
        items={campaign.partyInventory ?? []}
        onUpdate={onUpdatePartyInventory}
      />
    </CampaignStudioSection>
  );
}

/**
 * Fetch and display fresh character name; falls back to cached characterName
 * if the fetch fails.
 */
function CharacterNameCell({ player }: { player: CampaignPlayer }) {
  const { data: character, isLoading } = useQuery({
    queryKey: ['character-name', player.characterId],
    queryFn: () => fetchCharacter(player.characterId!),
    enabled: Boolean(player.characterId),
    staleTime: 30_000, // Cache for 30s — names change rarely
    select: data => data.identity?.name,
  });

  if (!player.characterId) {
    return <span className="text-muted-foreground">Not selected</span>;
  }

  if (isLoading) {
    return <span className="text-muted-foreground">Loading...</span>;
  }

  const displayName = character || player.characterName;

  if (!displayName) {
    return (
      <span className="text-muted-foreground font-mono text-xs">
        {player.characterId.slice(0, 8)}...
      </span>
    );
  }

  return <span>{displayName}</span>;
}
