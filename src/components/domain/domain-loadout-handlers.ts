import type { DomainLoadoutManageHandlers } from '@/components/domain/domain-loadout-rows';
import {
  moveCardBetweenLocations,
  type MoveLocation,
} from '@/components/loadout-selector/loadout-card-operations';
import type { LoadoutBuildModel } from '@/components/loadout-selector/use-loadout-build-model';
import type { LoadoutSelection } from '@/lib/schemas/loadout';

function draftOrLive(
  useDraft: boolean,
  applyDraft: () => void,
  live?: () => void
) {
  if (useDraft) applyDraft();
  else live?.();
}

export function buildDomainLoadoutHandlers(
  model: LoadoutBuildModel,
  selection: LoadoutSelection,
  useDraft: boolean
): DomainLoadoutManageHandlers {
  const patch = (next: LoadoutSelection) => {
    model.handleChange(next);
  };

  return {
    onMoveCard: model.canManageLoadout
      ? (from: MoveLocation, to: MoveLocation) => {
          const result = moveCardBetweenLocations(
            from,
            to,
            selection.activeCards,
            selection.vaultCards,
            model.rules.maxActiveCards
          );
          if (!result) return;
          draftOrLive(
            useDraft,
            () => patch({ ...selection, ...result }),
            () => model.handleMoveCard?.(from, to)
          );
        }
      : undefined,
    onMoveToVault: model.canManageLoadout
      ? (cardName: string) => {
          draftOrLive(
            useDraft,
            () => {
              const fromIndex = selection.activeCards.findIndex(
                c => c.name === cardName
              );
              if (fromIndex < 0) return;
              const result = moveCardBetweenLocations(
                { location: 'active', index: fromIndex },
                { location: 'vault', index: selection.vaultCards.length },
                selection.activeCards,
                selection.vaultCards,
                model.rules.maxActiveCards
              );
              if (!result) return;
              patch({ ...selection, ...result });
            },
            () => model.handleSwapToVault?.(cardName)
          );
        }
      : undefined,
    onMoveToActive: model.canManageLoadout
      ? (cardName: string) => {
          draftOrLive(
            useDraft,
            () => {
              const vaultIndex = selection.vaultCards.findIndex(
                c => c.name === cardName
              );
              if (vaultIndex < 0) return;
              const result = moveCardBetweenLocations(
                { location: 'vault', index: vaultIndex },
                { location: 'active', index: selection.activeCards.length },
                selection.activeCards,
                selection.vaultCards,
                model.rules.maxActiveCards
              );
              if (!result) return;
              patch({ ...selection, ...result });
            },
            () => model.handleSwapToActive?.(cardName)
          );
        }
      : undefined,
    onRemoveActive: model.canPickCards
      ? (cardName: string) => {
          draftOrLive(
            useDraft,
            () =>
              patch({
                ...selection,
                activeCards: selection.activeCards.filter(
                  c => c.name !== cardName
                ),
              }),
            () => model.handleRemoveActiveCard?.(cardName)
          );
        }
      : undefined,
    onRemoveVault: model.canPickCards
      ? (cardName: string) => {
          draftOrLive(
            useDraft,
            () =>
              patch({
                ...selection,
                vaultCards: selection.vaultCards.filter(
                  c => c.name !== cardName
                ),
              }),
            () => model.handleRemoveVaultCard?.(cardName)
          );
        }
      : undefined,
  };
}
