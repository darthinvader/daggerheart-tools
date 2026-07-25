/**
 * Hook for creating HomebrewCard/HomebrewListRow render callbacks.
 * Extracted to reduce HomebrewList component complexity.
 */
import { useCallback, useMemo } from 'react';

import type { HomebrewContent } from '@/lib/schemas/homebrew';

import { HomebrewCard, type HomebrewCardProps } from './homebrew-card';
import { HomebrewListRow } from './homebrew-list-sections';

interface UseHomebrewCardRendererProps {
  currentUserId?: string;
  starredSet: Set<string>;
  linkedItemIds?: Set<string>;
  /** IDs of items the user can co-author (editor collaborator access). */
  editableItemIds?: Set<string>;
  onView?: (item: HomebrewContent) => void;
  onEdit?: (item: HomebrewContent) => void;
  onDelete?: (item: HomebrewContent) => void;
  onFork?: (item: HomebrewContent) => void;
  onShare?: (item: HomebrewContent) => void;
  onToggleVisibility?: (item: HomebrewContent) => void;
  onLinkToCampaign?: (item: HomebrewContent) => void;
  openCampaignDialog: (item: HomebrewContent) => void;
  openCharacterDialog: (item: HomebrewContent) => void;
  handleToggleStar: (item: HomebrewContent) => void;
  openCollectionDialog: (item: HomebrewContent) => void;
}

export function useHomebrewCardRenderer({
  currentUserId,
  starredSet,
  linkedItemIds,
  editableItemIds,
  onView,
  onEdit,
  onDelete,
  onFork,
  onShare,
  onToggleVisibility,
  onLinkToCampaign,
  openCampaignDialog,
  openCharacterDialog,
  handleToggleStar,
  openCollectionDialog,
}: UseHomebrewCardRendererProps) {
  // Pre-compute interaction capability
  const canInteract = useMemo(() => !!currentUserId, [currentUserId]);

  const resolveItemProps = useCallback(
    (item: HomebrewContent): HomebrewCardProps => {
      // Compute link handler based on available callbacks
      const linkHandler = onLinkToCampaign
        ? () => onLinkToCampaign(item)
        : currentUserId
          ? () => openCampaignDialog(item)
          : undefined;

      return {
        content: item,
        isOwner: item.ownerId === currentUserId,
        canEdit: editableItemIds?.has(item.id) ?? false,
        isStarred: starredSet.has(item.id),
        isLinkedToCampaign: linkedItemIds?.has(item.id) ?? false,
        onView: onView ? () => onView(item) : undefined,
        onEdit: onEdit ? () => onEdit(item) : undefined,
        onDelete: onDelete ? () => onDelete(item) : undefined,
        onFork: onFork ? () => onFork(item) : undefined,
        onShare: onShare ? () => onShare(item) : undefined,
        onToggleVisibility: onToggleVisibility
          ? () => onToggleVisibility(item)
          : undefined,
        onLinkToCampaign: linkHandler,
        onAddToCharacter: currentUserId
          ? () => openCharacterDialog(item)
          : undefined,
        onToggleStar: currentUserId ? () => handleToggleStar(item) : undefined,
        onAddToCollection: currentUserId
          ? () => openCollectionDialog(item)
          : undefined,
        canInteract,
      };
    },
    [
      currentUserId,
      starredSet,
      linkedItemIds,
      editableItemIds,
      onView,
      onEdit,
      onDelete,
      onFork,
      onShare,
      onToggleVisibility,
      onLinkToCampaign,
      openCampaignDialog,
      openCharacterDialog,
      handleToggleStar,
      openCollectionDialog,
      canInteract,
    ]
  );

  const renderCard = useCallback(
    (item: HomebrewContent) => <HomebrewCard {...resolveItemProps(item)} />,
    [resolveItemProps]
  );

  const renderRow = useCallback(
    (item: HomebrewContent) => <HomebrewListRow {...resolveItemProps(item)} />,
    [resolveItemProps]
  );

  return { renderCard, renderRow };
}
