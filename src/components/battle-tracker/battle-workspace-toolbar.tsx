import { Link } from '@tanstack/react-router';
import {
  ArrowLeft,
  ChevronDown,
  LinkIcon,
  MoreHorizontal,
  Pause,
  Play,
  Plus,
  Save,
  Skull,
  Square,
  User,
  Wand2,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import type { Campaign } from '@/lib/schemas/campaign';
import { cn } from '@/lib/utils';

import {
  BattleSaveIndicator,
  BattleSaveTooltip,
  BattleStatusBadge,
  type BattleWorkspaceStatus,
} from './battle-workspace-ui';

export type BattleWorkspaceToolbarProps =
  | {
      mode: 'standalone';
      battleName: string;
      status: BattleWorkspaceStatus;
      isSaving: boolean;
      activeBattleId: string | null;
      campaigns: Campaign[];
      isLinking: boolean;
      onNameChange: (name: string) => void;
      onStart: () => void;
      onPause: () => void;
      onEnd: () => void;
      onSave: () => void;
      onNewBattle: () => void;
      onLinkClick: () => void;
      onAddCharacter: () => void;
      onAddAdversary: () => void;
      onOpenFightBuilder: () => void;
      stats: {
        round: number;
        pcCount: number;
        adversaryCount: number;
      };
    }
  | {
      mode: 'campaign';
      campaign: Campaign;
      battleName: string;
      status: BattleWorkspaceStatus;
      isSaving: boolean;
      isDirty: boolean;
      onNameChange: (name: string) => void;
      onStart: () => void;
      onPause: () => void;
      onEnd: () => void;
      onSave: () => void;
      onAddCharacter: () => void;
      onAddAdversary: () => void;
      onOpenFightBuilder: () => void;
      stats: {
        round: number;
        pcCount: number;
        adversaryCount: number;
      };
    };

function StatusButton({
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
      <Button size="sm" className="h-7 gap-1 px-2.5" onClick={onStart}>
        <Play className="size-3.5" />
        Start
      </Button>
    );
  }
  if (status === 'active') {
    return (
      <div className="flex items-center gap-1">
        <Button
          size="sm"
          variant="outline"
          className="h-7 gap-1 px-2"
          onClick={onPause}
        >
          <Pause className="size-3.5" />
          Pause
        </Button>
        <Button
          size="sm"
          variant="destructive"
          className="h-7 gap-1 px-2"
          onClick={onEnd}
        >
          <Square className="size-3.5" />
          End
        </Button>
      </div>
    );
  }
  if (status === 'paused') {
    return (
      <div className="flex items-center gap-1">
        <Button size="sm" className="h-7 gap-1 px-2" onClick={onStart}>
          <Play className="size-3.5" />
          Resume
        </Button>
        <Button
          size="sm"
          variant="destructive"
          className="h-7 gap-1 px-2"
          onClick={onEnd}
        >
          <Square className="size-3.5" />
          End
        </Button>
      </div>
    );
  }
  return (
    <Button
      size="sm"
      variant={showNewBattle ? 'outline' : 'default'}
      className="h-7 gap-1 px-2"
      onClick={showNewBattle ? onNewBattle : onStart}
    >
      {showNewBattle ? (
        <>
          <Plus className="size-3.5" />
          New
        </>
      ) : (
        <>
          <Play className="size-3.5" />
          Restart
        </>
      )}
    </Button>
  );
}

export function BattleWorkspaceToolbar(props: BattleWorkspaceToolbarProps) {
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
      <Button
        variant="ghost"
        size="sm"
        asChild
        className="h-7 w-7 shrink-0 p-0"
      >
        <Link
          to="/gm/campaigns/$id"
          params={{ id: props.campaign.id }}
          search={{ tab: 'gm-tools' }}
          title={props.campaign.name}
        >
          <ArrowLeft className="size-4" />
        </Link>
      </Button>
    ) : (
      <Button
        variant="ghost"
        size="sm"
        asChild
        className="h-7 w-7 shrink-0 p-0"
      >
        <Link to="/gm/battles" title="All battles">
          <ArrowLeft className="size-4" />
        </Link>
      </Button>
    );

  return (
    <div className="battle-shell__toolbar flex flex-wrap items-center gap-2 px-1 py-1">
      {backLink}

      <Input
        value={battleName}
        onChange={e => onNameChange(e.target.value)}
        className="h-7 max-w-[14rem] min-w-[6rem] flex-1 border-0 bg-transparent px-1 text-sm font-semibold shadow-none focus-visible:ring-0"
        placeholder="Battle name"
        aria-label="Battle name"
      />

      <BattleStatusBadge status={status} className="h-6 shrink-0" />

      <BattleSaveTooltip
        isSaving={isSaving}
        isDirty={isDirty}
        isAutoSaveEnabled={isAutoSaveEnabled}
        mode={props.mode}
      >
        <span className="shrink-0">
          <BattleSaveIndicator
            isSaving={isSaving}
            isDirty={isDirty}
            isAutoSaveEnabled={isAutoSaveEnabled}
            isPersisted={isPersisted}
          />
        </span>
      </BattleSaveTooltip>

      <div className="text-muted-foreground hidden items-center gap-2 text-[11px] tabular-nums sm:flex">
        <span>R{stats.round}</span>
        <span className="text-blue-500/80">{stats.pcCount} PC</span>
        <span className="text-rose-500/80">{stats.adversaryCount} foe</span>
      </div>

      <div className="ml-auto flex items-center gap-1">
        <StatusButton
          status={status}
          onStart={onStart}
          onPause={onPause}
          onEnd={onEnd}
          onNewBattle={
            props.mode === 'standalone' ? props.onNewBattle : undefined
          }
          showNewBattle={props.mode === 'standalone'}
        />

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="outline"
              size="sm"
              className="h-7 w-7 p-0"
              aria-label="Battle actions"
            >
              <MoreHorizontal className="size-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuItem onClick={onSave} disabled={isSaving}>
              <Save className="mr-2 size-4" />
              {isSaving ? 'Saving…' : 'Save'}
            </DropdownMenuItem>
            {props.mode === 'standalone' && props.campaigns.length > 0 ? (
              <DropdownMenuItem
                onClick={props.onLinkClick}
                disabled={props.isLinking}
              >
                <LinkIcon className="mr-2 size-4" />
                Link campaign
              </DropdownMenuItem>
            ) : null}
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={onAddCharacter}>
              <User className="mr-2 size-4" />
              Add character
            </DropdownMenuItem>
            <DropdownMenuItem onClick={onAddAdversary}>
              <Skull className="mr-2 size-4" />
              Add adversary
            </DropdownMenuItem>
            <DropdownMenuItem onClick={onOpenFightBuilder}>
              <Wand2 className="mr-2 size-4" />
              Battle builder
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}

export function BattleToolsToggle({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onOpenChange(!open)}
      className={cn(
        'battle-shell__tools-toggle text-muted-foreground hover:text-foreground flex w-full items-center gap-1.5 px-1 py-1 text-left text-[11px] font-medium transition-colors'
      )}
    >
      <ChevronDown
        className={cn('size-3.5 transition-transform', open && 'rotate-180')}
        aria-hidden
      />
      Table controls
      <span className="text-muted-foreground/70 font-normal">
        Fear, dice, moves, countdowns, environment
      </span>
    </button>
  );
}
