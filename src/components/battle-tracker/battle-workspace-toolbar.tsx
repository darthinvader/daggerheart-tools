import { Link } from '@tanstack/react-router';
import {
  ArrowLeft,
  ChevronDown,
  LinkIcon,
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

type ActionTone = 'emerald' | 'amber' | 'blue' | 'rose' | 'violet';

const ACTION_TONE_CLASSES: Record<ActionTone, string> = {
  emerald:
    'border-emerald-500/40 text-emerald-600 hover:bg-emerald-500/10 dark:text-emerald-400',
  amber:
    'border-amber-500/40 text-amber-600 hover:bg-amber-500/10 dark:text-amber-400',
  blue: 'border-blue-500/40 text-blue-600 hover:bg-blue-500/10 dark:text-blue-400',
  rose: 'border-rose-500/40 text-rose-600 hover:bg-rose-500/10 dark:text-rose-400',
  violet:
    'border-violet-500/40 text-violet-600 hover:bg-violet-500/10 dark:text-violet-400',
};

/** Toolbar action with its own color so the buttons read as distinct actions. */
function ToolbarActionButton({
  tone,
  label,
  fullLabel,
  icon: Icon,
  onClick,
  disabled,
}: {
  tone: ActionTone;
  label: string;
  fullLabel: string;
  icon: React.ComponentType<{ className?: string }>;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <Button
      size="sm"
      variant="outline"
      className={cn('h-7 gap-1 px-2', ACTION_TONE_CLASSES[tone])}
      onClick={onClick}
      disabled={disabled}
      title={fullLabel}
      aria-label={fullLabel}
    >
      <Icon className="size-3.5" />
      <span className="hidden lg:inline">{label}</span>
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

        <ToolbarActionButton
          tone="emerald"
          label={isSaving ? 'Saving…' : 'Save'}
          fullLabel="Save battle"
          icon={Save}
          onClick={onSave}
          disabled={isSaving}
        />
        {props.mode === 'standalone' && props.campaigns.length > 0 ? (
          <ToolbarActionButton
            tone="amber"
            label={props.isLinking ? 'Linking…' : 'Link'}
            fullLabel="Link battle to a campaign"
            icon={LinkIcon}
            onClick={props.onLinkClick}
            disabled={props.isLinking}
          />
        ) : null}
        <ToolbarActionButton
          tone="blue"
          label="Character"
          fullLabel="Add character"
          icon={User}
          onClick={onAddCharacter}
        />
        <ToolbarActionButton
          tone="rose"
          label="Adversary"
          fullLabel="Add adversary"
          icon={Skull}
          onClick={onAddAdversary}
        />
        <ToolbarActionButton
          tone="violet"
          label="Builder"
          fullLabel="Battle builder"
          icon={Wand2}
          onClick={onOpenFightBuilder}
        />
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
