import { getCampaignFrameTemplate } from '@/lib/data/campaign-frames';
import type { Campaign, CampaignFrame } from '@/lib/schemas/campaign';
import { generateId } from '@/lib/utils';

export type FrameImportSection =
  | 'pitch'
  | 'tone'
  | 'overview'
  | 'worldNotes'
  | 'guidance'
  | 'principles'
  | 'distinctions'
  | 'incitingIncident'
  | 'mechanics'
  | 'sessionZeroQuestions';

export type EntityImportSection =
  | 'npcs'
  | 'locations'
  | 'quests'
  | 'organizations'
  | 'storyThreads'
  | 'sessionZero'
  | 'sessionPrepChecklist';

export type CampaignImportMode = 'merge' | 'replace';

export const FRAME_IMPORT_SECTION_LABELS: Record<FrameImportSection, string> = {
  pitch: 'Pitch & elevator line',
  tone: 'Tone, themes & touchstones',
  overview: 'Setting overview',
  worldNotes: 'World notes',
  guidance: 'Character creation guidance',
  principles: 'Player & GM principles',
  distinctions: 'Setting distinctions',
  incitingIncident: 'Inciting incident',
  mechanics: 'Custom mechanics',
  sessionZeroQuestions: 'Session zero questions',
};

export const ENTITY_IMPORT_SECTION_LABELS: Record<EntityImportSection, string> =
  {
    npcs: 'NPCs',
    locations: 'Locations',
    quests: 'Quests & hooks',
    organizations: 'Organizations',
    storyThreads: 'Story threads',
    sessionZero: 'Session zero workbook',
    sessionPrepChecklist: 'Session prep checklist',
  };

export const ALL_FRAME_SECTIONS = Object.keys(
  FRAME_IMPORT_SECTION_LABELS
) as FrameImportSection[];

export const ALL_ENTITY_SECTIONS = Object.keys(
  ENTITY_IMPORT_SECTION_LABELS
) as EntityImportSection[];

function remapId<T extends { id: string }>(item: T): T {
  return { ...item, id: generateId() };
}

function remapIds<T extends { id: string }>(items: T[]): T[] {
  return items.map(remapId);
}

/** Regenerate every nested frame id (safe when cloning a template into a live campaign). */
export function regenerateFrameIds(
  frame: CampaignFrame,
  newFrameId: string
): CampaignFrame {
  return {
    ...frame,
    id: newFrameId,
    isTemplate: false,
    communityGuidance: remapIds(frame.communityGuidance),
    ancestryGuidance: remapIds(frame.ancestryGuidance),
    classGuidance: remapIds(frame.classGuidance),
    playerPrinciples: remapIds(frame.playerPrinciples),
    gmPrinciples: remapIds(frame.gmPrinciples),
    distinctions: remapIds(frame.distinctions),
    mechanics: frame.mechanics.map(m => ({
      ...remapId(m),
      rules: [...m.rules],
    })),
    sessionZeroQuestions: remapIds(frame.sessionZeroQuestions),
    incitingIncident: frame.incitingIncident
      ? {
          ...frame.incitingIncident,
          hooks: [...(frame.incitingIncident.hooks ?? [])],
        }
      : undefined,
  };
}

function mergeText(
  target: string,
  source: string,
  mode: CampaignImportMode
): string {
  if (mode === 'replace') return source;
  if (!target.trim()) return source;
  return target;
}

function mergeArray<T>(
  target: T[],
  source: T[],
  mode: CampaignImportMode
): T[] {
  if (mode === 'replace') return [...source];
  return [...target, ...source];
}

const FRAME_SECTION_EXTRACTORS: Record<
  FrameImportSection,
  (frame: CampaignFrame) => Partial<CampaignFrame>
> = {
  pitch: frame => ({ pitch: frame.pitch }),
  tone: frame => ({
    toneAndFeel: [...frame.toneAndFeel],
    themes: [...frame.themes],
    touchstones: [...frame.touchstones],
  }),
  overview: frame => ({ overview: frame.overview }),
  worldNotes: frame => ({ worldNotes: frame.worldNotes }),
  guidance: frame => ({
    communityGuidance: remapIds(frame.communityGuidance),
    ancestryGuidance: remapIds(frame.ancestryGuidance),
    classGuidance: remapIds(frame.classGuidance),
  }),
  principles: frame => ({
    playerPrinciples: remapIds(frame.playerPrinciples),
    gmPrinciples: remapIds(frame.gmPrinciples),
  }),
  distinctions: frame => ({ distinctions: remapIds(frame.distinctions) }),
  incitingIncident: frame => ({
    incitingIncident: frame.incitingIncident
      ? {
          ...frame.incitingIncident,
          hooks: [...(frame.incitingIncident.hooks ?? [])],
        }
      : undefined,
  }),
  mechanics: frame => ({
    mechanics: frame.mechanics.map(m => ({
      ...remapId(m),
      rules: [...m.rules],
    })),
  }),
  sessionZeroQuestions: frame => ({
    sessionZeroQuestions: remapIds(frame.sessionZeroQuestions),
  }),
};

