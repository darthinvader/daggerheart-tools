import { HelpCircle, Shuffle, Swords } from 'lucide-react';
import {
  type ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { EditableSection } from '@/components/shared/editable-section';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import {
  type SheetDisplayModeProps,
  showsHeaderEditButton,
  showsInlineEditButton,
} from '@/lib/character-sheet/section-mode';
import { getClassByName, getSubclassByName } from '@/lib/data/classes/lookup';
import { ClassIcons, ICON_SIZE_SM } from '@/lib/icons';
import type {
  ClassDraft,
  ClassSelection,
  ClassSubclassPair,
} from '@/lib/schemas/class-selection';
import { CLASS_COLORS } from '@/lib/schemas/class-selection';
import { cn } from '@/lib/utils';

import { SingleClassDetails } from './class-details/single-class-details';
import type {
  ClassDetailsData,
  FeatureUnlockState,
} from './class-details/types';
import { ClassSelector } from './class-selector';

interface ClassDisplayProps extends SheetDisplayModeProps {
  selection: ClassSelection | null;
  onChange?: (selection: ClassSelection) => void;
  className?: string;
  readOnly?: boolean;
  /** Features reference only — no class picker (used in Features / Combat) */
  abilitiesOnly?: boolean;
  /** Alias for abilitiesOnly */
  featuresOnly?: boolean;
  /** Hide card header when parent section supplies the title */
  hideHeader?: boolean;
  /** Combat: toggles only — no class card, subclass label, or stat readouts */
  toggleOnly?: boolean;
  unlockedSubclassFeatures?: Record<string, string[]>;
}

function EmptyClass({ onEdit }: { onEdit?: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-8 text-center">
      <Swords size={40} className="opacity-50" />
      <p className="text-muted-foreground mt-2">No class selected</p>
      <p className="text-muted-foreground mb-4 text-sm">
        Choose your character's combat style
      </p>
      {onEdit && (
        <Button variant="outline" onClick={onEdit}>
          <Swords size={ICON_SIZE_SM} className="mr-1" /> Select Class
        </Button>
      )}
    </div>
  );
}

function MulticlassHeader({ classPairs }: { classPairs: ClassSubclassPair[] }) {
  return (
    <div className="rounded-lg border border-purple-500/30 bg-gradient-to-r from-purple-500/10 to-blue-500/10 p-3">
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant="secondary" className="text-xs">
          <Shuffle size={ICON_SIZE_SM} className="mr-1" /> Multiclass
        </Badge>
        {classPairs.map(pair => {
          const ClassIcon = ClassIcons[pair.className] ?? HelpCircle;
          return (
            <Badge
              key={pair.className}
              variant="outline"
              className={cn('text-xs', CLASS_COLORS[pair.className])}
            >
              <ClassIcon size={ICON_SIZE_SM} className="mr-1" />{' '}
              {pair.className}
            </Badge>
          );
        })}
      </div>
    </div>
  );
}

export function buildClassDetailsData(
  pair: ClassSubclassPair,
  selection: ClassSelection
): ClassDetailsData {
  if (selection.isHomebrew && selection.homebrewClass) {
    const homebrewSubclass = selection.homebrewClass.subclasses.find(
      s => s.name === pair.subclassName
    );
    return {
      className: pair.className,
      subclassName: pair.subclassName,
      spellcastTrait: pair.spellcastTrait,
      domains: selection.domains,
      description: selection.homebrewClass.description,
      subclassDescription: homebrewSubclass?.description,
      classFeatures: selection.homebrewClass.classFeatures,
      hopeFeature: selection.homebrewClass.hopeFeature,
      subclassFeatures: homebrewSubclass?.features,
      startingHitPoints: selection.homebrewClass.startingHitPoints,
      startingEvasion: selection.homebrewClass.startingEvasion,
      isHomebrew: true,
    };
  }

  const gameClass = getClassByName(pair.className);
  const subclass = getSubclassByName(pair.className, pair.subclassName);

  return {
    className: pair.className,
    subclassName: pair.subclassName,
    spellcastTrait: pair.spellcastTrait,
    domains: selection.domains,
    description: gameClass?.description,
    subclassDescription: subclass?.description,
    classFeatures: gameClass?.classFeatures,
    hopeFeature: gameClass?.hopeFeature,
    subclassFeatures: subclass?.features,
    startingHitPoints: gameClass?.startingHitPoints,
    startingEvasion: gameClass?.startingEvasion,
    isHomebrew: false,
  };
}

function ClassContent({
  selection,
  unlockState,
  onToggleUnlock,
  onEdit,
  disabledFeatures,
  onToggleFeatureActivation,
  toggleOnly = false,
}: {
  selection: ClassSelection | null;
  unlockState: FeatureUnlockState;
  onToggleUnlock: (featureName: string) => void;
  onEdit?: () => void;
  disabledFeatures?: Set<string>;
  onToggleFeatureActivation?: (featureName: string) => void;
  toggleOnly?: boolean;
}) {
  if (!selection || !selection.className) {
    return <EmptyClass onEdit={onEdit} />;
  }

  const classPairs: ClassSubclassPair[] = selection.classes ?? [
    {
      className: selection.className,
      subclassName: selection.subclassName,
      spellcastTrait: selection.spellcastTrait,
    },
  ];

  return (
    <div className="space-y-4">
      {!toggleOnly && selection.isMulticlass ? (
        <MulticlassHeader classPairs={classPairs} />
      ) : null}

      {classPairs.map((pair, index) => (
        <div key={pair.className}>
          {!toggleOnly && index > 0 ? <Separator className="my-4" /> : null}
          <SingleClassDetails
            data={buildClassDetailsData(pair, selection)}
            unlockState={unlockState}
            onToggleUnlock={onToggleUnlock}
            disabledFeatures={disabledFeatures}
            onToggleFeatureActivation={onToggleFeatureActivation}
            toggleOnly={toggleOnly}
          />
        </div>
      ))}
    </div>
  );
}

function draftFromSelection(selection: ClassSelection | null): ClassDraft {
  return {
    mode: selection?.mode ?? 'standard',
    className: selection?.className,
    subclassName: selection?.subclassName,
    homebrewClass: selection?.homebrewClass,
  };
}

function useClassEditing({
  selection,
  onChange,
}: {
  selection: ClassSelection | null;
  onChange?: (selection: ClassSelection) => void;
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [draftSelection, setDraftSelection] = useState<ClassDraft>(() =>
    draftFromSelection(selection)
  );
  const [pendingSelection, setPendingSelection] =
    useState<ClassSelection | null>(null);
  const [canSave, setCanSave] = useState(false);
  const completeRef = useRef<{
    complete: () => ClassSelection | null;
  } | null>(null);
  const draftTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (draftTimeoutRef.current) {
        clearTimeout(draftTimeoutRef.current);
      }
    };
  }, []);

  const handleEditToggle = useCallback(() => {
    if (!isEditing) {
      setDraftSelection(draftFromSelection(selection));
      setPendingSelection(null);
    }
    setIsEditing(prev => !prev);
  }, [isEditing, selection]);

  const handleSave = useCallback(() => {
    const newSelection = completeRef.current?.complete();
    if (newSelection) {
      onChange?.(newSelection);
    } else if (pendingSelection) {
      onChange?.(pendingSelection);
    }
  }, [pendingSelection, onChange]);

  const handleCancel = useCallback(() => {
    setPendingSelection(null);
    setCanSave(false);
    setDraftSelection(draftFromSelection(selection));
  }, [selection]);

  const handleComplete = useCallback((newSelection: ClassSelection) => {
    setPendingSelection(newSelection);
    setCanSave(true);
  }, []);

  const handleDraftChange = useCallback(
    (draft: ClassDraft) => {
      setDraftSelection(draft);
      // Update canSave based on whether draft has complete class+subclass selection
      // Schedule a check for after the ref is updated
      if (draftTimeoutRef.current) clearTimeout(draftTimeoutRef.current);
      draftTimeoutRef.current = setTimeout(() => {
        setCanSave(
          Boolean(completeRef.current?.complete()) || Boolean(pendingSelection)
        );
      }, 0);
    },
    [pendingSelection]
  );

  return {
    isEditing,
    draftSelection,
    canSave,
    completeRef,
    handleEditToggle,
    handleSave,
    handleCancel,
    handleComplete,
    handleDraftChange,
  };
}

