import {
  RULES_PAGE_META,
  type RulesAudience,
} from '@/lib/data/rules/rules-meta';

import type { RulesProgressTrack } from './types';

export function getTracksForPage(pageId: string): RulesProgressTrack[] {
  const audience: RulesAudience = RULES_PAGE_META[pageId]?.audience ?? 'both';
  if (audience === 'player') return ['player'];
  if (audience === 'gm') return ['gm'];
  return ['player', 'gm'];
}

export function pageAppliesToTrack(
  pageId: string,
  track: RulesProgressTrack
): boolean {
  return getTracksForPage(pageId).includes(track);
}

/** Primary track used for per-page progress UI. */
export function primaryProgressTrack(pageId: string): RulesProgressTrack {
  const audience: RulesAudience = RULES_PAGE_META[pageId]?.audience ?? 'both';
  return audience === 'gm' ? 'gm' : 'player';
}

export function progressTrackForCardAudience(
  audience: RulesAudience | undefined
): RulesProgressTrack {
  if (audience === 'gm') return 'gm';
  return 'player';
}
