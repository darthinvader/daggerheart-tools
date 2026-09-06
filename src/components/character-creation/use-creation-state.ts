import type { MutableRefObject } from 'react';
import { useMemo, useRef, useState } from 'react';

import type {
  CharacterSheetHandlers,
  CharacterSheetState,
} from '@/components/character-sheet/types';
import {
  type ClassDraft,
  type ClassSelection,
  DEFAULT_CLASS_DRAFT,
} from '@/lib/schemas/class-selection';

import type { CreationCapabilities } from './creation-mode';
import {
  ADVANCED_SECTION_HINTS,
  buildCreationSections,
  type CreationSection,
  SECTION_HINTS,
} from './creation-sections';
import {
  applyCreationFinishDefaults,
  type CreationSectionId,
  getCreationCompletion,
  getFirstIncompleteSectionId,
  isBeastboundRanger,
  isRequiredCreationComplete,
  OPTIONAL_CREATION_SECTIONS,
} from './creation-validation';

function resolveNextSection({
  currentSectionId,
  completion,
  isLastSection,
  classCompleteRef,
  hints,
}: {
  currentSectionId: CreationSectionId;
  completion: Record<CreationSectionId, boolean>;
  isLastSection: boolean;
  classCompleteRef: MutableRefObject<{
    complete: () => ClassSelection | null;
  } | null>;
  hints: Record<CreationSectionId, string>;
}) {
  if (currentSectionId === 'class') {
    const selection = classCompleteRef.current?.complete() ?? null;
    return selection
      ? {
          selection,
          shouldAdvance: !isLastSection,
          shouldFinish: isLastSection,
        }
      : { error: hints.class };
  }

  if (!completion[currentSectionId]) {
    return {
      error: hints[currentSectionId] ?? 'Complete this section to continue.',
    };
  }

  if (isLastSection) {
    return { shouldFinish: true };
  }

  return { shouldAdvance: true };
}

function deriveClassDraft(
  classSelection: CharacterSheetState['classSelection']
): ClassDraft {
  if (!classSelection) {
    return DEFAULT_CLASS_DRAFT;
  }
  return {
    mode: classSelection.isHomebrew ? 'homebrew' : 'standard',
    className: classSelection.className ?? undefined,
    subclassName: classSelection.subclassName ?? undefined,
    homebrewClass: classSelection.homebrewClass ?? undefined,
  };
}

function resolveSectionIndex(
  manualSectionIndex: number | null,
  sections: CreationSection[],
  firstIncomplete: CreationSectionId | null
): number {
  if (manualSectionIndex !== null) {
    return manualSectionIndex;
  }
  const firstIndex = sections.findIndex(
    section => section.id === firstIncomplete
  );
  return firstIndex >= 0 ? firstIndex : 0;
}

function resolveCanProceed(
  sectionId: CreationSectionId,
  classCanProceed: boolean,
  completion: Record<CreationSectionId, boolean>
): boolean {
  return sectionId === 'class' ? classCanProceed : completion[sectionId];
}

