import type { LucideIcon, LucideProps } from 'lucide-react';
import {
  Activity,
  Axe,
  Bone,
  BookOpen,
  Circle,
  Crown,
  Dice5,
  Feather,
  Flame,
  Footprints,
  Gem,
  GraduationCap,
  Hand,
  Landmark,
  Leaf,
  Link2,
  Moon,
  Scroll,
  Shield,
  Shirt,
  Sparkle,
  Sparkles,
  Star,
  Sword,
  Swords,
  Target,
  Theater,
  Wand2,
  Watch,
  Zap,
} from 'lucide-react';

/**
 * Centralized icon mappings for the Daggerheart Tools application.
 * Replaces emoji usage with Lucide React icons for consistent styling.
 */

export type { LucideIcon, LucideProps };

export const ICON_SIZE_SM = 14;
export const ICON_SIZE_MD = 16;
export const ICON_SIZE_LG = 20;
export const ICON_SIZE_XL = 24;

export const DomainIcons: Record<string, LucideIcon> = {
  Arcana: Sparkles,
  Blade: Sword,
  Bone,
  Codex: Scroll,
  Grace: Sparkle,
  Midnight: Moon,
  Sage: GraduationCap,
  Splendor: Crown,
  Valor: Flame,
} as const;

export const ClassIcons: Record<string, LucideIcon> = {
  Bard: Theater,
  Druid: Leaf,
  Guardian: Shield,
  Ranger: Target,
  Rogue: Axe,
  Seraph: Feather,
  Sorcerer: Wand2,
  Warrior: Swords,
  Wizard: BookOpen,
} as const;

export const EquipmentSlotIcons: Record<string, LucideIcon> = {
  ring: Circle,
  necklace: Link2,
  cloak: Shirt,
  boots: Footprints,
  gloves: Hand,
  bracers: Watch,
  circlet: Crown,
  amulet: Gem,
  trinket: Sparkles,
  custom: Dice5,
} as const;

export const FeatureTypeIcons: Record<string, LucideIcon> = {
  foundation: Landmark,
  specialization: Zap,
  mastery: Crown,
  default: Star,
} as const;

export const CardTypeIcons: Record<string, LucideIcon> = {
  Spell: Sparkles,
  Ability: Activity,
  Grimoire: BookOpen,
} as const;