function useClassFeatureToggles({
  selection,
  onChange,
  unlockedSubclassFeatures,
}: {
  selection: ClassSelection | null;
  onChange?: (selection: ClassSelection) => void;
  unlockedSubclassFeatures: Record<string, string[]>;
}) {
  const [localUnlockState, setLocalUnlockState] = useState<FeatureUnlockState>(
    {}
  );

  const unlockState = useMemo<FeatureUnlockState>(() => {
    const state: FeatureUnlockState = { ...localUnlockState };
    for (const [key, features] of Object.entries(unlockedSubclassFeatures)) {
      const [clsName] = key.split(':');
      for (const featureName of features) {
        state[`${clsName}:${featureName}`] = true;
      }
    }
    return state;
  }, [localUnlockState, unlockedSubclassFeatures]);

  const handleToggleUnlock = useCallback((featureName: string) => {
    setLocalUnlockState(prev => ({
      ...prev,
      [featureName]: !prev[featureName],
    }));
  }, []);

  const disabledFeatures = useMemo(
    () => new Set(selection?.disabledFeatures ?? []),
    [selection?.disabledFeatures]
  );

  const handleToggleFeatureActivation = useCallback(
    (featureName: string) => {
      if (!selection || !onChange) return;
      const current = new Set(selection.disabledFeatures ?? []);
      if (current.has(featureName)) {
        current.delete(featureName);
      } else {
        current.add(featureName);
      }
      onChange({
        ...selection,
        disabledFeatures: Array.from(current),
      });
    },
    [selection, onChange]
  );

  return {
    unlockState,
    handleToggleUnlock,
    disabledFeatures,
    handleToggleFeatureActivation,
  };
}

