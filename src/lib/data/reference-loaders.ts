/** Lazy data loaders for reference routes — keeps route chunks small until navigation. */

export function loadAdversaries() {
  return import('@/lib/data/adversaries').then(m => m.ADVERSARIES);
}

export function loadAncestries() {
  return import('@/lib/data/characters/ancestries').then(m => m.ANCESTRIES);
}

export function loadCommunities() {
  return import('@/lib/data/characters/communities').then(m => m.COMMUNITIES);
}

export function loadClasses() {
  return import('@/lib/data/classes').then(m => m.ALL_CLASSES);
}

export function loadDomainCards() {
  return import('@/lib/data/domains').then(m => m.getAllDomainCards());
}

export function loadEnvironments() {
  return import('@/lib/data/environments').then(m => m.ENVIRONMENTS);
}

export function loadGmMoves() {
  return import('@/lib/data/gm-moves').then(m => m.GM_MOVES);
}

export function loadCampaignFrames() {
  return import('@/lib/data/campaign-frames').then(m =>
    m.CAMPAIGN_FRAME_TEMPLATES.filter(frame => frame.id !== 'blank')
  );
}
