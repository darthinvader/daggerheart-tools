import type { loadCommunities } from '@/lib/data/reference-loaders';

export type Community = Awaited<ReturnType<typeof loadCommunities>>[number];

export function getCommunitySearchText(community: Community): string {
  return [
    community.name,
    community.description,
    community.commonTraits.join(' '),
    community.feature.name,
    community.feature.description,
  ]
    .join(' ')
    .toLowerCase();
}

export function getCommunityCopyText(community: Community): string {
  const lines: string[] = [];
  lines.push(community.name);
  lines.push('');
  lines.push(community.description);
  if (community.commonTraits.length > 0) {
    lines.push('');
    lines.push(`Common Traits: ${community.commonTraits.join(', ')}`);
  }
  lines.push('');
  lines.push(`Community Feature: ${community.feature.name}`);
  lines.push(community.feature.description);
  return lines.join('\n');
}
