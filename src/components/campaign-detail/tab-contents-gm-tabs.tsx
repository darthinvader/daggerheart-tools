/**
 * Campaign detail — GM-side tabs.
 *
 * GM Tools (lazy), Session Zero (lazy + legacy questions), Players (invite +
 * roster + party inventory). Includes the CharacterNameCell query helper.
 */
import { useQuery } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { Copy, FileText, HelpCircle, MessageSquare, Users } from 'lucide-react';
import { lazy, Suspense } from 'react';

import { EditableQuestions } from '@/components/campaign-detail/editable-questions';
import { PartyInventory } from '@/components/campaign-detail/party-inventory';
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Textarea } from '@/components/ui/textarea';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { fetchCharacter } from '@/lib/api/characters';
import type { BattleState } from '@/lib/schemas/battle';
import type {
  Campaign,
  CampaignFrame,
  CampaignPlayer,
} from '@/lib/schemas/campaign';
import type { SessionZero } from '@/lib/schemas/session-zero';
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
    <CampaignStudioSection className="space-y-6">
      <Suspense fallback={<CampaignPanelSkeleton />}>
        <GMToolsPanel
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
    </CampaignStudioSection>
  );
}

interface SessionZeroTabProps {
  frame: CampaignFrame;
  updateFrame: (updates: Partial<CampaignFrame>) => void;
  sessionZero: Campaign['sessionZero'];
  onSessionZeroChange: (sessionZero: SessionZero) => void;
  onBlur: () => void;
}

export function SessionZeroTabContent({
  frame,
  updateFrame,
  sessionZero,
  onSessionZeroChange,
  onBlur,
}: SessionZeroTabProps) {
  return (
    <CampaignStudioSection className="space-y-6">
      <Suspense fallback={<CampaignPanelSkeleton />}>
        <SessionZeroPanel
          sessionZero={sessionZero}
          onChange={onSessionZeroChange}
          onBlur={onBlur}
        />
      </Suspense>

      {/* Legacy Session Zero Questions (from Campaign Frame) */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <MessageSquare className="h-4 w-4 text-teal-500" />
            Additional Session Zero Questions
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <HelpCircle className="text-muted-foreground h-4 w-4 cursor-help" />
                </TooltipTrigger>
                <TooltipContent side="right" className="max-w-xs">
                  <p>
                    Custom discussion prompts from your campaign frame template.
                  </p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </CardTitle>
          <CardDescription>
            Custom questions from your campaign frame
          </CardDescription>
        </CardHeader>
        <CardContent>
          <EditableQuestions
            questions={frame.sessionZeroQuestions}
            onChange={sessionZeroQuestions =>
              updateFrame({ sessionZeroQuestions })
            }
            onBlur={onBlur}
          />
        </CardContent>
      </Card>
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
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <FileText className="h-4 w-4 text-blue-500" />
            Invite Players
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <HelpCircle className="text-muted-foreground h-4 w-4 cursor-help" />
                </TooltipTrigger>
                <TooltipContent side="right" className="max-w-xs">
                  <p>
                    Share the invite link or code with players. They can then
                    select or create their character.
                  </p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </CardTitle>
          <CardDescription>
            Share this link or invite code with your players so they can join
            and select a character.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label className="text-xs">Invite Link</Label>
            <div className="flex gap-2">
              <Input value={inviteLink} readOnly />
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={onCopyInviteLink}
                disabled={!inviteLink}
                aria-label="Copy invite link"
              >
                <Copy className="h-4 w-4" />
              </Button>
            </div>
          </div>
          <div className="space-y-2">
            <Label className="text-xs">Invite Code</Label>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="font-mono">
                {campaign.inviteCode ?? 'Unavailable'}
              </Badge>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={onCopyInviteCode}
                disabled={!campaign.inviteCode}
                aria-label="Copy invite code"
              >
                <Copy className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Users className="h-4 w-4 text-green-500" />
            Players
          </CardTitle>
          <CardDescription>
            Track who has joined and which character they selected.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {players.length === 0 ? (
            <div className="py-12 text-center">
              <div className="bg-muted mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full">
                <Users className="text-muted-foreground h-6 w-6" />
              </div>
              <h3 className="mb-2 font-medium">No players have joined yet</h3>
              <p className="text-muted-foreground mx-auto max-w-sm text-sm">
                Share the invite link or code above with your players. Once they
                join, they can select or create a character for this campaign.
              </p>
            </div>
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
        </CardContent>
      </Card>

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
