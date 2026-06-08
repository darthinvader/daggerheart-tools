import { lazy, Suspense, useCallback, useMemo, useState } from 'react';

import { CharacterSectionLink } from '@/components/shared/character-section-link';
import { EditableSection } from '@/components/shared/editable-section';
import {
  modeToDisplayProps,
  type SheetSectionMode,
  showsHeaderEditButton,
  showsInlineEditButton,
} from '@/lib/character-sheet/section-mode';
import { Scroll } from '@/lib/icons';
import type { CardUsageMap, CardUsageState } from '@/lib/schemas/card-state';
import type { DomainCardLite, LoadoutSelection } from '@/lib/schemas/loadout';
import {
  getLoadoutRulesForTier,
  type LoadoutRules,
} from '@/lib/schemas/loadout';
import { cn } from '@/lib/utils';

const HomebrewEditModal = lazy(() =>
  import('./homebrew-edit-modal').then(m => ({ default: m.HomebrewEditModal }))
);
import { LoadoutContent } from './loadout-content';
import {
  createHomebrewSaveHandler,
  createMaxActiveCardsHandler,
  createMoveCardHandler,
  createQuickSwapToActiveHandler,
  createQuickSwapToVaultHandler,
  createRemoveActiveCardHandler,
  createRemoveVaultCardHandler,
  createSwapToActiveHandler,
  createSwapToVaultHandler,
  createToggleActivationHandler,
} from './loadout-handlers';
import { LoadoutSelector } from './loadout-selector';

type LoadoutDisplayProps = {
  selection: LoadoutSelection;
  onChange?: (selection: LoadoutSelection) => void;
  classDomains: string[];
  tier?: string;
  className?: string;
  readOnly?: boolean;
  /** build = card picker + full loadout edit; play = swap/activate at table only */
  mode?: SheetSectionMode;
  /** Hide EditableSection title when nested in a merged group */
  hideHeader?: boolean;
  /** Session usage — tap state, uses remaining */
  cardUsage?: CardUsageMap;
  onCardUsageChange?: (
    cardName: string,
    patch: Partial<CardUsageState>
  ) => void;
  /** Play combat/quick — active cards only */
  activeOnly?: boolean;
};

