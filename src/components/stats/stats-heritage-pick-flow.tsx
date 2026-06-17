import { Check } from 'lucide-react';
import {
  createContext,
  Fragment,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

import { GearBazaarFocusFrame } from '@/components/shared/gear-bazaar';
import { GearBazaarSearchField } from '@/components/shared/gear-bazaar/gear-bazaar-catalog-parts';

export function filterBySearch<T>(
  items: readonly T[],
  search: string,
  getText: (item: T) => string
): T[] {
  const term = search.trim().toLowerCase();
  if (!term) return [...items];
  return items.filter(item => getText(item).toLowerCase().includes(term));
}

export function useHeritagePickDetail() {
  const [detailId, setDetailId] = useState<string | null>(null);

  const openDetail = useCallback((id: string) => {
    setDetailId(id);
  }, []);

  const closeDetail = useCallback(() => {
    setDetailId(null);
  }, []);

  return { detailId, openDetail, closeDetail };
}

type HeritagePickFrameConfig = {
  title: string;
  onBack: () => void;
  footer?: ReactNode;
};

type HeritagePickFrameContextValue = {
  setFrameOverride: (config: HeritagePickFrameConfig | null) => void;
};

const HeritagePickFrameContext =
  createContext<HeritagePickFrameContextValue | null>(null);

const HERITAGE_PICK_ICON = (
  <span className="gear-bazaar-focus-icon-inner bg-violet-500/15 text-violet-400">
    ✦
  </span>
);

export function HeritagePickFrameProvider({
  title,
  ariaLabel,
  onClose,
  footer,
  children,
}: {
  title: string;
  ariaLabel: string;
  onClose: () => void;
  footer?: ReactNode;
  children: ReactNode;
}) {
  const [override, setOverride] = useState<HeritagePickFrameConfig | null>(
    null
  );

  const setFrameOverride = useCallback(
    (config: HeritagePickFrameConfig | null) => {
      setOverride(config);
    },
    []
  );

  const activeTitle = override?.title ?? title;
  const activeBack = override?.onBack ?? onClose;
  const activeFooter = override?.footer ?? footer ?? null;

  return (
    <HeritagePickFrameContext.Provider value={{ setFrameOverride }}>
      <GearBazaarFocusFrame
        title={activeTitle}
        ariaLabel={ariaLabel}
        icon={HERITAGE_PICK_ICON}
        onClose={activeBack}
        footer={activeFooter}
      >
        <div className="stats-heritage-inline-body heritage-pick-shell">
          {children}
        </div>
      </GearBazaarFocusFrame>
    </HeritagePickFrameContext.Provider>
  );
}

export function useHeritagePickFrameOverride(
  config: HeritagePickFrameConfig | null
) {
  const ctx = useContext(HeritagePickFrameContext);

  useEffect(() => {
    if (!ctx) return;
    ctx.setFrameOverride(config);
    return () => ctx.setFrameOverride(null);
  }, [ctx, config?.title, config?.footer, config?.onBack]);
}

export function HeritagePickChooseBar({
  label = 'Choose',
  disabled,
  onClick,
}: {
  label?: string;
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      className="heritage-pick-choose-bar"
      disabled={disabled}
      onClick={onClick}
    >
      <Check className="size-3.5" aria-hidden />
      {label}
    </button>
  );
}

export function useHeritagePickDetailFrame({
  detailTitle,
  onBackToList,
  onChoose,
  chooseLabel = 'Choose',
  chooseDisabled,
  isDetail,
}: {
  detailTitle: string;
  onBackToList: () => void;
  onChoose: () => void;
  chooseLabel?: string;
  chooseDisabled?: boolean;
  isDetail: boolean;
}) {
  const frameConfig = useMemo<HeritagePickFrameConfig | null>(() => {
    if (!isDetail) return null;
    return {
      title: detailTitle,
      onBack: onBackToList,
      footer: (
        <HeritagePickChooseBar
          label={chooseLabel}
          disabled={chooseDisabled}
          onClick={onChoose}
        />
      ),
    };
  }, [
    chooseDisabled,
    chooseLabel,
    detailTitle,
    isDetail,
    onBackToList,
    onChoose,
  ]);

  useHeritagePickFrameOverride(frameConfig);
}

export function HeritagePickToolbar({
  search,
  onSearchChange,
  placeholder,
  trailing,
}: {
  search: string;
  onSearchChange: (value: string) => void;
  placeholder: string;
  trailing?: ReactNode;
}) {
  return (
    <div className="heritage-pick-toolbar" role="search">
      <div className="heritage-pick-search">
        <GearBazaarSearchField
          value={search}
          onChange={onSearchChange}
          placeholder={placeholder}
          aria-label={placeholder}
        />
      </div>
      {trailing}
    </div>
  );
}

export function HeritagePickCatalog<T extends { name: string }>({
  items,
  searchPlaceholder,
  getSearchText,
  onChooseItem,
  chooseLabel = 'Choose',
  getChooseLabel,
  getChooseDisabled,
  renderDetail,
  listHeader,
  listFooter,
  toolbarTrailing,
  listGridClassName = 'heritage-pick-grid heritage-pick-grid-catalog heritage-pick-grid-fill',
  isSelected,
  renderTile,
}: {
  items: readonly T[];
  searchPlaceholder: string;
  getSearchText: (item: T) => string;
  onChooseItem: (item: T) => void;
  chooseLabel?: string;
  getChooseLabel?: (item: T) => string;
  getChooseDisabled?: (item: T) => boolean;
  renderDetail: (item: T) => ReactNode;
  listHeader?: ReactNode;
  listFooter?: ReactNode;
  toolbarTrailing?: ReactNode;
  listGridClassName?: string;
  isSelected?: (item: T) => boolean;
  renderTile: (
    item: T,
    props: { selected: boolean; onOpen: () => void }
  ) => ReactNode;
}) {
  const [search, setSearch] = useState('');
  const { detailId, openDetail, closeDetail } = useHeritagePickDetail();

  const filtered = useMemo(
    () => filterBySearch(items, search, getSearchText),
    [getSearchText, items, search]
  );

  const detailItem = detailId
    ? items.find(item => item.name === detailId)
    : undefined;
  const inDetail = Boolean(detailItem);

  const handleDetailChoose = useCallback(() => {
    if (!detailItem) return;
    onChooseItem(detailItem);
    closeDetail();
  }, [closeDetail, detailItem, onChooseItem]);

  useHeritagePickDetailFrame({
    detailTitle: detailItem?.name ?? '',
    onBackToList: closeDetail,
    onChoose: handleDetailChoose,
    chooseLabel: detailItem
      ? (getChooseLabel?.(detailItem) ?? chooseLabel)
      : chooseLabel,
    chooseDisabled: detailItem ? getChooseDisabled?.(detailItem) : false,
    isDetail: inDetail,
  });

  if (inDetail && detailItem) {
    return (
      <div className="heritage-pick-studio">
        <div className="heritage-pick-detail-body">
          <div className="heritage-pick-detail-scroll">
            {renderDetail(detailItem)}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="heritage-pick-studio">
      {listHeader}
      <HeritagePickToolbar
        search={search}
        onSearchChange={setSearch}
        placeholder={searchPlaceholder}
        trailing={toolbarTrailing}
      />
      <div className="heritage-pick-list-scroll">
        <div className={listGridClassName}>
          {filtered.map(item => (
            <Fragment key={item.name}>
              {renderTile(item, {
                selected: isSelected?.(item) ?? false,
                onOpen: () => openDetail(item.name),
              })}
            </Fragment>
          ))}
        </div>
      </div>
      {listFooter}
    </div>
  );
}
