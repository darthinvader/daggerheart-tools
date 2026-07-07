// Combined list for convenience
import { BARD } from './bard';
import { DRUID } from './druid';
import { GUARDIAN } from './guardian';
import { RANGER } from './ranger';
import { ROGUE } from './rogue';
import { SERAPH } from './seraph';
import { SORCERER } from './sorcerer';
import type { GameClass, GameSubclass } from './types';
import { WARRIOR } from './warrior';
import { WIZARD } from './wizard';
// ======================================================================================

export { BARD } from './bard';
export { DRUID } from './druid';
export { GUARDIAN } from './guardian';
export { RANGER } from './ranger';
export { ROGUE } from './rogue';
export { SERAPH } from './seraph';
export { SORCERER } from './sorcerer';
export { WARRIOR } from './warrior';
export { WIZARD } from './wizard';

export const ALL_CLASSES = [
  BARD,
  DRUID,
  GUARDIAN,
  RANGER,
  ROGUE,
  SERAPH,
  SORCERER,
  WARRIOR,
  WIZARD,
] as const;

export type { GameClass, GameSubclass } from './types';

// Helper functions for class/subclass lookups
export function getClassByName(name: string): GameClass | undefined {
  return ALL_CLASSES.find(c => c.name.toLowerCase() === name.toLowerCase());
}

export function getSubclassesForClass(className: string): GameSubclass[] {
  const gameClass = getClassByName(className);
  return gameClass ? [...gameClass.subclasses] : [];
}

export function getSubclassByName(
  className: string,
  subclassName: string
): GameSubclass | undefined {
  const subclasses = getSubclassesForClass(className);
  return subclasses.find(
    s => s.name.toLowerCase() === subclassName.toLowerCase()
  );
}

export function getDomainsForClass(className: string): string[] {
  const gameClass = getClassByName(className);
  return gameClass ? [...gameClass.domains] : [];
}

export function getAllClassNames(): string[] {
  return ALL_CLASSES.map(c => c.name);
}

export function getAllSubclassNames(): string[] {
  return ALL_CLASSES.flatMap(c => c.subclasses.map(s => s.name));
}

export function getClassForSubclass(
  subclassName: string
): GameClass | undefined {
  return ALL_CLASSES.find(c =>
    c.subclasses.some(s => s.name.toLowerCase() === subclassName.toLowerCase())
  );
}

export function validateClassName(name: string): boolean {
  return ALL_CLASSES.some(c => c.name.toLowerCase() === name.toLowerCase());
}

export function validateSubclassName(
  className: string,
  subclassName: string
): boolean {
  const subclass = getSubclassByName(className, subclassName);
  return subclass !== undefined;
}
