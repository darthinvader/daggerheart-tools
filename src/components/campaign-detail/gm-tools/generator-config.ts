import {
  AlertTriangle,
  Cloud,
  Eye,
  Gem,
  Heart,
  HelpCircle,
  MapPin,
  MessageCircle,
  Scroll,
  Swords,
  Target,
  User,
  UtensilsCrossed,
  Zap,
} from 'lucide-react';

import {
  RANDOM_COMPLICATIONS,
  RANDOM_ENCOUNTERS,
  RANDOM_HOOKS,
  RANDOM_LOCATIONS,
  RANDOM_LOOT,
  RANDOM_MOTIVATIONS,
  RANDOM_NPC_NAMES,
  RANDOM_NPC_TRAITS,
  RANDOM_QUEST_HOOKS,
  RANDOM_RUMORS,
  RANDOM_SETTINGS,
  RANDOM_TAVERN,
  RANDOM_TRAPS,
  RANDOM_WEATHER,
} from './constants';
import type { RandomResultType } from './types';

export const GENERATOR_BUTTONS: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  list: string[];
  type: RandomResultType;
  tooltip: string;
}[] = [
  {
    icon: User,
    label: 'NPC Name',
    list: RANDOM_NPC_NAMES,
    type: 'npc',
    tooltip: 'Generate a random NPC name',
  },
  {
    icon: MapPin,
    label: 'Location',
    list: RANDOM_LOCATIONS,
    type: 'location',
    tooltip: 'Generate a random location name',
  },
  {
    icon: Target,
    label: 'Plot Hook',
    list: RANDOM_HOOKS,
    type: 'quest',
    tooltip: 'Generate a random plot hook',
  },
  {
    icon: Scroll,
    label: 'Quest Hook',
    list: RANDOM_QUEST_HOOKS,
    type: 'questHook',
    tooltip: 'Generate a random quest hook',
  },
  {
    icon: HelpCircle,
    label: 'NPC Trait',
    list: RANDOM_NPC_TRAITS,
    type: 'trait',
    tooltip: 'Generate a random NPC personality trait',
  },
  {
    icon: Zap,
    label: 'Complication',
    list: RANDOM_COMPLICATIONS,
    type: 'complication',
    tooltip: 'Roll a mid-session complication',
  },
  {
    icon: Swords,
    label: 'Encounter',
    list: RANDOM_ENCOUNTERS,
    type: 'encounter',
    tooltip: 'Generate a random encounter',
  },
  {
    icon: Gem,
    label: 'Loot',
    list: RANDOM_LOOT,
    type: 'loot',
    tooltip: 'Generate random loot or treasure',
  },
  {
    icon: Cloud,
    label: 'Weather',
    list: RANDOM_WEATHER,
    type: 'weather',
    tooltip: 'Generate random weather conditions',
  },
  {
    icon: Heart,
    label: 'Motivation',
    list: RANDOM_MOTIVATIONS,
    type: 'motivation',
    tooltip: 'Generate a random NPC motivation',
  },
  {
    icon: MessageCircle,
    label: 'Rumor',
    list: RANDOM_RUMORS,
    type: 'rumor',
    tooltip: 'Generate a random tavern rumor',
  },
  {
    icon: Eye,
    label: 'Setting',
    list: RANDOM_SETTINGS,
    type: 'setting',
    tooltip: 'Generate a random scene description',
  },
  {
    icon: AlertTriangle,
    label: 'Trap',
    list: RANDOM_TRAPS,
    type: 'trap',
    tooltip: 'Generate a random trap or hazard',
  },
  {
    icon: UtensilsCrossed,
    label: 'Tavern Menu',
    list: RANDOM_TAVERN,
    type: 'tavern',
    tooltip: 'Generate a random tavern for your players to visit',
  },
];

export const NON_ADDABLE_TYPES = new Set<RandomResultType>([
  'complication',
  'encounter',
  'loot',
  'weather',
  'rumor',
  'trap',
]);

export const NPC_DERIVED_TYPES = new Set<RandomResultType>([
  'trait',
  'motivation',
]);

export const TYPE_LABELS: Record<string, string> = {
  npc: 'Character',
  location: 'Location',
  quest: 'Quest',
  questHook: 'Quest',
  trait: 'Trait',
  complication: 'Complication',
  encounter: 'Encounter',
  loot: 'Loot',
  weather: 'Weather',
  motivation: 'Motivation',
  rumor: 'Rumor',
  setting: 'Location',
  trap: 'Trap',
  tavern: 'Location',
};