function ClassEditableSection({
  className,
  hideHeader,
  playMode,
  buildMode,
  readOnly,
  canChange,
  editing,
  children,
}: {
  className?: string;
  hideHeader: boolean;
  playMode: boolean;
  buildMode: boolean;
  readOnly: boolean;
  canChange: boolean;
  editing: ReturnType<typeof useClassEditing>;
  children: ReactNode;
}) {
  const editCtx = { playMode, buildMode, readOnly, hideHeader, canChange };

  return (
    <EditableSection
      title="Class"
      icon={Swords}
      isEditing={editing.isEditing}
      onEditToggle={editing.handleEditToggle}
      onSave={editing.handleSave}
      onCancel={editing.handleCancel}
      showEditButton={showsHeaderEditButton(editCtx)}
      showInlineEdit={showsInlineEditButton(editCtx)}
      editButtonLabel="Edit class"
      hideHeader={hideHeader}
      modalSize="xl"
      className={cn(className)}
      editTitle="Choose Your Class"
      editDescription="Select your class and subclass, then click Save."
      canSave={editing.canSave}
      editContent={
        <ClassSelector
          value={editing.draftSelection}
          onChange={editing.handleDraftChange}
          onComplete={editing.handleComplete}
          hideCompleteButton
          completeRef={editing.completeRef}
        />
      }
    >
      {children}
    </EditableSection>
  );
}

export function ClassDisplay({
  selection,
  onChange,
  className,
  readOnly = false,
  abilitiesOnly: abilitiesOnlyProp = false,
  featuresOnly = false,
  hideHeader = false,
  toggleOnly = false,
  playMode = false,
  buildMode = false,
  unlockedSubclassFeatures = {},
}: ClassDisplayProps) {
  const abilitiesOnly = abilitiesOnlyProp || featuresOnly;
  const editing = useClassEditing({ selection, onChange });
  const {
    unlockState,
    handleToggleUnlock,
    disabledFeatures,
    handleToggleFeatureActivation,
  } = useClassFeatureToggles({ selection, onChange, unlockedSubclassFeatures });

  const classContent = (
    <ClassContent
      selection={selection}
      unlockState={unlockState}
      onToggleUnlock={handleToggleUnlock}
      onEdit={
        !readOnly && !abilitiesOnly ? editing.handleEditToggle : undefined
      }
      disabledFeatures={disabledFeatures}
      onToggleFeatureActivation={handleToggleFeatureActivation}
      toggleOnly={toggleOnly}
    />
  );

  if (abilitiesOnly) {
    return (
      <div className={cn('space-y-4', className)}>
        {buildMode && !readOnly ? (
          <p className="text-muted-foreground text-sm">
            Toggle features for play — change class or subclass in Stats build.
          </p>
        ) : null}
        {classContent}
      </div>
    );
  }

  return (
    <ClassEditableSection
      className={className}
      hideHeader={hideHeader}
      playMode={playMode}
      buildMode={buildMode}
      readOnly={readOnly}
      canChange={Boolean(onChange)}
      editing={editing}
    >
      {classContent}
    </ClassEditableSection>
  );
}
