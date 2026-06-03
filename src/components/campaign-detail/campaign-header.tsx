import {
  ArrowLeft,
  Check,
  Copy,
  Download,
  Keyboard,
  Loader2,
  Save,
  Settings,
  Swords,
} from 'lucide-react';
import { useState } from 'react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import type { Campaign, CampaignPhase } from '@/lib/schemas/campaign';

const PHASE_CONFIG: Record<CampaignPhase, { label: string; color: string }> = {
  prologue: {
    label: 'Prologue',
    color: 'bg-gray-100 text-gray-700 border-gray-300',
  },
  'act-1': {
    label: 'Act 1',
    color: 'bg-blue-100 text-blue-700 border-blue-300',
  },
  'act-2': {
    label: 'Act 2',
    color: 'bg-amber-100 text-amber-700 border-amber-300',
  },
  'act-3': {
    label: 'Act 3',
    color: 'bg-orange-100 text-orange-700 border-orange-300',
  },
  climax: { label: 'Climax', color: 'bg-red-100 text-red-700 border-red-300' },
  epilogue: {
    label: 'Epilogue',
    color: 'bg-green-100 text-green-700 border-green-300',
  },
};
import {
  exportCampaignAsJson,
  exportCampaignAsMarkdown,
} from '@/features/campaigns/campaign-export';

type SaveStatus = 'saved' | 'unsaved' | 'saving';

// --- Lookup maps ---

const SAVE_STATUS_TOOLTIP: Record<SaveStatus, string> = {
  saving: 'Saving campaign...',
  unsaved: 'You have unsaved changes',
  saved: 'All changes saved',
};

const KEYBOARD_SHORTCUTS = [
  { label: 'Save campaign', shortcut: 'Ctrl+S' },
  { label: 'Toggle sidebar', shortcut: 'Ctrl+B' },
  { label: 'Navigate items', shortcut: '← →' },
  { label: 'Close panel', shortcut: 'Esc' },
] as const;

// --- Helper functions ---

