import { useCallback, useState } from 'react';

import { CardFormFields } from '@/components/loadout-selector/card-form-fields';
import type { DomainCardLite, LoadoutSelection } from '@/lib/schemas/loadout';

type HomebrewDraft = {
  name: string;
  level: number;
  domain: string;
  type: string;
  description: string;
  hopeCost: number;
  recallCost: number;
  stressCost: number;
};

function buildInitialDraft(card: DomainCardLite): HomebrewDraft {
  return {
    name: card.name,
    level: card.level,
    domain: card.domain,
    type: card.type,
    description: card.description ?? '',
    hopeCost: card.hopeCost ?? 0,
    recallCost: card.recallCost ?? card.hopeCost ?? 0,
    stressCost: card.stressCost ?? 0,
  };
}

export function useHomebrewEditForm(
  card: DomainCardLite,
  selection: LoadoutSelection,
  onSave: (updated: LoadoutSelection) => void,
  onClose: () => void
) {
  const [draft, setDraft] = useState<HomebrewDraft>(() =>
    buildInitialDraft(card)
  );

  const canSave =
    draft.name.trim().length > 0 && draft.description.trim().length > 0;

  const handleSave = useCallback(() => {
    const updatedCard: DomainCardLite = {
      name: draft.name,
      level: draft.level,
      domain: draft.domain,
      type: draft.type,
      description: draft.description,
      hopeCost: draft.hopeCost,
      recallCost: draft.recallCost,
      stressCost: draft.stressCost,
      tags: card.tags,
      modifiers: card.modifiers,
      metadata: card.metadata,
      isActivated: card.isActivated ?? true,
      isHomebrew: true,
    };

    const originalName = card.name;
    const inActive = selection.activeCards.some(c => c.name === originalName);

    const updated: LoadoutSelection = {
      ...selection,
      activeCards: inActive
        ? selection.activeCards.map(c =>
            c.name === originalName ? updatedCard : c
          )
        : selection.activeCards,
      vaultCards: !inActive
        ? selection.vaultCards.map(c =>
            c.name === originalName ? updatedCard : c
          )
        : selection.vaultCards,
    };

    onSave(updated);
    onClose();
  }, [card, draft, onClose, onSave, selection]);

  return {
    draft,
    setDraft,
    canSave,
    handleSave,
    fields: (
      <CardFormFields
        draft={draft}
        onUpdate={updates => setDraft(prev => ({ ...prev, ...updates }))}
      />
    ),
  };
}
