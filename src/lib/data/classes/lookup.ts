import type { GameClass, GameSubclass } from './types';

export type { GameClass, GameSubclass } from './types';

type ClassDataModule = typeof import('./index');

let classData: ClassDataModule | null = null;

const classDataPromise: Promise<ClassDataModule> = import('./index').then(
  mod => {
    classData = mod;
    return mod;
  }
);

/** Start loading full class data (call from route loaders alongside other prefetches). */
export function preloadClassLookup(): Promise<ClassDataModule> {
  return classDataPromise;
}

function requireClassData(): ClassDataModule {
  if (!classData) {
    throw new Error(
      'Class data is still loading. Ensure preloadClassLookup() runs in the route loader before sync lookups.'
    );
  }
  return classData;
}

export function getClassByName(name: string): GameClass | undefined {
  return requireClassData().getClassByName(name);
}

function getSubclassesForClass(className: string): GameSubclass[] {
  return requireClassData().getSubclassesForClass(className);
}

export function getSubclassByName(
  className: string,
  subclassName: string
): GameSubclass | undefined {
  return requireClassData().getSubclassByName(className, subclassName);
}

export function getDomainsForClass(className: string): string[] {
  return requireClassData().getDomainsForClass(className);
}

function getAllClassNames(): string[] {
  return requireClassData().getAllClassNames();
}

function getAllSubclassNames(): string[] {
  return requireClassData().getAllSubclassNames();
}

function getClassForSubclass(subclassName: string): GameClass | undefined {
  return requireClassData().getClassForSubclass(subclassName);
}