function extractFrameSections(
  frame: CampaignFrame,
  sections: FrameImportSection[]
): Partial<CampaignFrame> {
  const out: Partial<CampaignFrame> = {};
  for (const section of sections) {
    Object.assign(out, FRAME_SECTION_EXTRACTORS[section]?.(frame));
  }
  return out;
}

type FrameMerger = (
  next: CampaignFrame,
  target: CampaignFrame,
  source: Partial<CampaignFrame>,
  mode: CampaignImportMode
) => void;

const FRAME_SECTION_MERGERS: Record<FrameImportSection, FrameMerger> = {
  pitch: (next, target, source, mode) => {
    if (source.pitch !== undefined) {
      next.pitch = mergeText(target.pitch, source.pitch, mode);
    }
  },
  tone: (next, target, source, mode) => {
    if (source.toneAndFeel) {
      next.toneAndFeel = mergeArray(
        target.toneAndFeel,
        source.toneAndFeel,
        mode
      );
    }
    if (source.themes) {
      next.themes = mergeArray(target.themes, source.themes, mode);
    }
    if (source.touchstones) {
      next.touchstones = mergeArray(
        target.touchstones,
        source.touchstones,
        mode
      );
    }
  },
  overview: (next, target, source, mode) => {
    if (source.overview !== undefined) {
      next.overview = mergeText(target.overview, source.overview, mode);
    }
  },
  worldNotes: (next, target, source, mode) => {
    if (source.worldNotes !== undefined) {
      next.worldNotes = mergeText(target.worldNotes, source.worldNotes, mode);
    }
  },
  guidance: (next, target, source, mode) => {
    if (source.communityGuidance) {
      next.communityGuidance = mergeArray(
        target.communityGuidance,
        source.communityGuidance,
        mode
      );
    }
    if (source.ancestryGuidance) {
      next.ancestryGuidance = mergeArray(
        target.ancestryGuidance,
        source.ancestryGuidance,
        mode
      );
    }
    if (source.classGuidance) {
      next.classGuidance = mergeArray(
        target.classGuidance,
        source.classGuidance,
        mode
      );
    }
  },
  principles: (next, target, source, mode) => {
    if (source.playerPrinciples) {
      next.playerPrinciples = mergeArray(
        target.playerPrinciples,
        source.playerPrinciples,
        mode
      );
    }
    if (source.gmPrinciples) {
      next.gmPrinciples = mergeArray(
        target.gmPrinciples,
        source.gmPrinciples,
        mode
      );
    }
  },
  distinctions: (next, target, source, mode) => {
    if (source.distinctions) {
      next.distinctions = mergeArray(
        target.distinctions,
        source.distinctions,
        mode
      );
    }
  },
  incitingIncident: (next, target, source, mode) => {
    if (!source.incitingIncident) return;
    next.incitingIncident =
      mode === 'replace' || !target.incitingIncident
        ? source.incitingIncident
        : {
            title:
              target.incitingIncident.title || source.incitingIncident.title,
            description: mergeText(
              target.incitingIncident.description,
              source.incitingIncident.description,
              'merge'
            ),
            hooks: mergeArray(
              target.incitingIncident.hooks ?? [],
              source.incitingIncident.hooks ?? [],
              'merge'
            ),
          };
  },
  mechanics: (next, target, source, mode) => {
    if (source.mechanics) {
      next.mechanics = mergeArray(target.mechanics, source.mechanics, mode);
    }
  },
  sessionZeroQuestions: (next, target, source, mode) => {
    if (source.sessionZeroQuestions) {
      next.sessionZeroQuestions = mergeArray(
        target.sessionZeroQuestions,
        source.sessionZeroQuestions,
        mode
      );
    }
  },
};

function applyFrameImport(
  target: CampaignFrame,
  source: Partial<CampaignFrame>,
  sections: FrameImportSection[],
  mode: CampaignImportMode
): CampaignFrame {
  const next = { ...target };
  for (const section of sections) {
    FRAME_SECTION_MERGERS[section](next, target, source, mode);
  }
  return next;
}

export function importFrameFromTemplate(
  target: CampaignFrame,
  templateId: string,
  sections: FrameImportSection[],
  mode: CampaignImportMode
): CampaignFrame | null {
  const template = getCampaignFrameTemplate(templateId);
  if (!template || templateId === 'blank' || sections.length === 0) {
    return null;
  }
  const extracted = extractFrameSections(template, sections);
  return applyFrameImport(target, extracted, sections, mode);
}

