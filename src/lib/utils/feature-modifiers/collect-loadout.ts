/**
 * Feature modifiers — loadout (domain card) source collector.
 *
 * Filters activated domain cards by armor requirements and per-domain
 * minimum-card-count requirements, then merges canonical card metadata
 * with the loadout override before resolving modifiers.
 */
import { getCardByName } from '@/lib/data/domains/lookup';
import type { LoadoutSelection } from '@/lib/schemas/loadout';

import { resolveModifiers } from './modifier-ops';
import { type ModifierContext, type PushSource } from './types';

type DomainRequirement = {
  domain?: string;
  minCards?: number;
};

function resolveDomainRequirement(
  metadata?: Record<string, unknown>
): DomainRequirement | null {
  if (!metadata) return null;
  const rawRequirement = metadata.domainRequirement;
  if (!rawRequirement || typeof rawRequirement !== 'object') return null;
  const requirement = rawRequirement as {
    domain?: unknown;
    minCards?: unknown;
  };
  const domain =
    typeof requirement.domain === 'string' ? requirement.domain : undefined;
  const minCards =
    typeof requirement.minCards === 'number' ? requirement.minCards : undefined;
  if (!domain && typeof minCards !== 'number') return null;
  return { domain, minCards };
}

function requiresArmor(metadata?: Record<string, unknown>) {
  return metadata?.requiresArmor === true;
}

function countDomainCards(cards: Array<{ domain?: string }>) {
  const counts: Record<string, number> = {};
  for (const card of cards) {
    if (!card.domain) continue;
    counts[card.domain] = (counts[card.domain] ?? 0) + 1;
  }
  return counts;
}

function meetsDomainRequirement(
  card: { domain?: string; metadata?: Record<string, unknown> },
  domainCounts: Record<string, number>,
  isWearingArmor?: boolean
) {
  if (requiresArmor(card.metadata) && !isWearingArmor) return false;
  const requirement = resolveDomainRequirement(card.metadata);
  if (!requirement) return true;
  const domain = requirement.domain ?? card.domain;
  if (!domain) return false;
  const minCards =
    typeof requirement.minCards === 'number' ? requirement.minCards : 0;
  return (domainCounts[domain] ?? 0) >= minCards;
}

function mergeMetadata(
  base?: Record<string, unknown>,
  override?: Record<string, unknown>
): Record<string, unknown> | undefined {
  if (!base && !override) return undefined;
  const merged = { ...base, ...override };
  return Object.keys(merged).length > 0 ? merged : undefined;
}

function resolveLoadoutCard(card: LoadoutSelection['activeCards'][number]) {
  const canonical = getCardByName(card.name);
  if (!canonical) return card;
  const metadata = mergeMetadata(
    canonical.metadata as Record<string, unknown> | undefined,
    card.metadata
  );
  return {
    ...canonical,
    ...card,
    modifiers: card.modifiers ?? canonical.modifiers,
    metadata,
  };
}

export function collectLoadoutSources(
  loadout: LoadoutSelection | null | undefined,
  isWearingArmor: boolean | undefined,
  context: ModifierContext,
  pushSource: PushSource
) {
  if (!loadout) return;
  const activeCards = loadout.activeCards ?? [];
  const domainCounts = countDomainCards(activeCards);

  for (const card of activeCards) {
    if (card.isActivated === false) continue;
    const resolvedCard = resolveLoadoutCard(card);
    if (!meetsDomainRequirement(resolvedCard, domainCounts, isWearingArmor)) {
      continue;
    }
    pushSource({
      type: 'domain-card',
      sourceName: resolvedCard.name,
      detail: resolvedCard.domain,
      modifiers: resolveModifiers(resolvedCard, context),
    });
  }
}
