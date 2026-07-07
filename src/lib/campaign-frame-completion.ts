import type { Campaign, CampaignFrame } from '@/lib/schemas/campaign';

function hasText(value: string | undefined | null): boolean {
  return Boolean(value?.trim());
}

/** Overview-tab frame fields used for setup progress. */
export function getOverviewFrameCompletion(frame: CampaignFrame) {
  const checks = [
    hasText(frame.pitch),
    (frame.toneAndFeel ?? []).length > 0,
    (frame.themes ?? []).length > 0,
    (frame.touchstones ?? []).length > 0,
    hasText(frame.overview),
  ];
  const filled = checks.filter(Boolean).length;
  return {
    filled,
    total: checks.length,
    percent: Math.round((filled / checks.length) * 100),
  };
}

export type FrameCompletionItem = {
  id: string;
  label: string;
  done: boolean;
  count?: number;
};

/** Full campaign frame readiness across all studio sections. */
export function getCampaignFrameCompletion(
  frame: CampaignFrame,
  campaign?: Campaign
) {
  const guidanceCount =
    frame.communityGuidance.length +
    frame.ancestryGuidance.length +
    frame.classGuidance.length;

  const items: FrameCompletionItem[] = [
    {
      id: 'pitch',
      label: 'Pitch',
      done: hasText(frame.pitch),
    },
    {
      id: 'tone',
      label: 'Tone & themes',
      done:
        frame.toneAndFeel.length > 0 ||
        frame.themes.length > 0 ||
        frame.touchstones.length > 0,
    },
    {
      id: 'overview',
      label: 'Overview',
      done: hasText(frame.overview),
    },
    {
      id: 'guidance',
      label: 'Character guidance',
      done: guidanceCount > 0,
      count: guidanceCount,
    },
    {
      id: 'principles',
      label: 'Principles',
      done: frame.playerPrinciples.length > 0 || frame.gmPrinciples.length > 0,
    },
    {
      id: 'distinctions',
      label: 'Distinctions',
      done: frame.distinctions.length > 0,
      count: frame.distinctions.length,
    },
    {
      id: 'incident',
      label: 'Inciting incident',
      done: hasText(frame.incitingIncident?.description),
    },
    {
      id: 'mechanics',
      label: 'Custom mechanics',
      done: frame.mechanics.length > 0,
      count: frame.mechanics.length,
    },
    {
      id: 'session-zero-questions',
      label: 'Session zero questions',
      done: frame.sessionZeroQuestions.length > 0,
      count: frame.sessionZeroQuestions.length,
    },
    {
      id: 'world-notes',
      label: 'World notes',
      done: hasText(frame.worldNotes),
    },
  ];

  if (campaign) {
    items.push(
      {
        id: 'npcs',
        label: 'NPCs',
        done: (campaign.npcs?.length ?? 0) > 0,
        count: campaign.npcs?.length ?? 0,
      },
      {
        id: 'locations',
        label: 'Locations',
        done: (campaign.locations?.length ?? 0) > 0,
        count: campaign.locations?.length ?? 0,
      },
      {
        id: 'quests',
        label: 'Quests',
        done: (campaign.quests?.length ?? 0) > 0,
        count: campaign.quests?.length ?? 0,
      },
      {
        id: 'session-zero',
        label: 'Session zero workbook',
        done: Boolean(campaign.sessionZero),
      }
    );
  }

  const filled = items.filter(item => item.done).length;
  return {
    items,
    filled,
    total: items.length,
    percent: Math.round((filled / items.length) * 100),
  };
}
