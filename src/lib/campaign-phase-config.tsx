/**
 * Shared campaign phase configuration — labels, colors, narrative guidance.
 */
import type { LucideIcon } from 'lucide-react';
import { BookOpen, Flag, Flame, Sparkles, Sunrise, Swords } from 'lucide-react';

import type { CampaignPhase } from '@/lib/schemas/campaign';

export interface CampaignPhaseDef {
  label: string;
  shortLabel: string;
  color: string;
  dotColor: string;
  description: string;
  gmTip: string;
  icon: LucideIcon;
}

export const CAMPAIGN_PHASE_ORDER: CampaignPhase[] = [
  'prologue',
  'act-1',
  'act-2',
  'act-3',
  'climax',
  'epilogue',
];

export const CAMPAIGN_PHASE_CONFIG: Record<CampaignPhase, CampaignPhaseDef> = {
  prologue: {
    label: 'Prologue',
    shortLabel: 'Prologue',
    color: 'bg-zinc-500/10 text-zinc-700 border-zinc-500/30 dark:text-zinc-300',
    dotColor: 'bg-zinc-400',
    description: 'Before the adventure begins — hooks, tone, and table safety.',
    gmTip: 'Focus on session zero, character ties, and the first spark.',
    icon: Sunrise,
  },
  'act-1': {
    label: 'Act 1',
    shortLabel: 'Act I',
    color: 'bg-blue-500/10 text-blue-700 border-blue-500/30 dark:text-blue-300',
    dotColor: 'bg-blue-500',
    description: 'Introduction — the party learns the world and first stakes.',
    gmTip:
      'Reveal the frame, establish threats, and land the inciting incident.',
    icon: BookOpen,
  },
  'act-2': {
    label: 'Act 2',
    shortLabel: 'Act II',
    color:
      'bg-amber-500/10 text-amber-700 border-amber-500/30 dark:text-amber-300',
    dotColor: 'bg-amber-500',
    description: 'Rising action — complications, alliances, and hard choices.',
    gmTip: 'Pressure quests, deepen NPC motives, and widen the world.',
    icon: Swords,
  },
  'act-3': {
    label: 'Act 3',
    shortLabel: 'Act III',
    color:
      'bg-orange-500/10 text-orange-700 border-orange-500/30 dark:text-orange-300',
    dotColor: 'bg-orange-500',
    description: 'Escalation — secrets break, factions move, stakes sharpen.',
    gmTip: 'Pay off foreshadowing and force the party toward the climax.',
    icon: Flame,
  },
  climax: {
    label: 'Climax',
    shortLabel: 'Climax',
    color: 'bg-red-500/10 text-red-700 border-red-500/30 dark:text-red-300',
    dotColor: 'bg-red-500',
    description: 'The decisive confrontation — everything converges here.',
    gmTip: 'Run set-piece scenes with clear win/loss conditions.',
    icon: Sparkles,
  },
  epilogue: {
    label: 'Epilogue',
    shortLabel: 'Epilogue',
    color:
      'bg-green-500/10 text-green-700 border-green-500/30 dark:text-green-300',
    dotColor: 'bg-green-500',
    description: 'Aftermath — consequences, loose threads, and future hooks.',
    gmTip: 'Celebrate wins, show fallout, and plant seeds for what’s next.',
    icon: Flag,
  },
};

export function getPhaseIndex(phase: CampaignPhase): number {
  return CAMPAIGN_PHASE_ORDER.indexOf(phase);
}
