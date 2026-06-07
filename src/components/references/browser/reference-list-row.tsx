import * as React from 'react';

interface ReferenceListRowProps<T> {
  item: T;
  isSelected: boolean;
  onSelect: (item: T) => void;
  renderListItem: (
    item: T,
    isSelected: boolean,
    onClick: () => void
  ) => React.ReactNode;
}

export const ReferenceListRow = React.memo(function ReferenceListRow<T>({
  item,
  isSelected,
  onSelect,
  renderListItem,
}: ReferenceListRowProps<T>) {
  const handleClick = React.useCallback(() => onSelect(item), [onSelect, item]);
  return <>{renderListItem(item, isSelected, handleClick)}</>;
}) as <T>(props: ReferenceListRowProps<T>) => React.ReactNode;
