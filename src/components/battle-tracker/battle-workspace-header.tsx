import { Link } from '@tanstack/react-router';
import {
  ArrowLeft,
  LinkIcon,
  Pause,
  Play,
  Plus,
  Save,
  Skull,
  Square,
  Swords,
  User,
  Wand2,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import type { Campaign } from '@/lib/schemas/campaign';
import { cn } from '@/lib/utils';

import {
  BattleSaveIndicator,
  BattleSaveTooltip,
  BattleStatChip,
  BattleStatusBadge,
  BattleWorkspaceHero,
  type BattleWorkspaceStatus,
} from './battle-workspace-ui';

type BattleWorkspaceHeaderBase = {
  battleName: string;
  status: BattleWorkspaceStatus;
  isSaving: boolean;
  onNameChange: (name: string) => void;
  onStart: () => void;
  onPause: () => void;
  onEnd: () => void;
  onSave: () => void;
  onAddCharacter: () => void;
  onAddAdversary: () => void;
  onOpenFightBuilder: () => void;
  stats?: {
    round: number;
    pcCount: number;
    adversaryCount: number;
    environmentCount: number;
  };
};

export type BattleWorkspaceHeaderProps =
  | (BattleWorkspaceHeaderBase & {
      mode: 'standalone';
      activeBattleId: string | null;
      campaigns: Campaign[];
      isLinking: boolean;
      onNewBattle: () => void;
      onLinkClick: () => void;
    })
  | (BattleWorkspaceHeaderBase & {
      mode: 'campaign';
      campaign: Campaign;
      isDirty: boolean;
    });

function StatusControls({
  status,
  onStart,
  onPause,
  onEnd,
  onNewBattle,
  showNewBattle,
}: {
  status: BattleWorkspaceStatus;
  onStart: () => void;
  onPause: () => void;
  onEnd: () => void;
  onNewBattle?: () => void;
  showNewBattle?: boolean;
}) {
  if (status === 'planning') {
    return (
      <Button size="sm" variant="default" onClick={onStart} className="gap-1.5">
        <Play className="size-4" />
        <span className="hidden sm:inline">Start Battle</span>
        <span className="sm:hidden">Start</span>
      </Button>
    );
  }

  if (status === 'active') {
    return (
      <>
        <Button
          size="sm"
          variant="outline"
          onClick={onPause}
          className="gap-1.5"
        >
          <Pause className="size-4" /> Pause
        </Button>
        <Button
          size="sm"
          variant="destructive"
          onClick={onEnd}
          className="gap-1.5"
        >
          <Square className="size-4" /> End
        </Button>
      </>
    );
  }

  if (status === 'paused') {
    return (
      <>
        <Button
          size="sm"
          variant="default"
          onClick={onStart}
          className="gap-1.5"
        >
          <Play className="size-4" /> Resume
        </Button>
        <Button
          size="sm"
          variant="destructive"
          onClick={onEnd}
          className="gap-1.5"
        >
          <Square className="size-4" /> End
        </Button>
      </>
    );
  }

  if (status === 'completed') {
    return (
      <Button
        size="sm"
        variant={showNewBattle ? 'outline' : 'default'}
        onClick={showNewBattle ? onNewBattle : onStart}
        className="gap-1.5"
      >
        {showNewBattle ? (
          <>
            <Plus className="size-4" /> New Battle
          </>
        ) : (
          <>
            <Play className="size-4" /> Restart
          </>
        )}
      </Button>
    );
  }

  return null;
}

export function BattleWorkspaceHeader(props: BattleWorkspaceHeaderProps) {
  const {
    battleName,
    status,
    isSaving,
    onNameChange,
    onStart,
    onPause,
    onEnd,
    onSave,
    onAddCharacter,
    onAddAdversary,
    onOpenFightBuilder,
    stats,
  } = props;

  const isAutoSaveEnabled =
    props.mode === 'campaign' && (status === 'active' || status === 'paused');

  const isDirty = props.mode === 'campaign' ? props.isDirty : false;
  const isPersisted =
    props.mode === 'standalone' ? Boolean(props.activeBattleId) : true;

  const backLink =
    props.mode === 'campaign' ? (
      <Button variant="ghost" size="sm" asChild className="h-8 w-fit gap-1.5">
        <Link
          to="/gm/campaigns/$id"
          params={{ id: props.campaign.id }}
          search={{ tab: 'gm-tools' }}
        >
          <ArrowLeft className="size-4" />
          <span className="max-w-[12rem] truncate sm:max-w-[16rem]">
            {props.campaign.name}
          </span>
        </Link>
      </Button>
    ) : (
      <Button variant="ghost" size="sm" asChild className="h-8 w-fit gap-1.5">
        <Link to="/gm/saved-encounters">
          <ArrowLeft className="size-4" />
          <span className="hidden sm:inline">Encounters library</span>
          <span className="sm:hidden">Encounters</span>
        </Link>
      </Button>
    );

  const contextLabel =
    props.mode === 'campaign' ? 'Campaign combat' : 'Standalone encounter';

  const description =
    props.mode === 'campaign'
      ? 'Linked to your campaign — party sheets sync when characters are added from the roster.'
      : 'Quick combat for one-off sessions. Link to a campaign anytime to keep encounters with your story.';

  return (
    <header className="battle-workspace-header mb-4 shrink-0 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        {backLink}
        <span className="text-muted-foreground hidden text-xs font-medium tracking-wide uppercase sm:inline">
          {contextLabel}
        </span>
      </div>

      <BattleWorkspaceHero
        eyebrow="Battle tracker"
        title={
          <Input
            value={battleName}
            onChange={e => onNameChange(e.target.value)}
            className="battle-workspace-name-input h-auto border-0 bg-transparent px-0 text-xl font-bold shadow-none focus-visible:ring-0 sm:text-2xl"
            placeholder="Encounter name..."
          />
        }
        description={description}
        badges={
          <>
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <span>
                    <BattleStatusBadge status={status} />
                  </span>
                </TooltipTrigger>
                <TooltipContent>
                  {status === 'planning' && (
                    <p>
                      Start the battle to track spotlight and enable auto-save.
                    </p>
                  )}
                  {status === 'active' && <p>Battle in progress.</p>}
                  {status === 'paused' && (
                    <p>Battle paused — resume when ready.</p>
                  )}
                  {status === 'completed' && <p>Encounter ended.</p>}
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
            <BattleSaveTooltip
              isSaving={isSaving}
              isDirty={isDirty}
              isAutoSaveEnabled={isAutoSaveEnabled}
              mode={props.mode}
            >
              <span>
                <BattleSaveIndicator
                  isSaving={isSaving}
                  isDirty={isDirty}
                  isAutoSaveEnabled={isAutoSaveEnabled}
                  isPersisted={isPersisted}
                />
              </span>
            </BattleSaveTooltip>
          </>
        }
        stats={
          stats ? (
            <>
              <BattleStatChip
                icon={Swords}
                label="Round"
                value={stats.round}
                tone="amber"
              />
              <BattleStatChip
                icon={User}
                label="PCs"
                value={stats.pcCount}
                tone="blue"
              />
              <BattleStatChip
                icon={Skull}
                label="Foes"
                value={stats.adversaryCount}
                tone="rose"
              />
              {stats.environmentCount > 0 ? (
                <BattleStatChip
                  icon={Swords}
                  label="Env"
                  value={stats.environmentCount}
                  tone="neutral"
                />
              ) : null}
            </>
          ) : undefined
        }
      />

      <div className="battle-workspace-toolbar flex flex-wrap items-center gap-2">
        <StatusControls
          status={status}
          onStart={onStart}
          onPause={onPause}
          onEnd={onEnd}
          onNewBattle={
            props.mode === 'standalone' ? props.onNewBattle : undefined
          }
          showNewBattle={props.mode === 'standalone'}
        />

        <div className="border-border hidden h-7 border-l sm:block" />

        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                size="sm"
                variant="outline"
                onClick={onSave}
                disabled={isSaving}
                className="gap-1.5"
              >
                <Save className="size-4" />
                <span className="hidden sm:inline">
                  {isSaving ? 'Saving...' : 'Save'}
                </span>
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              {isAutoSaveEnabled
                ? 'Force save now (auto-save is on)'
                : props.mode === 'campaign'
                  ? 'Save battle to campaign'
                  : 'Save standalone encounter'}
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>

        {props.mode === 'standalone' && props.campaigns.length > 0 ? (
          <Button
            variant="outline"
            size="sm"
            onClick={props.onLinkClick}
            disabled={props.isLinking}
            className="gap-1.5"
          >
            <LinkIcon className="size-4" />
            <span className="hidden sm:inline">Link campaign</span>
            <span className="sm:hidden">Link</span>
          </Button>
        ) : null}

        <div className="border-border ml-auto hidden h-7 border-l sm:block" />

        <span className="text-muted-foreground hidden text-xs font-medium sm:inline">
          Add to roster
        </span>
        <Button
          size="sm"
          variant="outline"
          onClick={onAddCharacter}
          className="gap-1.5"
        >
          <User className="size-4" />
          <span className="hidden sm:inline">Character</span>
          <span className="sm:hidden">PC</span>
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={onAddAdversary}
          className="gap-1.5"
        >
          <Skull className="size-4" />
          <span className="hidden sm:inline">Adversary</span>
          <span className="sm:hidden">Foe</span>
        </Button>
        <Button
          size="sm"
          onClick={onOpenFightBuilder}
          className={cn('gap-1.5', 'battle-workspace-fight-builder-btn')}
        >
          <Wand2 className="size-4" />
          <span className="hidden sm:inline">Fight Builder</span>
          <span className="sm:hidden">Build</span>
        </Button>
      </div>
    </header>
  );
}
