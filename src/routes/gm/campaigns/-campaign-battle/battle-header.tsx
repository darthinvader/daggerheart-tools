/**
 * Campaign battle route — header (back link, name, status + save badges,
 * status controls, save button, add buttons).
 */
import { Link } from '@tanstack/react-router';
import {
  ArrowLeft,
  Check,
  Loader2,
  Pause,
  Play,
  Save,
  Square,
  Swords,
  User,
  Wand2,
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import type { Campaign } from '@/lib/schemas/campaign';

const STATUS_COLORS = {
  planning: 'bg-muted text-muted-foreground',
  active: 'bg-green-500/20 text-green-700 dark:text-green-400',
  paused: 'bg-yellow-500/20 text-yellow-700 dark:text-yellow-400',
  completed: 'bg-blue-500/20 text-blue-700 dark:text-blue-400',
} as const;

type BattleStatus = keyof typeof STATUS_COLORS;

function SaveStatusIndicator({
  isSaving,
  isDirty,
  isAutoSaveEnabled,
}: {
  isSaving: boolean;
  isDirty: boolean;
  isAutoSaveEnabled: boolean;
}) {
  if (isSaving) {
    return (
      <Badge variant="outline" className="gap-1 text-xs">
        <Loader2 className="size-3 animate-spin" />
        Saving...
      </Badge>
    );
  }
  if (isDirty && !isAutoSaveEnabled) {
    return (
      <Badge
        variant="outline"
        className="border-amber-300 text-xs text-amber-600"
      >
        Unsaved
      </Badge>
    );
  }
  if (isAutoSaveEnabled) {
    return (
      <Badge
        variant="outline"
        className="gap-1 border-green-300 text-xs text-green-600"
      >
        <Check className="size-3" />
        Auto-save
      </Badge>
    );
  }
  return null;
}

function SaveStatusTooltipContent({
  isSaving,
  isDirty,
  isAutoSaveEnabled,
}: {
  isSaving: boolean;
  isDirty: boolean;
  isAutoSaveEnabled: boolean;
}) {
  if (isSaving) return <p>Saving battle to campaign...</p>;
  if (isDirty && !isAutoSaveEnabled) {
    return (
      <p>
        You have unsaved changes. Start the battle for auto-save or save
        manually.
      </p>
    );
  }
  if (isAutoSaveEnabled) {
    return (
      <p>
        Changes are automatically saved every 3 seconds while the battle is
        active or paused.
      </p>
    );
  }
  return null;
}

function StatusTooltipContent({ status }: { status: BattleStatus }) {
  switch (status) {
    case 'planning':
      return <p>Click "Start" to begin the battle and enable auto-save</p>;
    case 'active':
      return <p>Battle in progress — changes auto-save every 3 seconds</p>;
    case 'paused':
      return <p>Battle paused — changes still auto-save</p>;
    case 'completed':
      return <p>Battle ended — use manual save if needed</p>;
  }
}

interface StatusControlsProps {
  status: BattleStatus;
  onStart: () => void;
  onPause: () => void;
  onEnd: () => void;
}

function StatusControls({
  status,
  onStart,
  onPause,
  onEnd,
}: StatusControlsProps) {
  switch (status) {
    case 'planning':
      return (
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button size="sm" variant="default" onClick={onStart}>
                <Play className="mr-1.5 size-4" /> Start
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Start the battle and enable auto-save</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      );
    case 'active':
      return (
        <>
          <Button size="sm" variant="outline" onClick={onPause}>
            <Pause className="mr-1.5 size-4" /> Pause
          </Button>
          <Button size="sm" variant="destructive" onClick={onEnd}>
            <Square className="mr-1.5 size-4" /> End
          </Button>
        </>
      );
    case 'paused':
      return (
        <>
          <Button size="sm" variant="default" onClick={onStart}>
            <Play className="mr-1.5 size-4" /> Resume
          </Button>
          <Button size="sm" variant="destructive" onClick={onEnd}>
            <Square className="mr-1.5 size-4" /> End
          </Button>
        </>
      );
    case 'completed':
      return (
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button size="sm" variant="default" onClick={onStart}>
                <Play className="mr-1.5 size-4" /> Restart
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Restart the battle and enable auto-save</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      );
  }
}

export interface CampaignBattleHeaderProps {
  campaign: Campaign;
  battleName: string;
  status: BattleStatus;
  isDirty: boolean;
  isSaving: boolean;
  onNameChange: (name: string) => void;
  onStart: () => void;
  onPause: () => void;
  onEnd: () => void;
  onSave: () => void;
  onAddCharacter: () => void;
  onAddAdversary: () => void;
  onOpenFightBuilder: () => void;
}

export function CampaignBattleHeader({
  campaign,
  battleName,
  status,
  isDirty,
  isSaving,
  onNameChange,
  onStart,
  onPause,
  onEnd,
  onSave,
  onAddCharacter,
  onAddAdversary,
  onOpenFightBuilder,
}: CampaignBattleHeaderProps) {
  const isAutoSaveEnabled = status === 'active' || status === 'paused';

  return (
    <div className="mb-6 space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
          <Button variant="ghost" size="sm" asChild className="w-fit">
            <Link
              to="/gm/campaigns/$id"
              params={{ id: campaign.id }}
              search={{ tab: 'gm-tools' }}
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              {campaign.name}
            </Link>
          </Button>
          <div className="flex items-center gap-2">
            <Input
              value={battleName}
              onChange={e => onNameChange(e.target.value)}
              className="h-8 w-48 text-sm font-medium"
              placeholder="Battle name..."
            />
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Badge className={STATUS_COLORS[status]}>{status}</Badge>
                </TooltipTrigger>
                <TooltipContent>
                  <StatusTooltipContent status={status} />
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <div>
                    <SaveStatusIndicator
                      isSaving={isSaving}
                      isDirty={isDirty}
                      isAutoSaveEnabled={isAutoSaveEnabled}
                    />
                  </div>
                </TooltipTrigger>
                <TooltipContent>
                  <SaveStatusTooltipContent
                    isSaving={isSaving}
                    isDirty={isDirty}
                    isAutoSaveEnabled={isAutoSaveEnabled}
                  />
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <StatusControls
            status={status}
            onStart={onStart}
            onPause={onPause}
            onEnd={onEnd}
          />

          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={onSave}
                  disabled={isSaving}
                >
                  <Save className="mr-1.5 size-4" /> Save
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                {isAutoSaveEnabled ? (
                  <p>Force save now (auto-save is enabled)</p>
                ) : (
                  <p>Save battle to campaign</p>
                )}
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>

          <div className="border-border flex gap-2 border-l pl-2">
            <Button size="sm" variant="outline" onClick={onAddCharacter}>
              <User className="mr-1.5 size-4" /> Character
            </Button>
            <Button size="sm" variant="outline" onClick={onAddAdversary}>
              <Swords className="mr-1.5 size-4" /> Adversary
            </Button>
            <Button size="sm" onClick={onOpenFightBuilder} className="gap-1">
              <Wand2 className="size-4" /> Fight Builder
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
