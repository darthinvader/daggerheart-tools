/**
 * Campaign detail — Overview tab (pitch, tone, themes, touchstones, overview).
 */
import { Globe, MessageSquare, Music, Palette, Target } from 'lucide-react';

import { TagInput } from '@/components/campaign-detail/tag-input';
import { Textarea } from '@/components/ui/textarea';
import {
  CAMPAIGN_THEME_OPTIONS,
  CAMPAIGN_TONE_OPTIONS,
} from '@/lib/data/campaign-frames';

import {
  CampaignFrameEditBody,
  CampaignFrameEditSection,
} from './campaign-studio/campaign-frame-edit-section';
import { CampaignStudioSection } from './campaign-studio/campaign-studio-section';
import type { FrameTabProps } from './tab-contents-shared';

export function OverviewTabContent({
  frame,
  updateFrame,
  onBlur,
}: FrameTabProps) {
  return (
    <CampaignStudioSection>
      <CampaignFrameEditBody>
        <CampaignFrameEditSection
          title="Campaign pitch"
          hint="A compelling 2–3 sentence hook to present to players. Think movie trailer pitch!"
          icon={MessageSquare}
          iconClassName="text-blue-500"
        >
          <Textarea
            value={frame.pitch}
            onChange={e => updateFrame({ pitch: e.target.value })}
            onBlur={onBlur}
            rows={4}
            placeholder="Describe your campaign in a few sentences..."
            className="bg-background"
          />
        </CampaignFrameEditSection>

        <CampaignFrameEditSection
          title="Tone & feel"
          hint='Keywords like "gritty", "heroic", "mysterious", or "whimsical" that set the mood.'
          icon={Palette}
          iconClassName="text-purple-500"
        >
          <TagInput
            tags={frame.toneAndFeel}
            onChange={tags => updateFrame({ toneAndFeel: tags })}
            onBlur={onBlur}
            suggestions={CAMPAIGN_TONE_OPTIONS}
            placeholder="Add tone words..."
          />
        </CampaignFrameEditSection>

        <CampaignFrameEditSection
          title="Themes"
          hint="Core ideas explored: redemption, sacrifice, found family, corruption, etc."
          icon={Target}
          iconClassName="text-red-500"
        >
          <TagInput
            tags={frame.themes}
            onChange={tags => updateFrame({ themes: tags })}
            onBlur={onBlur}
            suggestions={CAMPAIGN_THEME_OPTIONS}
            placeholder="Add themes..."
          />
        </CampaignFrameEditSection>

        <CampaignFrameEditSection
          title="Touchstones"
          hint="Movies, books, games, or shows that inspired this campaign. Helps players understand the vibe!"
          icon={Music}
          iconClassName="text-amber-500"
        >
          <TagInput
            tags={frame.touchstones}
            onChange={tags => updateFrame({ touchstones: tags })}
            onBlur={onBlur}
            placeholder="Add movies, books, games..."
          />
        </CampaignFrameEditSection>

        <CampaignFrameEditSection
          title="Overview"
          hint="The world state, recent history, and current events that players should know."
          icon={Globe}
          iconClassName="text-emerald-500"
        >
          <Textarea
            value={frame.overview}
            onChange={e => updateFrame({ overview: e.target.value })}
            onBlur={onBlur}
            rows={6}
            placeholder="Describe the setting, history, and current situation..."
            className="bg-background"
          />
        </CampaignFrameEditSection>
      </CampaignFrameEditBody>
    </CampaignStudioSection>
  );
}
