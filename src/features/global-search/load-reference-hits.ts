import type { GameClass } from '@/lib/data/classes';
import {
  loadAdversaries,
  loadAncestries,
  loadClasses,
  loadCommunities,
  loadDomainCards,
  loadEnvironments,
  loadGmMoves,
} from '@/lib/data/reference-loaders';
import type { GlobalSearchHit } from '@/lib/global-search/types';
import { equipmentTypeLabels } from '@/routes/references/-equipment/constants';

let cachedHits: GlobalSearchHit[] | null = null;
let loadPromise: Promise<GlobalSearchHit[]> | null = null;

function classSearchText(gameClass: GameClass): string {
  return [
    gameClass.name,
    gameClass.description,
    ...gameClass.domains,
    ...gameClass.subclasses.map(subclass => subclass.name),
  ]
    .join(' ')
    .toLowerCase();
}

function referenceItemHit(input: {
  id: string;
  route: string;
  title: string;
  subtitle?: string;
  searchText: string;
  itemId: string;
  queryHint?: string;
}): GlobalSearchHit {
  return {
    id: input.id,
    category: 'reference-item',
    title: input.title,
    subtitle: input.subtitle,
    searchText: input.searchText,
    to: input.route,
    search: { q: input.queryHint ?? input.title, id: input.itemId },
  };
}

export async function loadReferenceSearchHits(): Promise<GlobalSearchHit[]> {
  if (cachedHits) return cachedHits;
  if (loadPromise) return loadPromise;

  loadPromise = (async () => {
    const [
      adversaries,
      ancestries,
      communities,
      classes,
      domainCards,
      environments,
      gmMoves,
      adversaryHelpers,
      ancestryHelpers,
      communityHelpers,
      domainHelpers,
      environmentHelpers,
      gmMoveHelpers,
      equipmentHelpers,
      inventoryHelpers,
      equipmentItems,
      inventoryItems,
    ] = await Promise.all([
      loadAdversaries(),
      loadAncestries(),
      loadCommunities(),
      loadClasses(),
      loadDomainCards(),
      loadEnvironments(),
      loadGmMoves(),
      import('@/routes/references/-adversaries/helpers'),
      import('@/routes/references/-ancestries/helpers'),
      import('@/routes/references/-communities/helpers'),
      import('@/routes/references/-domain-cards/helpers'),
      import('@/routes/references/-environments/helpers'),
      import('@/routes/references/-gm-moves/helpers'),
      import('@/routes/references/-equipment/helpers'),
      import('@/routes/references/-inventory/helpers'),
      import('@/routes/references/-equipment/helpers').then(m =>
        m.loadEquipmentItems()
      ),
      import('@/routes/references/-inventory/helpers').then(m =>
        m.loadInventoryItems()
      ),
    ]);

    const hits: GlobalSearchHit[] = [];

    for (const adversary of adversaries) {
      hits.push(
        referenceItemHit({
          id: `ref-adv:${adversaryHelpers.getAdversaryId(adversary)}`,
          route: '/references/adversaries',
          title: adversary.name,
          subtitle: `Tier ${adversary.tier} ${adversary.role}`,
          searchText: adversaryHelpers.getAdversarySearchText(adversary),
          itemId: adversaryHelpers.getAdversaryId(adversary),
        })
      );
    }

    for (const ancestry of ancestries) {
      hits.push(
        referenceItemHit({
          id: `ref-anc:${ancestryHelpers.getAncestryId(ancestry)}`,
          route: '/references/ancestries',
          title: ancestry.name,
          subtitle: ancestry.primaryFeature.name,
          searchText: ancestryHelpers.getAncestrySearchText(ancestry),
          itemId: ancestryHelpers.getAncestryId(ancestry),
        })
      );
    }

    for (const community of communities) {
      hits.push(
        referenceItemHit({
          id: `ref-com:${community.name}`,
          route: '/references/communities',
          title: community.name,
          subtitle: community.feature.name,
          searchText: communityHelpers.getCommunitySearchText(community),
          itemId: community.name,
        })
      );
    }

    for (const gameClass of classes) {
      hits.push(
        referenceItemHit({
          id: `ref-class:${gameClass.name}`,
          route: '/references/classes',
          title: gameClass.name,
          subtitle: gameClass.domains.join(', '),
          searchText: classSearchText(gameClass),
          itemId: gameClass.name,
        })
      );
    }

    for (const card of domainCards) {
      hits.push(
        referenceItemHit({
          id: `ref-card:${domainHelpers.getCardId(card)}`,
          route: '/references/domain-cards',
          title: card.name,
          subtitle: `${card.domain} · level ${card.level}`,
          searchText: domainHelpers.getDomainCardSearchText(card),
          itemId: domainHelpers.getCardId(card),
        })
      );
    }

    for (const environment of environments) {
      hits.push(
        referenceItemHit({
          id: `ref-env:${environmentHelpers.getEnvironmentId(environment)}`,
          route: '/references/environments',
          title: environment.name,
          subtitle: environment.type,
          searchText: environmentHelpers.getEnvironmentSearchText(environment),
          itemId: environmentHelpers.getEnvironmentId(environment),
        })
      );
    }

    for (const move of gmMoves) {
      hits.push(
        referenceItemHit({
          id: `ref-gm:${gmMoveHelpers.getMoveId(move)}`,
          route: '/references/gm-moves',
          title: move.name,
          subtitle: move.category,
          searchText: gmMoveHelpers.getGMMoveSearchText(move),
          itemId: gmMoveHelpers.getMoveId(move),
        })
      );
    }

    for (const item of equipmentItems) {
      hits.push(
        referenceItemHit({
          id: `ref-eq:${equipmentHelpers.getEquipmentId(item)}`,
          route: '/references/equipment',
          title: item.data.name,
          subtitle: equipmentTypeLabels[item.type],
          searchText: equipmentHelpers.getEquipmentSearchText(item),
          itemId: equipmentHelpers.getEquipmentId(item),
        })
      );
    }

    for (const item of inventoryItems) {
      hits.push(
        referenceItemHit({
          id: `ref-inv:${inventoryHelpers.getInventoryId(item)}`,
          route: '/references/inventory',
          title: item.data.name,
          subtitle: item.data.rarity,
          searchText: inventoryHelpers.getInventorySearchText(item),
          itemId: inventoryHelpers.getInventoryId(item),
        })
      );
    }

    cachedHits = hits;
    return hits;
  })();

  return loadPromise;
}
