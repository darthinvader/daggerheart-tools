import { Search } from 'lucide-react';

import { GmEmptyState } from '@/components/gm/gm-surface';
import type { HomebrewContent } from '@/lib/schemas/homebrew';

import { HomebrewFormDialog } from './homebrew-form-dialog';
import type { GroupConfig } from './homebrew-list-config';
import { OfficialItemCard } from './official-content-browser-cards';
import { OfficialViewDialog } from './official-content-browser-dialog';
import {
  GroupedContentGrid,
  ResultsCountSection,
} from './official-content-browser-sections';
import type {
  OfficialContentType,
  OfficialItem,
} from './use-official-content-filter';

export function OfficialResults({
  icon: Icon,
  iconColor,
  count,
  label,
  hasActiveFilters,
  orderedGroups,
  groupedItems,
  onViewItem,
  onForkItem,
}: {
  icon: typeof Search;
  iconColor: string;
  count: number;
  label: string;
  hasActiveFilters: boolean;
  orderedGroups: GroupConfig[];
  groupedItems: Map<string, OfficialItem[]>;
  onViewItem: (item: OfficialItem) => void;
  onForkItem: (item: OfficialItem) => void;
}) {
  return (
    <>
      <ResultsCountSection
        Icon={Icon}
        iconColor={iconColor}
        count={count}
        label={label}
        hasActiveFilters={hasActiveFilters}
      />

      {count === 0 ? (
        <GmEmptyState
          icon={Search}
          title={`No ${label} found`}
          description="Try clearing the search or filters."
        />
      ) : (
        <GroupedContentGrid
          orderedGroups={orderedGroups}
          groupedItems={groupedItems}
          onViewItem={onViewItem}
          onForkItem={onForkItem}
          renderCard={(item, onView, onFork) => (
            <OfficialItemCard
              key={item.id}
              item={item}
              onView={onView}
              onFork={onFork}
            />
          )}
        />
      )}
    </>
  );
}

export function OfficialBrowserDialogs({
  viewingItem,
  isViewOpen,
  onViewOpenChange,
  onViewDialogFork,
  forkContentType,
  forkDialogInitialData,
  isForkOpen,
  onForkOpenChange,
  onForkSubmit,
  isSubmitting,
}: {
  viewingItem: OfficialItem | null;
  isViewOpen: boolean;
  onViewOpenChange: (open: boolean) => void;
  onViewDialogFork: () => void;
  forkContentType: OfficialContentType | undefined;
  forkDialogInitialData: HomebrewContent | null;
  isForkOpen: boolean;
  onForkOpenChange: (open: boolean) => void;
  onForkSubmit: (data: {
    content: unknown;
    visibility: HomebrewContent['visibility'];
  }) => Promise<void>;
  isSubmitting: boolean;
}) {
  return (
    <>
      <OfficialViewDialog
        item={viewingItem}
        open={isViewOpen}
        onOpenChange={onViewOpenChange}
        onFork={onViewDialogFork}
      />

      {forkContentType && forkDialogInitialData && (
        <HomebrewFormDialog
          open={isForkOpen}
          onOpenChange={onForkOpenChange}
          contentType={forkContentType}
          initialData={forkDialogInitialData}
          onSubmit={onForkSubmit}
          isSubmitting={isSubmitting}
        />
      )}
    </>
  );
}