function computeRelativeTimeLabel(diffDays: number): string {
  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays} days ago`;
  if (diffDays < 30) {
    const weeks = Math.floor(diffDays / 7);
    return `${weeks} week${weeks > 1 ? 's' : ''} ago`;
  }
  if (diffDays < 365) {
    const months = Math.floor(diffDays / 30);
    return `${months} month${months > 1 ? 's' : ''} ago`;
  }
  const years = Math.floor(diffDays / 365);
  return `${years} year${years > 1 ? 's' : ''} ago`;
}

// --- Sub-components ---

function SaveStatusBadge({ status }: { status: SaveStatus }) {
  if (status === 'saving') {
    return (
      <Badge variant="outline" className="gap-1 text-xs">
        <Loader2 className="size-3 animate-spin" />
        Saving...
      </Badge>
    );
  }
  if (status === 'unsaved') {
    return (
      <Badge
        variant="outline"
        className="border-amber-300 text-xs text-amber-600"
      >
        Unsaved
      </Badge>
    );
  }
  return (
    <Badge
      variant="outline"
      className="gap-1 border-green-300 text-xs text-green-600"
    >
      <Check className="size-3" />
      Saved
    </Badge>
  );
}

function SaveStatusIndicator({ saveStatus }: { saveStatus: SaveStatus }) {
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <div>
            <SaveStatusBadge status={saveStatus} />
          </div>
        </TooltipTrigger>
        <TooltipContent>
          <p>{SAVE_STATUS_TOOLTIP[saveStatus]}</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

function CampaignSettingsPopover({
  campaign,
  onBeastFeastToggle,
  onCalendarToggle,
  onShopToggle,
}: {
  campaign: Campaign;
  onBeastFeastToggle?: (enabled: boolean) => void;
  onCalendarToggle?: (enabled: boolean) => void;
  onShopToggle?: (enabled: boolean) => void;
}) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="text-muted-foreground size-8"
          aria-label="Campaign settings"
        >
          <Settings className="size-4" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-56 text-sm" align="end">
        <p className="mb-3 font-semibold">Campaign Settings</p>
        <div className="flex items-center justify-between">
          <Label htmlFor="beast-feast-toggle" className="text-xs">
            Enable Beast Feast
          </Label>
          <Switch
            id="beast-feast-toggle"
            checked={campaign.beastFeastEnabled ?? false}
            onCheckedChange={v => onBeastFeastToggle?.(v)}
          />
        </div>
        <div className="mt-2 flex items-center justify-between">
          <Label htmlFor="calendar-toggle" className="text-xs">
            Enable Calendar
          </Label>
          <Switch
            id="calendar-toggle"
            checked={campaign.calendarEnabled ?? false}
            onCheckedChange={v => onCalendarToggle?.(v)}
          />
        </div>
        <div className="mt-2 flex items-center justify-between">
          <Label htmlFor="shop-toggle" className="text-xs">
            Enable Shop
          </Label>
          <Switch
            id="shop-toggle"
            checked={campaign.shopEnabled ?? false}
            onCheckedChange={v => onShopToggle?.(v)}
          />
        </div>
      </PopoverContent>
    </Popover>
  );
}

function KeyboardShortcutsPopover() {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="text-muted-foreground size-8"
          aria-label="Keyboard shortcuts"
        >
          <Keyboard className="size-4" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-56 text-sm" align="end">
        <p className="mb-2 font-semibold">Keyboard Shortcuts</p>
        <ul className="space-y-1 text-xs">
          {KEYBOARD_SHORTCUTS.map(({ label, shortcut }) => (
            <li key={shortcut} className="flex justify-between">
              <span>{label}</span>
              <kbd className="bg-muted rounded border px-1.5 py-0.5 font-mono text-[10px]">
                {shortcut}
              </kbd>
            </li>
          ))}
        </ul>
      </PopoverContent>
    </Popover>
  );
}

function ExportDropdown({ campaign }: { campaign: Campaign }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm">
          <Download className="mr-2 size-4" />
          Export
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={() => exportCampaignAsJson(campaign)}>
          Export as JSON
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => exportCampaignAsMarkdown(campaign)}>
          Export as Markdown
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function SaveButton({
  saving,
  hasChanges,
  onSave,
}: {
  saving: boolean;
  hasChanges: boolean;
  onSave: () => void;
}) {
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button onClick={onSave} disabled={!hasChanges || saving} size="sm">
            <Save className="mr-2 size-4" />
            {saving ? 'Saving...' : 'Save Changes'}
            <kbd className="bg-muted text-muted-foreground ml-2 hidden rounded px-1.5 py-0.5 text-[10px] font-medium sm:inline">
              Ctrl+S
            </kbd>
          </Button>
        </TooltipTrigger>
        <TooltipContent>
          <p>Save campaign (Ctrl+S)</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

function InviteCodeSection({
  inviteCode,
  onCopyInviteCode,
}: {
  inviteCode: string;
  onCopyInviteCode: () => void;
}) {
  return (
    <div className="mt-2 flex items-center gap-2">
      <Badge variant="outline" className="font-mono text-xs">
        {inviteCode}
      </Badge>
      <Button
        variant="ghost"
        size="icon"
        className="size-6"
        onClick={onCopyInviteCode}
        aria-label="Copy invite code"
      >
        <Copy className="size-3" />
      </Button>
      <span className="text-muted-foreground text-xs">Invite Code</span>
    </div>
  );
}

function CampaignStats({
  campaign,
  lastPlayedLabel,
}: {
  campaign: Campaign;
  lastPlayedLabel: string | null;
}) {
  const stats = [
    { value: campaign.sessions?.length ?? 0, label: 'sessions' },
    { value: campaign.npcs?.length ?? 0, label: 'NPCs' },
    { value: campaign.locations?.length ?? 0, label: 'locations' },
    { value: campaign.quests?.length ?? 0, label: 'quests' },
    { value: campaign.players?.length ?? 0, label: 'players' },
  ];

  return (
    <div className="text-muted-foreground flex flex-wrap items-center gap-x-2 gap-y-1 pl-1 text-xs">
      {stats.map((stat, i) => (
        <span key={stat.label} className="inline-flex items-center gap-1">
          {i > 0 && <span className="text-muted-foreground/50 mr-1">·</span>}
          <span className="text-foreground font-medium">{stat.value}</span>{' '}
          {stat.label}
        </span>
      ))}
      {lastPlayedLabel && (
        <span className="inline-flex items-center gap-1">
          <span className="text-muted-foreground/50 mr-1">·</span>
          Last session: {lastPlayedLabel}
        </span>
      )}
    </div>
  );
}

// --- Main component ---

interface CampaignHeaderProps {
  campaign: Campaign;
  saving: boolean;
  hasChanges: boolean;
  saveStatus: SaveStatus;
  onBack: () => void;
  onNameChange: (value: string) => void;
  onNameBlur: () => void;
  onCopyInviteCode: () => void;
  onSave: () => void;
  onPhaseChange?: (phase: CampaignPhase) => void;
  onBeastFeastToggle?: (enabled: boolean) => void;
  onCalendarToggle?: (enabled: boolean) => void;
  onShopToggle?: (enabled: boolean) => void;
}

export function CampaignHeader({
  campaign,
  saving,
  hasChanges,
  saveStatus,
  onBack,
  onNameChange,
  onNameBlur,
  onCopyInviteCode,
  onSave,
  onPhaseChange,
  onBeastFeastToggle,
  onCalendarToggle,
  onShopToggle,
}: CampaignHeaderProps) {
  const [now] = useState(() => Date.now());

  const lastPlayedLabel = (() => {
    const sessions = campaign.sessions ?? [];
    const timestamps = sessions
      .map(s => s.date)
      .filter((d): d is string => Boolean(d))
      .map(d => new Date(d).getTime())
      .filter(t => !Number.isNaN(t));

    if (timestamps.length === 0) return null;

    const diffDays = Math.floor(
      (now - Math.max(...timestamps)) / (1000 * 60 * 60 * 24)
    );

    return computeRelativeTimeLabel(diffDays);
  })();

  const currentPhase = campaign.phase ?? 'act-1';

  return (
    <div className="from-card via-card to-muted/30 relative mb-6 overflow-hidden rounded-2xl border bg-gradient-to-br p-5 shadow-sm">
      {/* Subtle decorative background */}
      <div className="pointer-events-none absolute top-0 right-0 size-32 opacity-[0.04]">
        <Swords className="size-full" />
      </div>

      <div className="relative flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex-1">
          <Button
            variant="ghost"
            size="sm"
            className="text-muted-foreground hover:text-foreground mb-2 -ml-3"
            onClick={onBack}
          >
            <ArrowLeft className="mr-2 size-4" />
            Back to Campaigns
          </Button>
          <div className="flex flex-wrap items-center gap-3 pl-1">
            <Input
              value={campaign.name}
              onChange={e => onNameChange(e.target.value)}
              onBlur={onNameBlur}
              aria-label="Campaign name"
              className="focus-visible:border-input focus-visible:bg-background h-auto w-auto max-w-md min-w-0 border-transparent bg-transparent p-0 text-2xl font-bold focus-visible:px-2"
            />
            {/* Save status indicator */}
            <SaveStatusIndicator saveStatus={saveStatus} />
            {/* Campaign phase indicator */}
            <Select
              value={currentPhase}
              onValueChange={v => onPhaseChange?.(v as CampaignPhase)}
            >
              <SelectTrigger
                className={`h-7 w-auto gap-1 rounded-full border px-2.5 text-xs font-medium ${PHASE_CONFIG[currentPhase].color}`}
                aria-label="Campaign phase"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(PHASE_CONFIG).map(([value, { label }]) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {/* Screen reader announcement for save status */}
            <span className="sr-only" aria-live="polite" role="status">
              {SAVE_STATUS_TOOLTIP[saveStatus]}
            </span>
          </div>
          <div className="mt-2">
            <CampaignStats
              campaign={campaign}
              lastPlayedLabel={lastPlayedLabel}
            />
          </div>
          {campaign.inviteCode && (
            <InviteCodeSection
              inviteCode={campaign.inviteCode}
              onCopyInviteCode={onCopyInviteCode}
            />
          )}
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-1.5">
          <CampaignSettingsPopover
            campaign={campaign}
            onBeastFeastToggle={onBeastFeastToggle}
            onCalendarToggle={onCalendarToggle}
            onShopToggle={onShopToggle}
          />
          <KeyboardShortcutsPopover />
          <ExportDropdown campaign={campaign} />
          <SaveButton saving={saving} hasChanges={hasChanges} onSave={onSave} />
        </div>
      </div>
    </div>
  );
}
