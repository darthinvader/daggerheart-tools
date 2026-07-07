/**
 * Quest card sections — shared constants (type / status / priority options).
 *
 * `.tsx` because status options carry icon component references.
 */
import { CheckCircle2, Circle, X } from 'lucide-react';

import type { CampaignQuest } from '@/lib/schemas/campaign';

export const QUEST_TYPE_OPTIONS: Array<{
  value: CampaignQuest['type'];
  label: string;
  color: string;
}> = [
  {
    value: 'main',
    label: 'Main Quest',
    color:
      'bg-amber-500/20 text-amber-600 dark:text-amber-400 border-amber-500/30',
  },
  {
    value: 'side',
    label: 'Side Quest',
    color: 'bg-blue-500/20 text-blue-600 dark:text-blue-400 border-blue-500/30',
  },
  {
    value: 'personal',
    label: 'Personal Quest',
    color:
      'bg-purple-500/20 text-purple-600 dark:text-purple-400 border-purple-500/30',
  },
  {
    value: 'faction',
    label: 'Faction Quest',
    color:
      'bg-green-500/20 text-green-600 dark:text-green-400 border-green-500/30',
  },
  {
    value: 'rumor',
    label: 'Rumor',
    color:
      'bg-slate-500/20 text-slate-600 dark:text-slate-400 border-slate-500/30',
  },
  {
    value: 'hook',
    label: 'Plot Hook',
    color: 'bg-pink-500/20 text-pink-600 dark:text-pink-400 border-pink-500/30',
  },
];

export const QUEST_STATUS_OPTIONS: Array<{
  value: CampaignQuest['status'];
  label: string;
  color: string;
  icon: typeof Circle;
}> = [
  {
    value: 'available',
    label: 'Available',
    color: 'bg-yellow-500/20 text-yellow-600 dark:text-yellow-400',
    icon: Circle,
  },
  {
    value: 'active',
    label: 'Active',
    color: 'bg-blue-500/20 text-blue-600 dark:text-blue-400',
    icon: Circle,
  },
  {
    value: 'completed',
    label: 'Completed',
    color: 'bg-green-500/20 text-green-600 dark:text-green-400',
    icon: CheckCircle2,
  },
  {
    value: 'failed',
    label: 'Failed',
    color: 'bg-red-500/20 text-red-600 dark:text-red-400',
    icon: X,
  },
  {
    value: 'abandoned',
    label: 'Abandoned',
    color: 'bg-gray-500/20 text-gray-600 dark:text-gray-400',
    icon: X,
  },
];

export const QUEST_PRIORITY_OPTIONS: Array<{
  value: CampaignQuest['priority'];
  label: string;
  color: string;
}> = [
  { value: 'low', label: 'Low', color: 'text-gray-500' },
  { value: 'medium', label: 'Medium', color: 'text-blue-500' },
  { value: 'high', label: 'High', color: 'text-orange-500' },
  { value: 'urgent', label: 'Urgent', color: 'text-red-500' },
];