export function importFrameFromCampaign(
  target: CampaignFrame,
  sourceFrame: CampaignFrame,
  sections: FrameImportSection[],
  mode: CampaignImportMode
): CampaignFrame | null {
  if (sections.length === 0) return null;
  const extracted = extractFrameSections(sourceFrame, sections);
  return applyFrameImport(target, extracted, sections, mode);
}

export function countFrameSectionItems(
  frame: CampaignFrame,
  section: FrameImportSection
): number {
  switch (section) {
    case 'pitch':
      return frame.pitch.trim() ? 1 : 0;
    case 'tone':
      return (
        frame.toneAndFeel.length +
        frame.themes.length +
        frame.touchstones.length
      );
    case 'overview':
      return frame.overview.trim() ? 1 : 0;
    case 'worldNotes':
      return frame.worldNotes.trim() ? 1 : 0;
    case 'guidance':
      return (
        frame.communityGuidance.length +
        frame.ancestryGuidance.length +
        frame.classGuidance.length
      );
    case 'principles':
      return frame.playerPrinciples.length + frame.gmPrinciples.length;
    case 'distinctions':
      return frame.distinctions.length;
    case 'incitingIncident':
      return frame.incitingIncident?.description.trim() ? 1 : 0;
    case 'mechanics':
      return frame.mechanics.length;
    case 'sessionZeroQuestions':
      return frame.sessionZeroQuestions.length;
    default:
      return 0;
  }
}

export function countEntitySectionItems(
  campaign: Campaign,
  section: EntityImportSection
): number {
  switch (section) {
    case 'npcs':
      return campaign.npcs?.length ?? 0;
    case 'locations':
      return campaign.locations?.length ?? 0;
    case 'quests':
      return campaign.quests?.length ?? 0;
    case 'organizations':
      return campaign.organizations?.length ?? 0;
    case 'storyThreads':
      return campaign.storyThreads?.length ?? 0;
    case 'sessionZero':
      return campaign.sessionZero ? 1 : 0;
    case 'sessionPrepChecklist':
      return campaign.sessionPrepChecklist?.length ?? 0;
    default:
      return 0;
  }
}

function remapIdList(ids: string[], idMap: Map<string, string>): string[] {
  return ids.map(id => idMap.get(id)).filter((id): id is string => Boolean(id));
}

function stripSessionLinks<T extends { sessionAppearances?: unknown[] }>(
  entity: T
): T {
  return { ...entity, sessionAppearances: [] };
}

type IdMap = Map<string, string>;

function cloneNpcs(source: Campaign, idMap: IdMap, now: string) {
  return (source.npcs ?? []).map(npc => ({
    ...stripSessionLinks(npc),
    id: idMap.get(npc.id)!,
    locationIds: remapIdList(npc.locationIds ?? [], idMap),
    organizationIds: remapIdList(npc.organizationIds ?? [], idMap),
    allyNpcIds: remapIdList(npc.allyNpcIds ?? [], idMap),
    enemyNpcIds: remapIdList(npc.enemyNpcIds ?? [], idMap),
    allyOrganizationIds: remapIdList(npc.allyOrganizationIds ?? [], idMap),
    enemyOrganizationIds: remapIdList(npc.enemyOrganizationIds ?? [], idMap),
    questAppearances: [],
    connections: (npc.connections ?? []).map(c => ({
      ...c,
      npcId: c.npcId ? idMap.get(c.npcId) : undefined,
    })),
    createdAt: now,
    updatedAt: now,
  }));
}

function cloneLocations(source: Campaign, idMap: IdMap, now: string) {
  return (source.locations ?? []).map(loc => ({
    ...stripSessionLinks(loc),
    id: idMap.get(loc.id)!,
    connectedLocations: remapIdList(loc.connectedLocations ?? [], idMap),
    npcIds: remapIdList(loc.npcIds ?? [], idMap),
    organizationIds: remapIdList(loc.organizationIds ?? [], idMap),
    questIds: remapIdList(loc.questIds ?? [], idMap),
    pointsOfInterest: (loc.pointsOfInterest ?? []).map(poi => remapId(poi)),
    createdAt: now,
    updatedAt: now,
  }));
}

function cloneQuests(source: Campaign, idMap: IdMap, now: string) {
  return (source.quests ?? []).map(quest => ({
    ...quest,
    id: idMap.get(quest.id)!,
    locationIds: remapIdList(quest.locationIds ?? [], idMap),
    organizationIds: remapIdList(quest.organizationIds ?? [], idMap),
    npcsInvolved: (quest.npcsInvolved ?? []).map(inv => ({
      ...remapId(inv),
      npcId: idMap.get(inv.npcId) ?? inv.npcId,
      locationIds: remapIdList(inv.locationIds ?? [], idMap),
      sessionIds: [],
    })),
    sessionAppearances: [],
    createdAt: now,
    updatedAt: now,
  }));
}

