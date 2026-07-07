/**
 * Feature modifiers — class + subclass source collectors.
 *
 * Walks class features (homebrew or standard) and subclass features,
 * honoring `disabledFeatures` and resolving scaled modifiers per context.
 */
import { getClassByName, getSubclassByName } from '@/lib/data/classes/lookup';
import type { ClassSelection } from '@/lib/schemas/class-selection';

import { resolveModifiers } from './modifier-ops';
import { type ModifierContext, type PushSource } from './types';

export function collectClassSources(
  params: {
    classSelection: ClassSelection | null | undefined;
  },
  context: ModifierContext,
  pushSource: PushSource
) {
  const className = params.classSelection?.className;
  const homebrewClass = params.classSelection?.homebrewClass;
  const disabledFeatures = new Set(
    params.classSelection?.disabledFeatures ?? []
  );

  if (params.classSelection?.isHomebrew && homebrewClass) {
    for (const feature of homebrewClass.classFeatures ?? []) {
      pushSource({
        type: 'class-feature',
        sourceName: homebrewClass.name ?? className ?? 'Homebrew Class',
        detail: feature.name,
        modifiers: resolveModifiers(feature, context),
        disabled: disabledFeatures.has(feature.name),
      });
    }
    return;
  }

  if (!className) return;
  const gameClass = getClassByName(className);
  if (!gameClass) return;
  for (const feature of gameClass.classFeatures ?? []) {
    pushSource({
      type: 'class-feature',
      sourceName: className,
      detail: feature.name,
      modifiers: resolveModifiers(feature, context),
      disabled: disabledFeatures.has(feature.name),
    });
  }
}

export function collectSubclassSources(
  params: {
    classSelection: ClassSelection | null | undefined;
  },
  context: ModifierContext,
  pushSource: PushSource
) {
  const className = params.classSelection?.className;
  const subclassName = params.classSelection?.subclassName;
  const homebrewClass = params.classSelection?.homebrewClass;
  if (!className || !subclassName) return;

  const disabledFeatures = new Set(
    params.classSelection?.disabledFeatures ?? []
  );

  if (params.classSelection?.isHomebrew && homebrewClass) {
    collectHomebrewSubclassSources(
      homebrewClass,
      subclassName,
      disabledFeatures,
      context,
      pushSource
    );
    return;
  }

  collectStandardSubclassSources(
    className,
    subclassName,
    disabledFeatures,
    context,
    pushSource
  );
}

function collectHomebrewSubclassSources(
  homebrewClass: NonNullable<ClassSelection['homebrewClass']>,
  subclassName: string,
  disabledFeatures: Set<string>,
  context: ModifierContext,
  pushSource: PushSource
) {
  const homebrewSubclass = homebrewClass.subclasses?.find(
    subclass => subclass.name === subclassName
  );
  if (!homebrewSubclass) return;
  for (const feature of homebrewSubclass.features ?? []) {
    pushSource({
      type: 'subclass-feature',
      sourceName: subclassName,
      detail: feature.name,
      modifiers: resolveModifiers(feature, context),
      disabled: disabledFeatures.has(feature.name),
    });
  }
}

function collectStandardSubclassSources(
  className: string,
  subclassName: string,
  disabledFeatures: Set<string>,
  context: ModifierContext,
  pushSource: PushSource
) {
  const subclass = getSubclassByName(className, subclassName);
  if (!subclass) return;
  for (const feature of subclass.features ?? []) {
    pushSource({
      type: 'subclass-feature',
      sourceName: subclassName,
      detail: feature.name,
      modifiers: resolveModifiers(feature, context),
      disabled: disabledFeatures.has(feature.name),
    });
  }
}
