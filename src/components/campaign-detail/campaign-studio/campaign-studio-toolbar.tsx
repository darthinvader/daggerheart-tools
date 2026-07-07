import {
  ArrowLeft,
  ChevronRight,
  Cloud,
  CloudOff,
  Copy,
  Download,
  FileJson,
  FileText,
  Keyboard,
  Library,
  Link2,
  Loader2,
  Maximize2,
  Minimize2,
  MoreHorizontal,
  Save,
  Users,
} from 'lucide-react';

import { CampaignPhasePicker } from '@/components/campaign-detail/campaign-studio/campaign-phase-picker';
import { CampaignStatusPicker } from '@/components/campaign-detail/campaign-studio/campaign-status-picker';
import { getCampaignEntityCounts } from '@/components/campaign-detail/campaign-utils';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { SmartTooltip } from '@/components/ui/smart-tooltip';
import { Switch } from '@/components/ui/switch';
import {
  exportCampaignAsJson,
  exportCampaignAsMarkdown,
} from '@/features/campaigns/campaign-export';
import {
  CAMPAIGN_STUDIO_GROUP_LABELS,
  getCampaignStudioSection,
} from '@/lib/campaign-studio/sections';
import type { Campaign } from '@/lib/schemas/campaign';
import { cn } from '@/lib/utils';
import { getInitials } from '@/lib/utils/string';
import type { TabValue } from '@/routes/gm/campaigns/-campaign-detail/tab-config';

type SaveStatus = 'saved' | 'unsaved' | 'saving';

const AVATAR_COLORS = [
  'bg-blue-500/15 text-blue-600 dark:text-blue-400',
  'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400',
  'bg-violet-500/15 text-violet-600 dark:text-violet-400',
  'bg-rose-500/15 text-rose-600 dark:text-rose-400',
  'bg-amber-500/15 text-amber-600 dark:text-amber-400',
];

function SaveIndicator({ status }: { status: SaveStatus }) {
  if (status === 'saving') {
    return (
      <SmartTooltip content="Saving…">
        <span className="text-muted-foreground inline-flex size-8 items-center justify-center">
          <Loader2 className="size-3.5 animate-spin" />
        </span>
      </SmartTooltip>
    );
  }
  if (status === 'unsaved') {
    return (
      <SmartTooltip content="Unsaved changes">
        <span className="inline-flex size-8 items-center justify-center text-amber-600 dark:text-amber-400">
          <CloudOff className="size-3.5" />
        </span>
      </SmartTooltip>
    );
  }
  return (
    <SmartTooltip content="All changes saved">
      <span className="inline-flex size-8 items-center justify-center text-green-600 dark:text-green-400">
        <Cloud className="size-3.5" />
      </span>
    </SmartTooltip>
  );
}

