import { type FeatureStatModifiers } from '@/lib/schemas/core';

/**
 * Data shape that the ClassForm works with.
 * Compatible with both HomebrewClass['content'] (homebrew page)
 * and the character page inline class type.
 */
export interface ClassFormData {
  name: string;
  description: string;
  domains: string[];
  startingHitPoints: number;
  startingEvasion: number;
  classItems: string[];
  hopeFeature: { name: string; description: string; hopeCost: number };
  classFeatures: Array<{
    name: string;
    description: string;
    modifiers?: FeatureStatModifiers;
  }>;
  backgroundQuestions: string[];
  connections: string[];
  startingEquipment: Array<{ name: string; description?: string }>;
  subclasses?: Array<{
    name: string;
    description: string;
    spellcastTrait?: string;
    features: Array<{
      name: string;
      description: string;
      type: string;
      level?: number;
      modifiers?: FeatureStatModifiers;
    }>;
  }>;
  isHomebrew: true;
}
