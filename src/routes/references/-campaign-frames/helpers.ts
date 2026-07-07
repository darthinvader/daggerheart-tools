import { getComplexityInfo } from '@/components/campaign-detail/campaign-utils';
import {
  filterBySearchText,
  matchesFilterSet,
  parseFilterChips,
} from '@/components/references/browser/filter-utils';
import type { loadCampaignFrames } from '@/lib/data/reference-loaders';
import { complexityOrder } from './constants';

export type CampaignFrameTemplate = Awaited<
  ReturnType<typeof loadCampaignFrames>
>[number];

export function getCampaignFrameSearchText(
  frame: CampaignFrameTemplate
): string {
  return [
    frame.name,
    frame.pitch,
    frame.overview,
    ...frame.toneAndFeel,
    ...frame.themes,
    ...frame.touchstones,
    ...frame.distinctions.map(d => `${d.title} ${d.description}`),
    ...frame.mechanics.map(m => `${m.name} ${m.description ?? ''}`),
  ]
    .join(' ')
    .toLowerCase();
}

export function getCampaignFrameCopyText(frame: CampaignFrameTemplate): string {
  const complexity = getComplexityInfo(frame.complexity);
  const lines: string[] = [
    frame.name,
    `Complexity: ${complexity.label}`,
    '',
    frame.pitch,
  ];

  if (frame.toneAndFeel.length > 0) {
    lines.push('', 'Tone & Feel', frame.toneAndFeel.join(', '));
  }
  if (frame.themes.length > 0) {
    lines.push('', 'Themes', frame.themes.join(', '));
  }
  if (frame.touchstones.length > 0) {
    lines.push('', 'Touchstones', frame.touchstones.join(', '));
  }
  if (frame.overview) {
    lines.push('', 'Overview', frame.overview);
  }
  if (frame.distinctions.length > 0) {
    lines.push('', 'Setting Distinctions');
    for (const d of frame.distinctions) {
      lines.push(`- ${d.title}: ${d.description}`);
    }
  }
  if (frame.mechanics.length > 0) {
    lines.push('', 'Custom Mechanics');
    for (const m of frame.mechanics) {
      lines.push(`- ${m.name}${m.description ? `: ${m.description}` : ''}`);
    }
  }

  return lines.join('\n');
}

export function generateCampaignFrameFilterChips(
  frames: CampaignFrameTemplate[],
  activeFilters: Set<string>
) {
  const complexities = new Set(frames.map(f => f.complexity));
  return complexityOrder
    .filter(c => complexities.has(c))
    .map(complexity => {
      const info = getComplexityInfo(complexity);
      return {
        id: `complexity:${complexity}`,
        label: `${info.label} complexity`,
        active: activeFilters.has(`complexity:${complexity}`),
      };
    });
}

export function filterCampaignFrames(
  frames: CampaignFrameTemplate[],
  searchQuery: string,
  activeFilters: Set<string>
): CampaignFrameTemplate[] {
  const { complexity: complexityFilters } = parseFilterChips(activeFilters, [
    'complexity',
  ]);

  return filterBySearchText(
    frames,
    searchQuery,
    getCampaignFrameSearchText
  ).filter(frame => matchesFilterSet(complexityFilters, frame.complexity));
}

export function groupCampaignFrames(
  frames: CampaignFrameTemplate[]
): { label: string; items: CampaignFrameTemplate[] }[] {
  const byComplexity = new Map<string, CampaignFrameTemplate[]>();
  for (const frame of frames) {
    const bucket = byComplexity.get(frame.complexity) ?? [];
    bucket.push(frame);
    byComplexity.set(frame.complexity, bucket);
  }

  return complexityOrder
    .filter(c => byComplexity.has(c))
    .map(complexity => ({
      label: `${getComplexityInfo(complexity).label} complexity`,
      items: [...(byComplexity.get(complexity) ?? [])].sort((a, b) =>
        a.name.localeCompare(b.name)
      ),
    }));
}
