import type { BattleState } from '@/lib/schemas/battle';

export interface ChecklistItem {
  id: string;
  text: string;
  checked: boolean;
}

export interface GMToolsPanelProps {
  campaignId: string;
  battles: BattleState[];
  playerNames?: string[];
  onAddNPC: (
    name: string,
    extra?: { personality?: string; motivation?: string }
  ) => void | Promise<void>;
  onAddLocation: (name: string) => void | Promise<void>;
  onAddQuest: (title: string) => void | Promise<void>;
  checklistItems: ChecklistItem[];
  onChecklistChange: (items: ChecklistItem[]) => void;
  onDeleteBattle: (battleId: string) => void | Promise<void>;
  /** Full-width workspace layout (standalone /gm/table-tools) */
  variant?: 'embedded' | 'workspace';
  /** Section-grid layout (standalone table tools only). */
  layoutMode?: 'masonry' | 'section-grid';
}

export type RandomResultType =
  | 'npc'
  | 'location'
  | 'quest'
  | 'questHook'
  | 'trait'
  | 'complication'
  | 'encounter'
  | 'loot'
  | 'weather'
  | 'motivation'
  | 'rumor'
  | 'setting'
  | 'trap'
  | 'tavern';

export interface RandomResult {
  value: string;
  type: RandomResultType;
}

export interface CountdownClock {
  id: string;
  label: string;
  segments: number;
  filled: number;
}
