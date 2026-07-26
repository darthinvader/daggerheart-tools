import {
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
import { Label } from '@/components/ui/label';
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

export type SaveStatus = 'saved' | 'unsaved' | 'saving';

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

export type ToolbarActionsProps = {
  campaign: Campaign;
  saving: boolean;
  hasChanges: boolean;
  saveStatus: SaveStatus;
  onCopyInviteCode: () => void;
  onCopyInviteLink?: () => void;
  onSave: () => void;
  onBeastFeastToggle?: (enabled: boolean) => void;
  onCalendarToggle?: (enabled: boolean) => void;
  onShopToggle?: (enabled: boolean) => void;
  focusMode: boolean;
  onFocusModeChange?: (focus: boolean) => void;
  onOpenImport?: () => void;
};

export function ToolbarActions({
  campaign,
  saving,
  hasChanges,
  saveStatus,
  onCopyInviteCode,
  onCopyInviteLink,
  onSave,
  onBeastFeastToggle,
  onCalendarToggle,
  onShopToggle,
  focusMode,
  onFocusModeChange,
  onOpenImport,
}: ToolbarActionsProps) {
  return (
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
          <Button variant="outline" size="sm" className="hidden h-8 sm:flex">
            <Download className="mr-1.5 size-3.5" />
            Export
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={() => exportCampaignAsJson(campaign)}>
            <FileJson className="mr-2 size-4" />
            Export as JSON
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => exportCampaignAsMarkdown(campaign)}>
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
  );
}

export function SectionBreadcrumb({
  section,
  campaignName,
  counts,
}: {
  section: NonNullable<ReturnType<typeof getCampaignStudioSection>>;
  campaignName: string;
  counts: ReturnType<typeof getCampaignEntityCounts>;
}) {
  return (
    <div className="text-muted-foreground flex flex-wrap items-center gap-1 border-t px-3 py-1.5 text-[11px] lg:px-6">
      <span>Campaigns</span>
      <ChevronRight className="size-3 opacity-50" aria-hidden />
      <span className="text-foreground/80 max-w-[12rem] truncate font-medium">
        {campaignName}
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
  );
}
