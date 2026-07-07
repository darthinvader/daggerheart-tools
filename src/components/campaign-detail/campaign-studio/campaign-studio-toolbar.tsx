import {
  ArrowLeft,
  Check,
  Copy,
  Download,
  Keyboard,
  Loader2,
  Save,
  Settings,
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
import { SmartTooltip } from '@/components/ui/smart-tooltip';
import { Switch } from '@/components/ui/switch';
import {
  exportCampaignAsJson,
  exportCampaignAsMarkdown,
} from '@/features/campaigns/campaign-export';
import { getCampaignStudioSection } from '@/lib/campaign-studio/sections';
import type { Campaign, CampaignPhase } from '@/lib/schemas/campaign';
import { cn } from '@/lib/utils';
import type { TabValue } from '@/routes/gm/campaigns/-campaign-detail/tab-config';

type SaveStatus = 'saved' | 'unsaved' | 'saving';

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

function SaveStatusBadge({ status }: { status: SaveStatus }) {
  if (status === 'saving') {
    return (
      <Badge variant="outline" className="gap-1 text-[10px]">
        <Loader2 className="size-3 animate-spin" />
        Saving
      </Badge>
    );
  }
  if (status === 'unsaved') {
    return (
      <Badge
        variant="outline"
        className="border-amber-300 text-[10px] text-amber-600"
      >
        Unsaved
      </Badge>
    );
  }
  return (
    <Badge
      variant="outline"
      className="gap-1 border-green-300 text-[10px] text-green-600"
    >
      <Check className="size-3" />
      Saved
    </Badge>
  );
}

export function CampaignStudioToolbar({
  campaign,
  activeTab,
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
}: {
  campaign: Campaign;
  activeTab: TabValue;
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
}) {
  const [now] = useState(() => Date.now());
  const section = getCampaignStudioSection(activeTab);
  const currentPhase = campaign.phase ?? 'act-1';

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
    if (diffDays === 0) return 'today';
    if (diffDays === 1) return 'yesterday';
    if (diffDays < 7) return `${diffDays}d ago`;
    return null;
  })();

  return (
    <header className="border-border/60 bg-background/95 supports-backdrop-filter:bg-background/80 shrink-0 border-b backdrop-blur">
      <div className="flex flex-wrap items-center gap-2 px-3 py-2.5 lg:px-5">
        <Button
          variant="ghost"
          size="icon"
          className="size-8 shrink-0"
          onClick={onBack}
          aria-label="Back to campaigns"
        >
          <ArrowLeft className="size-4" />
        </Button>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <Input
              value={campaign.name}
              onChange={e => onNameChange(e.target.value)}
              onBlur={onNameBlur}
              aria-label="Campaign name"
              className="focus-visible:border-input focus-visible:bg-background h-auto max-w-md min-w-[10rem] border-transparent bg-transparent p-0 text-base font-semibold focus-visible:px-2 lg:text-lg"
            />
            <SaveStatusBadge status={saveStatus} />
            <Select
              value={currentPhase}
              onValueChange={v => onPhaseChange?.(v as CampaignPhase)}
            >
              <SelectTrigger
                className={cn(
                  'h-7 w-auto gap-1 rounded-full border px-2.5 text-[11px] font-medium',
                  PHASE_CONFIG[currentPhase].color
                )}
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
          </div>
          <div className="text-muted-foreground mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 pl-0.5 text-[11px]">
            {section ? (
              <span className="text-foreground/90 font-medium">
                {section.label}
              </span>
            ) : null}
            {section ? <span aria-hidden>·</span> : null}
            <span>
              {(campaign.sessions ?? []).length} sessions
              {(campaign.npcs ?? []).length > 0
                ? ` · ${(campaign.npcs ?? []).length} NPCs`
                : ''}
              {(campaign.players ?? []).length > 0
                ? ` · ${(campaign.players ?? []).length} players`
                : ''}
            </span>
            {lastPlayedLabel ? (
              <span>· last played {lastPlayedLabel}</span>
            ) : null}
            {campaign.inviteCode ? (
              <>
                <span aria-hidden>·</span>
                <button
                  type="button"
                  onClick={onCopyInviteCode}
                  className="hover:text-foreground inline-flex items-center gap-1"
                >
                  <span className="font-mono">{campaign.inviteCode}</span>
                  <Copy className="size-3" />
                </button>
              </>
            ) : null}
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-1">
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="size-8"
                aria-label="Campaign settings"
              >
                <Settings className="size-4" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-56 text-sm" align="end">
              <p className="mb-3 font-semibold">Campaign modules</p>
              <div className="flex items-center justify-between">
                <Label htmlFor="beast-feast-toggle" className="text-xs">
                  Beast Feast
                </Label>
                <Switch
                  id="beast-feast-toggle"
                  checked={campaign.beastFeastEnabled ?? false}
                  onCheckedChange={v => onBeastFeastToggle?.(v)}
                />
              </div>
              <div className="mt-2 flex items-center justify-between">
                <Label htmlFor="calendar-toggle" className="text-xs">
                  Calendar
                </Label>
                <Switch
                  id="calendar-toggle"
                  checked={campaign.calendarEnabled ?? false}
                  onCheckedChange={v => onCalendarToggle?.(v)}
                />
              </div>
              <div className="mt-2 flex items-center justify-between">
                <Label htmlFor="shop-toggle" className="text-xs">
                  Shop
                </Label>
                <Switch
                  id="shop-toggle"
                  checked={campaign.shopEnabled ?? false}
                  onCheckedChange={v => onShopToggle?.(v)}
                />
              </div>
            </PopoverContent>
          </Popover>

          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="size-8"
                aria-label="Keyboard shortcuts"
              >
                <Keyboard className="size-4" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-56 text-sm" align="end">
              <p className="mb-2 font-semibold">Shortcuts</p>
              <ul className="space-y-1 text-xs">
                <li className="flex justify-between">
                  <span>Save campaign</span>
                  <kbd className="bg-muted rounded border px-1.5 py-0.5 font-mono text-[10px]">
                    Ctrl+S
                  </kbd>
                </li>
              </ul>
            </PopoverContent>
          </Popover>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="h-8">
                <Download className="mr-1.5 size-3.5" />
                Export
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => exportCampaignAsJson(campaign)}>
                Export as JSON
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => exportCampaignAsMarkdown(campaign)}
              >
                Export as Markdown
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <SmartTooltip content="Save campaign (Ctrl+S)">
            <Button
              onClick={onSave}
              disabled={!hasChanges || saving}
              size="sm"
              className="h-8"
            >
              <Save className="mr-1.5 size-3.5" />
              {saving ? 'Saving…' : 'Save'}
            </Button>
          </SmartTooltip>
        </div>
      </div>
      <span className="sr-only" aria-live="polite" role="status">
        {saveStatus === 'saving'
          ? 'Saving campaign'
          : saveStatus === 'unsaved'
            ? 'Unsaved changes'
            : 'All changes saved'}
      </span>
    </header>
  );
}