function CampaignMenuContent({
  campaign,
  onBeastFeastToggle,
  onCalendarToggle,
  onShopToggle,
  onCopyInviteCode,
  onCopyInviteLink,
}: {
  campaign: Campaign;
  onBeastFeastToggle?: (enabled: boolean) => void;
  onCalendarToggle?: (enabled: boolean) => void;
  onShopToggle?: (enabled: boolean) => void;
  onCopyInviteCode: () => void;
  onCopyInviteLink?: () => void;
}) {
  return (
    <DropdownMenuContent align="end" className="w-64">
      <DropdownMenuLabel>Campaign modules</DropdownMenuLabel>
      <div className="space-y-2 px-2 py-1.5">
        <div className="flex items-center justify-between gap-3">
          <Label htmlFor="toolbar-beast-feast" className="text-xs font-normal">
            Beast Feast
          </Label>
          <Switch
            id="toolbar-beast-feast"
            checked={campaign.beastFeastEnabled ?? false}
            onCheckedChange={v => onBeastFeastToggle?.(v)}
          />
        </div>
        <div className="flex items-center justify-between gap-3">
          <Label htmlFor="toolbar-calendar" className="text-xs font-normal">
            Calendar
          </Label>
          <Switch
            id="toolbar-calendar"
            checked={campaign.calendarEnabled ?? false}
            onCheckedChange={v => onCalendarToggle?.(v)}
          />
        </div>
        <div className="flex items-center justify-between gap-3">
          <Label htmlFor="toolbar-shop" className="text-xs font-normal">
            Shop
          </Label>
          <Switch
            id="toolbar-shop"
            checked={campaign.shopEnabled ?? false}
            onCheckedChange={v => onShopToggle?.(v)}
          />
        </div>
      </div>
      {campaign.inviteCode ? (
        <>
          <DropdownMenuSeparator />
          <DropdownMenuLabel>Share with players</DropdownMenuLabel>
          <DropdownMenuItem onClick={onCopyInviteCode}>
            <Copy className="mr-2 size-4" />
            Copy invite code
            <span className="text-muted-foreground ml-auto font-mono text-[10px]">
              {campaign.inviteCode}
            </span>
          </DropdownMenuItem>
          {onCopyInviteLink ? (
            <DropdownMenuItem onClick={onCopyInviteLink}>
              <Link2 className="mr-2 size-4" />
              Copy invite link
            </DropdownMenuItem>
          ) : null}
        </>
      ) : null}
      <DropdownMenuSeparator />
      <DropdownMenuLabel className="text-muted-foreground font-normal">
        Shortcut
      </DropdownMenuLabel>
      <DropdownMenuItem disabled className="text-xs">
        <Keyboard className="mr-2 size-4" />
        Save
        <kbd className="bg-muted ml-auto rounded border px-1.5 py-0.5 font-mono text-[10px]">
          Ctrl+S
        </kbd>
      </DropdownMenuItem>
    </DropdownMenuContent>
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
  onCopyInviteLink,
  onSave,
  onPhaseChange,
  onStatusChange,
  onBeastFeastToggle,
  onCalendarToggle,
  onShopToggle,
  focusMode = false,
  onFocusModeChange,
  onOpenImport,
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
  onCopyInviteLink?: () => void;
  onSave: () => void;
  onPhaseChange?: (phase: Campaign['phase']) => void;
  onStatusChange?: (status: Campaign['status']) => void;
  onBeastFeastToggle?: (enabled: boolean) => void;
  onCalendarToggle?: (enabled: boolean) => void;
  onShopToggle?: (enabled: boolean) => void;
  focusMode?: boolean;
  onFocusModeChange?: (focus: boolean) => void;
  onOpenImport?: () => void;
}) {
  const section = getCampaignStudioSection(activeTab);
  const counts = getCampaignEntityCounts(campaign);
  const colorIndex = campaign.name.charCodeAt(0) % AVATAR_COLORS.length;
  const phase = campaign.phase ?? 'act-1';

  return (
    <header className="border-border/60 bg-muted/20 shrink-0 border-b">
      <div className="flex min-h-12 items-center gap-2 px-3 py-2 lg:px-6">
        <Button
          variant="ghost"
          size="icon"
          className="size-8 shrink-0"
          onClick={onBack}
          aria-label="Back to campaigns"
        >
          <ArrowLeft className="size-4" />
        </Button>

        <Separator orientation="vertical" className="hidden h-6 sm:block" />

        <div
          className={cn(
            'hidden size-8 shrink-0 items-center justify-center rounded-lg text-xs font-bold sm:flex',
            AVATAR_COLORS[colorIndex]
          )}
          aria-hidden
        >
          {getInitials(campaign.name)}
        </div>

        <div className="min-w-0 flex-1">
          <Input
            value={campaign.name}
            onChange={e => onNameChange(e.target.value)}
            onBlur={onNameBlur}
            aria-label="Campaign name"
            className="focus-visible:border-input focus-visible:bg-background h-8 w-full max-w-lg border-transparent bg-transparent px-1 text-sm font-semibold focus-visible:px-2 lg:text-base"
          />
        </div>

        <div className="hidden shrink-0 items-center gap-1.5 md:flex">
          {onStatusChange ? (
            <CampaignStatusPicker
              status={campaign.status}
              onStatusChange={onStatusChange}
            />
          ) : null}
          {onPhaseChange ? (
            <CampaignPhasePicker phase={phase} onPhaseChange={onPhaseChange} />
          ) : null}
        </div>

        <div className="flex shrink-0 items-center gap-0.5">
          {onFocusModeChange ? (
            <SmartTooltip
              content={
                focusMode
                  ? 'Exit focus mode'
                  : 'Focus mode — hide navigation and toolbar'
              }
            >
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="hidden size-8 lg:inline-flex"
                onClick={() => onFocusModeChange(!focusMode)}
                aria-label={focusMode ? 'Exit focus mode' : 'Enter focus mode'}
              >
                {focusMode ? (
                  <Minimize2 className="size-4" />
                ) : (
                  <Maximize2 className="size-4" />
                )}
              </Button>
            </SmartTooltip>
          ) : null}

          <SaveIndicator status={saveStatus} />

          {campaign.inviteCode && onCopyInviteLink ? (
            <SmartTooltip content="Copy player invite link">
              <Button
                variant="ghost"
                size="icon"
                className="hidden size-8 sm:inline-flex"
                onClick={onCopyInviteLink}
                aria-label="Copy invite link"
              >
                <Users className="size-4" />
              </Button>
            </SmartTooltip>
          ) : null}

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="size-8"
                aria-label="Campaign menu"
              >
                <MoreHorizontal className="size-4" />
              </Button>
            </DropdownMenuTrigger>
            <CampaignMenuContent
              campaign={campaign}
              onBeastFeastToggle={onBeastFeastToggle}
              onCalendarToggle={onCalendarToggle}
              onShopToggle={onShopToggle}
              onCopyInviteCode={onCopyInviteCode}
              onCopyInviteLink={onCopyInviteLink}
            />
          </DropdownMenu>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                className="hidden h-8 sm:flex"
              >
                <Download className="mr-1.5 size-3.5" />
                Export
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => exportCampaignAsJson(campaign)}>
                <FileJson className="mr-2 size-4" />
                Export as JSON
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => exportCampaignAsMarkdown(campaign)}
              >
                <FileText className="mr-2 size-4" />
                Export as Markdown
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {onOpenImport ? (
            <SmartTooltip content="Import frame content or world entities">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="hidden h-8 sm:flex"
                onClick={onOpenImport}
              >
                <Library className="mr-1.5 size-3.5" />
                Import
              </Button>
            </SmartTooltip>
          ) : null}

          <SmartTooltip content="Save campaign (Ctrl+S)">
            <Button
              onClick={onSave}
              disabled={!hasChanges || saving}
              size="sm"
              className="h-8"
            >
              {saving ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : (
                <Save className="size-3.5" />
              )}
              <span className="ml-1.5 hidden sm:inline">
                {saving ? 'Saving…' : 'Save'}
              </span>
              {hasChanges && !saving ? (
                <span className="bg-primary-foreground/30 ml-1 size-1.5 rounded-full" />
              ) : null}
            </Button>
          </SmartTooltip>
        </div>
      </div>

      <div className="text-muted-foreground flex flex-wrap items-center gap-1 border-t px-3 py-1.5 text-[11px] md:hidden lg:px-6">
        {onStatusChange ? (
          <CampaignStatusPicker
            status={campaign.status}
            onStatusChange={onStatusChange}
          />
        ) : null}
        {onPhaseChange ? (
          <CampaignPhasePicker
            phase={phase}
            onPhaseChange={onPhaseChange}
            compact
          />
        ) : null}
      </div>

      {section ? (
        <div className="text-muted-foreground flex flex-wrap items-center gap-1 border-t px-3 py-1.5 text-[11px] lg:px-6">
          <span>Campaigns</span>
          <ChevronRight className="size-3 opacity-50" aria-hidden />
          <span className="text-foreground/80 max-w-[12rem] truncate font-medium">
            {campaign.name}
          </span>
          <ChevronRight className="size-3 opacity-50" aria-hidden />
          <span>{CAMPAIGN_STUDIO_GROUP_LABELS[section.group]}</span>
          <ChevronRight className="size-3 opacity-50" aria-hidden />
          <span className="text-foreground font-medium">{section.label}</span>
          <span className="ml-auto hidden items-center gap-2 tabular-nums sm:inline-flex">
            <span>{counts.sessions} sessions</span>
            <span aria-hidden>·</span>
            <span>{counts.npcs} NPCs</span>
            <span aria-hidden>·</span>
            <span>{counts.players} players</span>
          </span>
        </div>
      ) : null}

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
