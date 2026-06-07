/** Lazy-loaded item counts for the references index — avoids eager full-dataset imports. */
export async function loadReferenceCounts(): Promise<Record<string, number>> {
  const [
    adversaries,
    ancestries,
    communities,
    classes,
    domainCards,
    environments,
    gmMoves,
    equipment,
    inventory,
  ] = await Promise.all([
    import('@/lib/data/adversaries').then(m => m.ADVERSARIES.length),
    import('@/lib/data/characters/ancestries').then(m => m.ANCESTRIES.length),
    import('@/lib/data/characters/communities').then(m => m.COMMUNITIES.length),
    import('@/lib/data/classes').then(m => m.ALL_CLASSES.length),
    import('@/lib/data/domains').then(m => m.getAllDomainCards().length),
    import('@/lib/data/environments').then(m => m.ENVIRONMENTS.length),
    import('@/lib/data/gm-moves').then(m => m.GM_MOVES.length),
    Promise.all([
      import('@/lib/data/equipment/primary-weapons'),
      import('@/lib/data/equipment/secondary-weapons'),
      import('@/lib/data/equipment/armor'),
      import('@/lib/data/equipment/combat-wheelchairs'),
    ]).then(
      ([primary, secondary, armor, wheelchairs]) =>
        primary.ALL_PRIMARY_WEAPONS.length +
        secondary.ALL_SECONDARY_WEAPONS.length +
        armor.ALL_ARMOR.length +
        wheelchairs.ALL_COMBAT_WHEELCHAIRS.length
    ),
    import('@/lib/data/equipment/items').then(
      m =>
        m.ALL_UTILITY_ITEMS.length +
        m.ALL_CONSUMABLES.length +
        m.ALL_POTIONS.length +
        m.ALL_RELICS.length +
        m.ALL_WEAPON_MODIFICATIONS.length +
        m.ALL_ARMOR_MODIFICATIONS.length +
        m.ALL_RECIPES.length
    ),
  ]);

  return {
    adversaries,
    ancestries,
    communities,
    classes,
    'domain-cards': domainCards,
    environments,
    'gm-moves': gmMoves,
    equipment,
    inventory,
  };
}