function cloneOrganizations(source: Campaign, idMap: IdMap, now: string) {
  return (source.organizations ?? []).map(org => ({
    ...org,
    id: idMap.get(org.id)!,
    keyMemberIds: remapIdList(org.keyMemberIds ?? [], idMap),
    allyNpcIds: remapIdList(org.allyNpcIds ?? [], idMap),
    enemyNpcIds: remapIdList(org.enemyNpcIds ?? [], idMap),
    allyOrganizationIds: remapIdList(org.allyOrganizationIds ?? [], idMap),
    enemyOrganizationIds: remapIdList(org.enemyOrganizationIds ?? [], idMap),
    headquartersId: org.headquartersId
      ? idMap.get(org.headquartersId)
      : undefined,
    questIds: remapIdList(org.questIds ?? [], idMap),
    locationIds: remapIdList(org.locationIds ?? [], idMap),
    sessionIds: [],
    createdAt: now,
    updatedAt: now,
  }));
}

function cloneStoryThreads(source: Campaign, idMap: IdMap, now: string) {
  return (source.storyThreads ?? []).map(thread => ({
    ...thread,
    id: idMap.get(thread.id)!,
    relatedNpcs: remapIdList(thread.relatedNpcs ?? [], idMap),
    relatedQuests: remapIdList(thread.relatedQuests ?? [], idMap),
    createdAt: now,
    updatedAt: now,
  }));
}

export function cloneEntitiesForImport(
  source: Campaign,
  sections: EntityImportSection[]
): Partial<Campaign> {
  const idMap: IdMap = new Map<string, string>();
  const now = new Date().toISOString();
  const out: Partial<Campaign> = {};

  const registerIds = (items: { id: string }[], prefix: string) => {
    for (const item of items) {
      idMap.set(item.id, `${prefix}-${generateId()}`);
    }
  };

  if (sections.includes('npcs')) registerIds(source.npcs ?? [], 'npc');
  if (sections.includes('locations'))
    registerIds(source.locations ?? [], 'loc');
  if (sections.includes('quests')) registerIds(source.quests ?? [], 'quest');
  if (sections.includes('organizations')) {
    registerIds(source.organizations ?? [], 'org');
  }
  if (sections.includes('storyThreads')) {
    registerIds(source.storyThreads ?? [], 'thread');
  }

  if (sections.includes('npcs')) out.npcs = cloneNpcs(source, idMap, now);
  if (sections.includes('locations')) {
    out.locations = cloneLocations(source, idMap, now);
  }
  if (sections.includes('quests')) out.quests = cloneQuests(source, idMap, now);
  if (sections.includes('organizations')) {
    out.organizations = cloneOrganizations(source, idMap, now);
  }
  if (sections.includes('storyThreads')) {
    out.storyThreads = cloneStoryThreads(source, idMap, now);
  }
  if (sections.includes('sessionZero') && source.sessionZero) {
    out.sessionZero = structuredClone(source.sessionZero);
  }
  if (
    sections.includes('sessionPrepChecklist') &&
    source.sessionPrepChecklist
  ) {
    out.sessionPrepChecklist = source.sessionPrepChecklist.map(item => ({
      ...item,
      id: generateId(),
    }));
  }

  return out;
}

const LIST_IMPORT_SECTIONS = [
  'npcs',
  'locations',
  'quests',
  'organizations',
  'storyThreads',
  'sessionPrepChecklist',
] as const;

export function mergeImportedEntities(
  target: Campaign,
  imported: Partial<Campaign>,
  sections: EntityImportSection[],
  mode: CampaignImportMode
): Partial<Campaign> {
  const mergeList = <T>(current: T[], incoming: T[] | undefined): T[] => {
    if (!incoming?.length) return current;
    return mode === 'replace' ? incoming : [...current, ...incoming];
  };

  const updates: Partial<Campaign> = {};
  const updateMap = updates as Record<string, unknown>;

  for (const key of LIST_IMPORT_SECTIONS) {
    if (sections.includes(key) && imported[key]) {
      updateMap[key] = mergeList(
        (target[key] ?? []) as unknown[],
        imported[key] as unknown[]
      );
    }
  }

  if (sections.includes('sessionZero') && imported.sessionZero) {
    updates.sessionZero =
      mode === 'replace' || !target.sessionZero
        ? imported.sessionZero
        : target.sessionZero;
  }

  return updates;
}
