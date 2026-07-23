export type GmToolSectionId = 'table' | 'prep' | 'reference' | 'generators';

export type GmToolLayout = 'compact' | 'standard' | 'wide' | 'full';

export type GmToolDefinition = {
  name: string;
  section: GmToolSectionId;
  /** Hidden from grid when shown in the play strip (workspace mode). */
  playStrip?: boolean;
  /** Grid footprint — compact chips vs wide reference panels. */
  layout?: GmToolLayout;
};

export const GM_TOOL_SECTIONS: {
  id: GmToolSectionId | 'all';
  label: string;
}[] = [
  { id: 'all', label: 'All' },
  { id: 'prep', label: 'Prep' },
  { id: 'table', label: 'Play' },
  { id: 'generators', label: 'Improv' },
  { id: 'reference', label: 'Reference' },
];

export const GM_TOOL_SECTION_LABELS: Record<GmToolSectionId, string> = {
  prep: 'Session prep',
  table: 'At the table',
  generators: 'Improv & generators',
  reference: 'Quick reference',
};

export const GM_TOOL_SECTION_ORDER: GmToolSectionId[] = [
  'prep',
  'table',
  'generators',
  'reference',
];

export const GM_TOOL_DEFINITIONS: GmToolDefinition[] = [
  { name: 'GM Principles', section: 'prep', layout: 'wide' },
  {
    name: 'Session Timer',
    section: 'table',
    playStrip: true,
    layout: 'compact',
  },
  { name: 'Dice Roller', section: 'table', playStrip: true, layout: 'compact' },
  { name: 'Battle Tracker', section: 'prep', layout: 'standard' },
  { name: 'Countdown Clocks', section: 'table', layout: 'standard' },
  { name: 'Random Generators', section: 'generators', layout: 'full' },
  { name: 'Improv Helper', section: 'generators', layout: 'compact' },
  { name: 'Player Spotlight', section: 'table', layout: 'standard' },
  { name: 'Action Roll Resolver', section: 'table', layout: 'wide' },
  { name: 'Quick Reference', section: 'reference', layout: 'wide' },
  { name: 'Conditions Reference', section: 'reference', layout: 'wide' },
  { name: 'Scene Type Guidance', section: 'reference', layout: 'standard' },
  { name: 'GM Moves Cheat Sheet', section: 'reference', layout: 'wide' },
  { name: 'Adversary Tiers', section: 'reference', layout: 'standard' },
  { name: 'Session Prep Checklist', section: 'prep', layout: 'standard' },
  { name: 'Quick Notes', section: 'prep', layout: 'standard' },
  { name: 'Loot Generator', section: 'generators', layout: 'compact' },
];

export function groupGmToolsBySection(
  tools: GmToolDefinition[]
): { section: GmToolSectionId; tools: GmToolDefinition[] }[] {
  return GM_TOOL_SECTION_ORDER.map(section => ({
    section,
    tools: tools.filter(t => t.section === section),
  })).filter(group => group.tools.length > 0);
}

export function filterGmTools(
  tools: GmToolDefinition[],
  query: string,
  section: GmToolSectionId | 'all'
): GmToolDefinition[] {
  const filterLower = query.trim().toLowerCase();

  return tools.filter(tool => {
    if (filterLower && !tool.name.toLowerCase().includes(filterLower)) {
      return false;
    }
    if (section !== 'all' && tool.section !== section) return false;
    return true;
  });
}
