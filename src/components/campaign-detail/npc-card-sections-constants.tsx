/**
 * NPC card sections — shared constants & types.
 *
 * Status / disposition / role option arrays used by the header and the basic
 * info / role sections. Role options carry JSX icons, so this is a `.tsx`.
 */
import { Heart, Swords, User, Zap } from 'lucide-react';
import type { ReactNode } from 'react';

import type {
  CampaignNPC,
  NPCDisposition,
  NPCRole,
} from '@/lib/schemas/campaign';

export interface NPCStatusOption {
  value: CampaignNPC['status'];
  label: string;
  color: string;
}

export interface NPCDispositionOption {
  value: NPCDisposition;
  label: string;
  color: string;
}

export const NPC_DISPOSITION_OPTIONS: NPCDispositionOption[] = [
  {
    value: 'friendly',
    label: 'Friendly',
    color: 'bg-green-500/20 text-green-700 dark:text-green-400',
  },
  {
    value: 'neutral',
    label: 'Neutral',
    color: 'bg-gray-500/20 text-gray-700 dark:text-gray-400',
  },
  {
    value: 'cautious',
    label: 'Cautious',
    color: 'bg-amber-500/20 text-amber-700 dark:text-amber-400',
  },
  {
    value: 'hostile',
    label: 'Hostile',
    color: 'bg-red-500/20 text-red-700 dark:text-red-400',
  },
  {
    value: 'unknown',
    label: 'Unknown',
    color: 'bg-purple-500/20 text-purple-700 dark:text-purple-400',
  },
];

export interface NPCRoleOption {
  value: NPCRole;
  label: string;
  color: string;
  icon: ReactNode;
}

export const NPC_ROLE_OPTIONS: NPCRoleOption[] = [
  {
    value: 'ally',
    label: 'Ally',
    color: 'bg-green-500/20 text-green-700 dark:text-green-400',
    icon: <Heart className="h-3 w-3" />,
  },
  {
    value: 'neutral',
    label: 'Neutral',
    color: 'bg-gray-500/20 text-gray-700 dark:text-gray-400',
    icon: <User className="h-3 w-3" />,
  },
  {
    value: 'rival',
    label: 'Rival',
    color: 'bg-yellow-500/20 text-yellow-700 dark:text-yellow-400',
    icon: <Swords className="h-3 w-3" />,
  },
  {
    value: 'villain',
    label: 'Villain',
    color: 'bg-red-500/20 text-red-700 dark:text-red-400',
    icon: <Zap className="h-3 w-3" />,
  },
];
