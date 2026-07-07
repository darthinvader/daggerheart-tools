export type GmToolSectionId = 'table' | 'prep' | 'reference' | 'generators';

export type GmToolDefinition = {
  name: string;
  section: GmToolSectionId;
};

export const GM_TOOL_SECTIONS: {
  id: GmToolSectionId | 'all';
  label: string;
}[] = [
  { id: 'all', label: 'All' },
  { id: 'table', label: 'At the table' },
  { id: 'prep', label: 'Session prep' },
  { id: 'reference', label: 'Quick reference' },
  { id: 'generators', label: 'Generators' },
];

export const GM_TOOL_DEFINITIONS: GmToolDefinition[] = [
  { name: 'GM Principles', section: 'prep' },
  { name: 'Session Timer', section: 'table' },
  { name: 'Dice Roller', section: 'table' },
  { name: 'Battle Tracker', section: 'prep' },
  { name: 'Countdown Clocks', section: 'table' },
  { name: 'Random Generators', section: 'generators' },
  { name: 'Improv Helper', section: 'generators' },
  { name: 'Player Spotlight', section: 'table' },
  { name: 'Action Roll Resolver', section: 'table' },
  { name: 'Quick Reference', section: 'reference' },
  { name: 'Conditions Reference', section: 'reference' },
  { name: 'Scene Type Guidance', section: 'reference' },
  { name: 'GM Moves Cheat Sheet', section: 'reference' },
  { name: 'Adversary Tiers', section: 'reference' },
  { name: 'Session Prep Checklist', section: 'prep' },
  { name: 'Quick Notes', section: 'prep' },
  { name: 'Loot Generator', section: 'generators' },
];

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
