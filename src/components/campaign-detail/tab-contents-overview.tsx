/**
 * Campaign detail — Overview tab (pitch, tone, themes, touchstones, setting).
 */
import {
  FileText,
  Globe,
  MessageSquare,
  Music,
  Palette,
  Target,
} from 'lucide-react';

import { CampaignFrameReadiness } from '@/components/campaign-detail/campaign-studio/campaign-frame-readiness';
import { TagInput } from '@/components/campaign-detail/tag-input';
import { Textarea } from '@/components/ui/textarea';
import { getOverviewFrameCompletion } from '@/lib/campaign-frame-completion';
import {
  CAMPAIGN_THEME_OPTIONS,
  CAMPAIGN_TONE_OPTIONS,
} from '@/lib/data/campaign-frames';

import {
  CampaignFrameEditBody,
  CampaignFrameEditRow,
  CampaignFrameEditSection,
} from './campaign-studio/campaign-frame-edit-section';
import { CampaignOverviewHero } from './campaign-studio/campaign-overview-hero';
import {
  CampaignFrameSetupProgress,
  CampaignOverviewQuickStats,
} from './campaign-studio/campaign-overview-quick-stats';
import { CampaignPhaseTimeline } from './campaign-studio/campaign-phase-timeline';
import { CampaignStudioSection } from './campaign-studio/campaign-studio-section';
import type { FrameTabProps } from './tab-contents-shared';

function FieldHint({ count, max }: { count: number; max?: number }) {
  if (max) {
    return (
      <p className="text-muted-foreground mt-1.5 text-[11px] tabular-nums">
        {count} / {max} characters
      </p>
    );
  }
  return (
    <p className="text-muted-foreground mt-1.5 text-[11px] tabular-nums">
      {count} characters
    </p>
  );
}

export function OverviewTabContent({
  frame,
  updateFrame,
  onBlur,
  campaign,
  onNavigateTab,
  meta,
}: FrameTabProps) {
  const completion = getOverviewFrameCompletion(frame);

  return (
    <CampaignStudioSection className="space-y-5">
      {campaign ? (
        <CampaignOverviewHero campaign={campaign} frame={frame} />
      ) : null}

      {meta ? (
        <CampaignPhaseTimeline
          phase={meta.phase}
          onPhaseChange={meta.onPhaseChange}
        />
      ) : null}

      {campaign && onNavigateTab ? (
        <CampaignOverviewQuickStats
          campaign={campaign}
          onNavigateTab={onNavigateTab}
        />
      ) : null}

      <CampaignFrameSetupProgress {...completion} />

      {campaign ? (
        <CampaignFrameReadiness frame={frame} campaign={campaign} />
      ) : null}

      <CampaignFrameEditBody>
        <CampaignFrameEditSection
          title="Campaign pitch"
          hint="A compelling 2–3 sentence hook to present to players — your movie-trailer moment."
          icon={MessageSquare}
          iconClassName="text-blue-500"
          storageKey={campaign ? `${campaign.id}:frame:pitch` : undefined}
        >
          <Textarea
            value={frame.pitch}
            onChange={e => updateFrame({ pitch: e.target.value })}
            onBlur={onBlur}
            rows={4}
            placeholder="Describe your campaign in a few sentences..."
            className="bg-background/80 min-h-[7rem] w-full resize-y leading-relaxed"
          />
          <FieldHint count={frame.pitch.length} max={500} />
        </CampaignFrameEditSection>

        <CampaignFrameEditRow columns={3}>
          <CampaignFrameEditSection
            title="Tone & feel"
            hint='Keywords like "gritty", "heroic", or "whimsical".'
            icon={Palette}
            iconClassName="text-purple-500"
            storageKey={campaign ? `${campaign.id}:frame:tone` : undefined}
          >
            <TagInput
              tags={frame.toneAndFeel}
              onChange={tags => updateFrame({ toneAndFeel: tags })}
              onBlur={onBlur}
              suggestions={CAMPAIGN_TONE_OPTIONS}
              placeholder="Add tone words..."
              variant="violet"
            />
          </CampaignFrameEditSection>

          <CampaignFrameEditSection
            title="Themes"
            hint="Core ideas: redemption, sacrifice, found family…"
            icon={Target}
            iconClassName="text-rose-500"
            storageKey={campaign ? `${campaign.id}:frame:themes` : undefined}
          >
            <TagInput
              tags={frame.themes}
              onChange={tags => updateFrame({ themes: tags })}
              onBlur={onBlur}
              suggestions={CAMPAIGN_THEME_OPTIONS}
              placeholder="Add themes..."
              variant="rose"
            />
          </CampaignFrameEditSection>

          <CampaignFrameEditSection
            title="Touchstones"
            hint="Movies, books, games that inspired this campaign."
            icon={Music}
            iconClassName="text-amber-500"
            storageKey={
              campaign ? `${campaign.id}:frame:touchstones` : undefined
            }
          >
            <TagInput
              tags={frame.touchstones}
              onChange={tags => updateFrame({ touchstones: tags })}
              onBlur={onBlur}
              placeholder="Add movies, books, games..."
              variant="amber"
            />
          </CampaignFrameEditSection>
        </CampaignFrameEditRow>

        <CampaignFrameEditSection
          title="Setting snapshot"
          hint="World state, recent history, and current events players should know."
          icon={Globe}
          iconClassName="text-emerald-500"
          storageKey={campaign ? `${campaign.id}:frame:overview` : undefined}
        >
          <Textarea
            value={frame.overview}
            onChange={e => updateFrame({ overview: e.target.value })}
            onBlur={onBlur}
            rows={8}
            placeholder="Describe the setting, history, and current situation..."
            className="bg-background/80 min-h-[12rem] w-full resize-y leading-relaxed"
          />
          <FieldHint count={frame.overview.length} />
        </CampaignFrameEditSection>

        {meta ? (
          <CampaignFrameEditSection
            title="GM private notes"
            hint="Only for you — prep reminders, secrets, and table plans. Not shown to players."
            icon={FileText}
            iconClassName="text-slate-500"
            storageKey={campaign ? `${campaign.id}:frame:gm-notes` : undefined}
          >
            <Textarea
              value={meta.notes}
              onChange={e => meta.onNotesChange(e.target.value)}
              onBlur={onBlur}
              rows={5}
              placeholder="Session prep, secret plans, player-specific notes…"
              className="bg-background/80 min-h-[8rem] w-full resize-y leading-relaxed"
            />
          </CampaignFrameEditSection>
        ) : null}
      </CampaignFrameEditBody>
    </CampaignStudioSection>
  );
}
