import { ArrowLeft } from 'lucide-react';

import { CampaignPhasePicker } from '@/components/campaign-detail/campaign-studio/campaign-phase-picker';
import { CampaignStatusPicker } from '@/components/campaign-detail/campaign-studio/campaign-status-picker';
import { getCampaignEntityCounts } from '@/components/campaign-detail/campaign-utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { getCampaignStudioSection } from '@/lib/campaign-studio/sections';
import type { Campaign } from '@/lib/schemas/campaign';
import { cn } from '@/lib/utils';
import { getInitials } from '@/lib/utils/string';
import type { TabValue } from '@/routes/gm/campaigns/-campaign-detail/tab-config';

import {
  type SaveStatus,
  SectionBreadcrumb,
  ToolbarActions,
} from './campaign-studio-toolbar-parts';

const AVATAR_COLORS = [
  'bg-blue-500/15 text-blue-600 dark:text-blue-400',
  'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400',
  'bg-violet-500/15 text-violet-600 dark:text-violet-400',
  'bg-rose-500/15 text-rose-600 dark:text-rose-400',
  'bg-amber-500/15 text-amber-600 dark:text-amber-400',
];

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

        <ToolbarActions
          campaign={campaign}
          saving={saving}
          hasChanges={hasChanges}
          saveStatus={saveStatus}
          onCopyInviteCode={onCopyInviteCode}
          onCopyInviteLink={onCopyInviteLink}
          onSave={onSave}
          onBeastFeastToggle={onBeastFeastToggle}
          onCalendarToggle={onCalendarToggle}
          onShopToggle={onShopToggle}
          focusMode={focusMode}
          onFocusModeChange={onFocusModeChange}
          onOpenImport={onOpenImport}
        />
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
        <SectionBreadcrumb
          section={section}
          campaignName={campaign.name}
          counts={counts}
        />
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
