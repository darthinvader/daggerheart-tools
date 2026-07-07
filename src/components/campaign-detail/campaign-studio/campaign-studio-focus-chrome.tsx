import { Loader2, Minimize2, Save } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { SmartTooltip } from '@/components/ui/smart-tooltip';
import {
  CAMPAIGN_STUDIO_GROUP_LABELS,
  getCampaignStudioSection,
} from '@/lib/campaign-studio/sections';
import { cn } from '@/lib/utils';
import type { TabValue } from '@/routes/gm/campaigns/-campaign-detail/tab-config';

type SaveStatus = 'saved' | 'unsaved' | 'saving';

export function CampaignStudioFocusChrome({
  campaignName,
  activeTab,
  saveStatus,
  hasChanges,
  saving,
  onExitFocus,
  onSave,
}: {
  campaignName: string;
  activeTab: TabValue;
  saveStatus: SaveStatus;
  hasChanges: boolean;
  saving: boolean;
  onExitFocus: () => void;
  onSave: () => void;
}) {
  const section = getCampaignStudioSection(activeTab);
  const SectionIcon = section?.icon;

  return (
    <header className="campaign-studio-focus-chrome border-border/60 bg-background/90 supports-backdrop-filter:bg-background/75 sticky top-0 z-20 flex h-11 shrink-0 items-center gap-2 border-b px-3 backdrop-blur-sm sm:px-5 lg:px-6">
      <SmartTooltip content="Exit focus mode (Esc)">
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="h-8 shrink-0 gap-1.5"
          onClick={onExitFocus}
        >
          <Minimize2 className="size-3.5" aria-hidden />
          <span className="hidden sm:inline">Exit focus</span>
        </Button>
      </SmartTooltip>

      <div className="min-w-0 flex-1 text-center sm:text-left">
        <p className="truncate text-sm font-semibold">
          {section?.label ?? 'Campaign'}
        </p>
        <p className="text-muted-foreground hidden truncate text-[11px] sm:block">
          {campaignName}
          {section ? (
            <> · {CAMPAIGN_STUDIO_GROUP_LABELS[section.group]}</>
          ) : null}
        </p>
      </div>

      {SectionIcon && section ? (
        <div className="bg-background ring-border/60 hidden size-8 shrink-0 items-center justify-center rounded-lg ring-1 ring-inset sm:flex">
          <SectionIcon className={cn('size-4', section.iconTone)} aria-hidden />
        </div>
      ) : null}

      <div className="flex shrink-0 items-center gap-1">
        {saveStatus === 'saving' ? (
          <span className="text-muted-foreground inline-flex size-8 items-center justify-center">
            <Loader2 className="size-3.5 animate-spin" aria-label="Saving" />
          </span>
        ) : saveStatus === 'unsaved' ? (
          <span
            className="inline-flex size-2 rounded-full bg-amber-500"
            title="Unsaved changes"
            aria-label="Unsaved changes"
          />
        ) : null}

        <SmartTooltip content="Save (Ctrl+S)">
          <Button
            type="button"
            size="sm"
            className="h-8"
            onClick={onSave}
            disabled={!hasChanges || saving}
          >
            {saving ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <Save className="size-3.5" />
            )}
            <span className="ml-1.5 hidden md:inline">Save</span>
          </Button>
        </SmartTooltip>
      </div>
    </header>
  );
}