export function LoadoutDisplay({
  selection,
  onChange,
  classDomains,
  tier = '1',
  className,
  readOnly = false,
  mode = 'build',
  hideHeader = false,
  cardUsage,
  onCardUsageChange,
  activeOnly = false,
}: LoadoutDisplayProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [draftSelection, setDraftSelection] =
    useState<LoadoutSelection>(selection);
  const [homebrewEditCard, setHomebrewEditCard] =
    useState<DomainCardLite | null>(null);

  const baseRules = useMemo(() => getLoadoutRulesForTier(tier), [tier]);
  const [maxActiveCards, setMaxActiveCards] = useState(
    baseRules.maxActiveCards
  );

  const rules: LoadoutRules = useMemo(
    () => ({
      ...baseRules,
      maxActiveCards:
        mode === 'play' ? baseRules.maxActiveCards : maxActiveCards,
    }),
    [baseRules, maxActiveCards, mode]
  );

  const handleEditToggle = useCallback(() => {
    if (!isEditing) setDraftSelection(selection);
    setIsEditing(prev => !prev);
  }, [isEditing, selection]);

  const handleSave = useCallback(
    () => onChange?.(draftSelection),
    [draftSelection, onChange]
  );
  const handleCancel = useCallback(
    () => setDraftSelection(selection),
    [selection]
  );
  const handleChange = useCallback(
    (newSelection: LoadoutSelection) => setDraftSelection(newSelection),
    []
  );
  const handleComplete = useCallback(
    (completedSelection: LoadoutSelection) =>
      setDraftSelection(completedSelection),
    []
  );

  const activeCardsLength = selection?.activeCards?.length ?? 0;
  const handleChangeMaxActiveCards = useMemo(
    () => createMaxActiveCardsHandler(setMaxActiveCards, activeCardsLength),
    [activeCardsLength]
  );

  const isBuild = mode === 'build';
  const isPlay = mode === 'play';
  const canPickCards = isBuild && !readOnly;
  const canManageLoadout = !readOnly;

  const handleSwapToVault = useMemo(
    () =>
      isPlay
        ? createQuickSwapToVaultHandler(selection, rules, onChange)
        : createSwapToVaultHandler(selection, onChange),
    [isPlay, selection, rules, onChange]
  );
  const handleSwapToActive = useMemo(
    () =>
      isPlay
        ? createQuickSwapToActiveHandler(selection, rules, onChange)
        : createSwapToActiveHandler(selection, rules.maxActiveCards, onChange),
    [isPlay, selection, rules, onChange]
  );
  const handleMoveCard = useMemo(
    () => createMoveCardHandler(selection, rules.maxActiveCards, onChange),
    [selection, rules.maxActiveCards, onChange]
  );
  const handleRemoveActiveCard = useMemo(
    () => createRemoveActiveCardHandler(selection, onChange),
    [selection, onChange]
  );
  const handleRemoveVaultCard = useMemo(
    () => createRemoveVaultCardHandler(selection, onChange),
    [selection, onChange]
  );
  const handleToggleActivation = useMemo(
    () => createToggleActivationHandler(selection, onChange),
    [selection, onChange]
  );
  const handleHomebrewSave = useMemo(
    () => createHomebrewSaveHandler(onChange),
    [onChange]
  );

  return (
    <EditableSection
      title="Domain Loadout"
      icon={Scroll}
      hideHeader={hideHeader}
      isEditing={isEditing}
      onEditToggle={handleEditToggle}
      onSave={handleSave}
      onCancel={handleCancel}
      showEditButton={
        showsHeaderEditButton({
          ...modeToDisplayProps(mode),
          readOnly,
          hideHeader,
          canChange: Boolean(onChange),
        }) && canPickCards
      }
      showInlineEdit={
        showsInlineEditButton({
          ...modeToDisplayProps(mode),
          readOnly,
          hideHeader,
          canChange: Boolean(onChange),
        }) && canPickCards
      }
      editButtonLabel="Edit loadout"
      modalSize="xl"
      className={cn(className)}
      editTitle="Build Your Domain Loadout"
      editDescription="Select domain cards for your active loadout and vault."
      editContent={
        <LoadoutSelector
          value={draftSelection}
          onChange={handleChange}
          onComplete={handleComplete}
          classDomains={classDomains}
          tier={tier}
          hideHeader
        />
      }
    >
      {isPlay && !readOnly ? (
        <div className="sheet-inline-edit-row flex justify-end pb-2">
          <CharacterSectionLink
            section="gear"
            zoneId="loadout-active"
            label="Edit loadout"
            variant="inline"
          />
        </div>
      ) : null}
      <LoadoutContent
        selection={selection}
        mode={mode}
        activeOnly={activeOnly}
        onSwapToVault={canManageLoadout ? handleSwapToVault : undefined}
        onSwapToActive={canManageLoadout ? handleSwapToActive : undefined}
        onMoveCard={canManageLoadout ? handleMoveCard : undefined}
        maxActiveCards={rules.maxActiveCards}
        onChangeMaxActiveCards={
          canPickCards ? handleChangeMaxActiveCards : undefined
        }
        onConvertToHomebrew={canPickCards ? setHomebrewEditCard : undefined}
        onRemoveActiveCard={canPickCards ? handleRemoveActiveCard : undefined}
        onRemoveVaultCard={canPickCards ? handleRemoveVaultCard : undefined}
        onToggleActivated={
          canManageLoadout ? handleToggleActivation : undefined
        }
        onEdit={canPickCards ? handleEditToggle : undefined}
        cardUsage={cardUsage}
        onCardUsageChange={onCardUsageChange}
      />
      {homebrewEditCard ? (
        <Suspense fallback={null}>
          <HomebrewEditModal
            card={homebrewEditCard}
            selection={selection}
            onClose={() => setHomebrewEditCard(null)}
            onSave={handleHomebrewSave}
          />
        </Suspense>
      ) : null}
    </EditableSection>
  );
}