export function useCreationState({
  state,
  handlers,
  onFinish,
  campaignId,
  capabilities,
}: {
  state: CharacterSheetState;
  handlers: CharacterSheetHandlers;
  onFinish: () => void;
  campaignId?: string;
  capabilities: CreationCapabilities;
}) {
  const classCompleteRef = useRef<{
    complete: () => ClassSelection | null;
  } | null>(null);
  const identityFormRef = useRef<{ submit: () => void } | null>(null);
  const [classCanProceed, setClassCanProceed] = useState(false);
  const [manualSectionIndex, setManualSectionIndex] = useState<number | null>(
    null
  );
  const [stepError, setStepError] = useState<string | null>(null);

  const classDraft = useMemo<ClassDraft>(
    () => deriveClassDraft(state.classSelection),
    [state.classSelection]
  );

  const isBeastbound = useMemo(() => isBeastboundRanger(state), [state]);

  const completion = useMemo(() => getCreationCompletion(state), [state]);
  const firstIncomplete = useMemo(
    () => getFirstIncompleteSectionId(state),
    [state]
  );
  // Refs are forwarded to section components inside buildCreationSections; not read here.
  // eslint-disable-next-line react-hooks/refs -- section components attach refs on mount
  const sections = buildCreationSections({
    classDraft,
    handlers,
    isBeastbound,
    state,
    classCompleteRef,
    setClassCanProceed,
    identityFormRef,
    campaignId,
    capabilities,
  });

  const sectionIndex = useMemo(
    () => resolveSectionIndex(manualSectionIndex, sections, firstIncomplete),
    [manualSectionIndex, sections, firstIncomplete]
  );

  const currentSection = sections[sectionIndex];
  const isLastSection = sectionIndex === sections.length - 1;
  const canProceed = resolveCanProceed(
    currentSection.id,
    classCanProceed,
    completion
  );

  const requiredComplete = useMemo(
    () => isRequiredCreationComplete(state),
    [state]
  );

  const classChosen = Boolean(
    state.classSelection?.className && state.classSelection?.subclassName
  );
  // Starter hard-gates on every required section; advanced only needs a class.
  const canFinish = capabilities.strictValidation
    ? requiredComplete
    : classChosen;

  const getFinishBlockError = (): string | null => {
    if (capabilities.strictValidation) {
      return requiredComplete
        ? null
        : 'Complete every required section before opening the sheet.';
    }
    return classChosen
      ? null
      : 'Pick a class and subclass first — everything else can be finished on the sheet.';
  };

  const handleBack = () => {
    setManualSectionIndex(Math.max(0, sectionIndex - 1));
  };

  const sectionHints = useMemo<Record<CreationSectionId, string>>(
    () =>
      capabilities.strictValidation
        ? SECTION_HINTS
        : { ...SECTION_HINTS, ...ADVANCED_SECTION_HINTS },
    [capabilities.strictValidation]
  );

  const handleNext = () => {
    setStepError(null);
    const nextSection = resolveNextSection({
      currentSectionId: currentSection.id,
      completion,
      isLastSection,
      classCompleteRef,
      hints: sectionHints,
    });

    if (nextSection.selection) {
      handlers.setClassSelection(nextSection.selection);
    }

    if (currentSection.id === 'identity') {
      identityFormRef.current?.submit();
    }

    if (nextSection.error) {
      setStepError(nextSection.error);
      return;
    }

    if (nextSection.shouldFinish) {
      const blockError = getFinishBlockError();
      if (blockError) {
        setStepError(blockError);
        return;
      }
      applyCreationFinishDefaults(state, handlers);
      onFinish();
      return;
    }

    if (nextSection.shouldAdvance) {
      setManualSectionIndex(Math.min(sections.length - 1, sectionIndex + 1));
    }
  };

  const handleSkipStep = () => {
    if (
      isLastSection ||
      !OPTIONAL_CREATION_SECTIONS.includes(currentSection.id)
    ) {
      return;
    }
    setStepError(null);
    setManualSectionIndex(Math.min(sections.length - 1, sectionIndex + 1));
  };

  // Free navigation: any section is reachable at any time.
  const goToSection = (index: number) => {
    const target = Math.max(0, Math.min(sections.length - 1, index));
    if (currentSection.id === 'identity' && target !== sectionIndex) {
      identityFormRef.current?.submit();
    }
    setStepError(null);
    setManualSectionIndex(target);
  };

  const handleFinish = () => {
    setStepError(null);
    if (currentSection.id === 'identity') {
      identityFormRef.current?.submit();
    }
    const blockError = getFinishBlockError();
    if (blockError) {
      setStepError(blockError);
      return;
    }
    applyCreationFinishDefaults(state, handlers);
    onFinish();
  };

  return {
    completion,
    currentSection,
    sectionIndex,
    stepError,
    isLastSection,
    canProceed,
    sections,
    requiredComplete,
    canFinish,
    handleBack,
    handleNext,
    handleSkipStep,
    handleFinish,
    goToSection,
  };
}
