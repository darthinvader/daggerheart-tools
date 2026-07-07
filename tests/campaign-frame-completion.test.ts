import { describe, expect, it } from 'vitest';

import { getOverviewFrameCompletion } from '@/lib/campaign-frame-completion';
import type { CampaignFrame } from '@/lib/schemas/campaign';

function emptyFrame(overrides: Partial<CampaignFrame> = {}): CampaignFrame {
  return {
    pitch: '',
    toneAndFeel: [],
    themes: [],
    touchstones: [],
    overview: '',
    complexity: '2',
    name: 'Test',
    distinctions: [],
    principles: [],
    lore: '',
    incitingIncident: { title: '', description: '', hooks: [] },
    characterCreationGuidance: { ancestries: [], communities: [], classes: [] },
    mechanics: [],
    sessionZeroQuestions: [],
    ...overrides,
  } as CampaignFrame;
}

describe('getOverviewFrameCompletion', () => {
  it('returns zero when all overview fields are empty', () => {
    expect(getOverviewFrameCompletion(emptyFrame())).toEqual({
      filled: 0,
      total: 5,
      percent: 0,
    });
  });

  it('counts filled overview fields', () => {
    const result = getOverviewFrameCompletion(
      emptyFrame({
        pitch: 'A hook',
        themes: ['Grief'],
        overview: 'The world is wild.',
      })
    );
    expect(result.filled).toBe(3);
    expect(result.percent).toBe(60);
  });
});
