/**
 * Stats heritage pickers — class + subclass pickers.
 *
 * `StatsCompactClassPicker` supports an optional subclass step.
 * `StatsCompactSubclassPicker` assumes a class is already chosen.
 */
import { HelpCircle } from 'lucide-react';
import { useCallback, useMemo, useState } from 'react';

import { buildStandardSelectionLenient } from '@/components/class-selector/use-class-selector-state';
import {
  ALL_CLASSES,
  type GameClass,
  type GameSubclass,
  getClassByName,
  getSubclassByName,
} from '@/lib/data/classes';
import { ClassIcons } from '@/lib/icons';
import type { ClassSelection } from '@/lib/schemas/class-selection';
import { CLASS_COLORS } from '@/lib/schemas/class-selection';

import {
  filterBySearch,
  HeritagePickChooseBar,
  HeritagePickToolbar,
  useHeritagePickDetail,
  useHeritagePickFrameOverride,
} from './stats-heritage-pick-flow';
import { HeritagePickCatalog } from './stats-heritage-pick-flow';
import {
  finalizeClassSelection,
  gameClassToReadProps,
  subclassToReadProps,
} from './stats-heritage-pickers-class-helpers';
import { HeritagePickTile } from './stats-heritage-pickers-tile';
import { HeritageReadPanel } from './stats-heritage-read-panel';

function SubclassDetailPanel({
  gameClass,
  subclass,
  currentLevel,
  unlockedSubclassFeatures,
}: {
  gameClass: GameClass;
  subclass: GameSubclass;
  currentLevel: number;
  unlockedSubclassFeatures?: Record<string, string[]>;
}) {
  return (
    <div className="heritage-pick-studio">
      <div className="heritage-pick-detail-body">
        <div className="heritage-pick-detail-scroll">
          <HeritageReadPanel
            {...subclassToReadProps(
              gameClass,
              subclass,
              currentLevel,
              unlockedSubclassFeatures
            )}
          />
        </div>
      </div>
    </div>
  );
}

function SubclassPickList({
  search,
  onSearchChange,
  filteredSubclasses,
  activeClass,
  selectedSubclass,
  onOpen,
}: {
  search: string;
  onSearchChange: (value: string) => void;
  filteredSubclasses: GameSubclass[];
  activeClass: GameClass;
  selectedSubclass: string | undefined;
  onOpen: (name: string) => void;
}) {
  return (
    <div className="heritage-pick-studio">
      <HeritagePickToolbar
        search={search}
        onSearchChange={onSearchChange}
        placeholder="Search subclasses…"
      />
      <div className="heritage-pick-list-scroll">
        <div className="heritage-pick-grid heritage-pick-grid-catalog heritage-pick-grid-fill">
          {filteredSubclasses.map(subclass => (
            <HeritagePickTile
              key={subclass.name}
              title={subclass.name}
              titleOnly
              selected={selectedSubclass === subclass.name}
              toneClass={CLASS_COLORS[activeClass.name]}
              onClick={() => onOpen(subclass.name)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function ClassDetailPanel({ gameClass }: { gameClass: GameClass }) {
  return (
    <div className="heritage-pick-studio">
      <div className="heritage-pick-detail-body">
        <div className="heritage-pick-detail-scroll">
          <HeritageReadPanel {...gameClassToReadProps(gameClass)} />
        </div>
      </div>
    </div>
  );
}

function ClassPickList({
  search,
  onSearchChange,
  filteredClasses,
  selectedClassName,
  onOpen,
}: {
  search: string;
  onSearchChange: (value: string) => void;
  filteredClasses: GameClass[];
  selectedClassName: string | undefined;
  onOpen: (name: string) => void;
}) {
  return (
    <div className="heritage-pick-studio">
      <HeritagePickToolbar
        search={search}
        onSearchChange={onSearchChange}
        placeholder="Search classes…"
      />
      <div className="heritage-pick-list-scroll">
        <div className="heritage-pick-grid heritage-pick-grid-class heritage-pick-grid-fill">
          {filteredClasses.map(gameClass => {
            const Icon = ClassIcons[gameClass.name] ?? HelpCircle;
            return (
              <HeritagePickTile
                key={gameClass.name}
                title={gameClass.name}
                hook={gameClass.domains?.slice(0, 2).join(' · ')}
                meta={[
                  `HP ${gameClass.startingHitPoints}`,
                  `Evasion ${gameClass.startingEvasion}`,
                  ...(gameClass.classFeatures?.slice(0, 1).map(f => f.name) ??
                    []),
                ]}
                selected={selectedClassName === gameClass.name}
                onClick={() => onOpen(gameClass.name)}
                icon={Icon}
                toneClass={CLASS_COLORS[gameClass.name]}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}

function useCommitClass({
  selection,
  onPick,
  currentLevel,
  unlockedSubclassFeatures,
}: {
  selection: ClassSelection | null;
  onPick: (selection: ClassSelection) => void;
  currentLevel: number;
  unlockedSubclassFeatures?: Record<string, string[]>;
}) {
  return useCallback(
    (gameClass: GameClass, subclass?: GameSubclass) => {
      const prevSub = selection?.classes?.find(
        p => p.className === gameClass.name
      )?.subclassName;
      const resolvedSubclass =
        subclass ??
        (prevSub && getSubclassByName(gameClass.name, prevSub)
          ? getSubclassByName(gameClass.name, prevSub)!
          : undefined);
      const subs = new Map<string, GameSubclass>();
      if (resolvedSubclass) subs.set(gameClass.name, resolvedSubclass);
      const base = buildStandardSelectionLenient([gameClass], subs, selection);
      if (!base) return;
      onPick(
        finalizeClassSelection(
          base,
          gameClass,
          resolvedSubclass,
          currentLevel,
          unlockedSubclassFeatures,
          selection
        )
      );
    },
    [currentLevel, onPick, selection, unlockedSubclassFeatures]
  );
}

function buildClassFrameOverride({
  detailTitle,
  subclassListClass,
  closeDetail,
  detailChooseLabel,
  handleDetailChoose,
  onBackFromSubclassList,
}: {
  detailTitle: string | undefined;
  subclassListClass: GameClass | null;
  closeDetail: () => void;
  detailChooseLabel: string;
  handleDetailChoose: () => void;
  onBackFromSubclassList: () => void;
}) {
  if (detailTitle) {
    return {
      title: detailTitle,
      onBack: closeDetail,
      footer: (
        <HeritagePickChooseBar
          label={detailChooseLabel}
          onClick={handleDetailChoose}
        />
      ),
    };
  }
  if (subclassListClass) {
    return {
      title: `Subclass · ${subclassListClass.name}`,
      onBack: onBackFromSubclassList,
    };
  }
  return null;
}

function useClassPickFlow({
  selection,
  onPick,
  requireSubclass,
  currentLevel,
  unlockedSubclassFeatures,
  detailId,
  closeDetail,
  onResetSearch,
}: {
  selection: ClassSelection | null;
  onPick: (selection: ClassSelection) => void;
  requireSubclass: boolean;
  currentLevel: number;
  unlockedSubclassFeatures?: Record<string, string[]>;
  detailId: string | null;
  closeDetail: () => void;
  onResetSearch: () => void;
}) {
  const [pickStep, setPickStep] = useState<'class' | 'subclass'>('class');
  const [pendingClass, setPendingClass] = useState<GameClass | null>(null);

  const activeClass = pickStep === 'subclass' ? pendingClass : null;

  const commitClass = useCommitClass({
    selection,
    onPick,
    currentLevel,
    unlockedSubclassFeatures,
  });

  const detailSubclass =
    pickStep === 'subclass' && activeClass && detailId
      ? activeClass.subclasses.find(s => s.name === detailId)
      : undefined;

  const detailClass =
    pickStep === 'class' && detailId
      ? ALL_CLASSES.find(c => c.name === detailId)
      : undefined;

  const inSubclassDetail = Boolean(detailSubclass && activeClass);
  const inClassDetail = Boolean(detailClass);

  const handleDetailChoose = useCallback(() => {
    if (inSubclassDetail && detailSubclass && activeClass) {
      commitClass(activeClass, detailSubclass);
      closeDetail();
      return;
    }
    if (!detailClass) return;
    if (requireSubclass) {
      setPendingClass(detailClass);
      setPickStep('subclass');
      onResetSearch();
      closeDetail();
      return;
    }
    commitClass(detailClass);
    closeDetail();
  }, [
    activeClass,
    closeDetail,
    commitClass,
    detailClass,
    detailSubclass,
    inSubclassDetail,
    onResetSearch,
    requireSubclass,
  ]);

  const detailChooseLabel = inSubclassDetail
    ? 'Choose subclass'
    : requireSubclass
      ? 'Choose class'
      : 'Choose';

  const handleBackFromSubclassList = useCallback(() => {
    setPickStep('class');
    setPendingClass(null);
    onResetSearch();
  }, [onResetSearch]);

  const detailTitle = inSubclassDetail
    ? detailSubclass?.name
    : inClassDetail
      ? detailClass?.name
      : undefined;
  const subclassListClass =
    !detailTitle && pickStep === 'subclass' && activeClass && !detailId
      ? activeClass
      : null;

  const frameOverride = useMemo(
    () =>
      buildClassFrameOverride({
        detailTitle,
        subclassListClass,
        closeDetail,
        detailChooseLabel,
        handleDetailChoose,
        onBackFromSubclassList: handleBackFromSubclassList,
      }),
    [
      closeDetail,
      detailChooseLabel,
      detailTitle,
      handleBackFromSubclassList,
      handleDetailChoose,
      subclassListClass,
    ]
  );

  return {
    pickStep,
    activeClass,
    detailSubclass,
    detailClass,
    inSubclassDetail,
    inClassDetail,
    frameOverride,
  };
}

export function StatsCompactClassPicker({
  selection,
  onPick,
  requireSubclass = false,
  currentLevel = 1,
  unlockedSubclassFeatures,
}: {
  selection: ClassSelection | null;
  onPick: (selection: ClassSelection) => void;
  requireSubclass?: boolean;
  currentLevel?: number;
  unlockedSubclassFeatures?: Record<string, string[]>;
}) {
  const [search, setSearch] = useState('');
  const { detailId, openDetail, closeDetail } = useHeritagePickDetail();

  const selectedClassName = selection?.className?.split(' / ')[0];
  const selectedSubclass =
    selection?.classes?.[0]?.subclassName ??
    selection?.subclassName?.split(' / ')[0];

  const resetSearch = useCallback(() => setSearch(''), []);

  const {
    pickStep,
    activeClass,
    detailSubclass,
    detailClass,
    inSubclassDetail,
    inClassDetail,
    frameOverride,
  } = useClassPickFlow({
    selection,
    onPick,
    requireSubclass,
    currentLevel,
    unlockedSubclassFeatures,
    detailId,
    closeDetail,
    onResetSearch: resetSearch,
  });

  const filteredClasses = useMemo(
    () =>
      filterBySearch(
        ALL_CLASSES,
        search,
        c =>
          `${c.name} ${c.description} ${c.domains?.join(' ') ?? ''} ${c.classFeatures?.map(f => f.name).join(' ') ?? ''}`
      ),
    [search]
  );

  const filteredSubclasses = useMemo(() => {
    if (!activeClass) return [];
    return filterBySearch(
      [...activeClass.subclasses],
      search,
      s =>
        `${s.name} ${s.description} ${s.features?.map(f => f.name).join(' ') ?? ''}`
    );
  }, [activeClass, search]);

  useHeritagePickFrameOverride(frameOverride);

  if (inSubclassDetail && detailSubclass && activeClass) {
    return (
      <SubclassDetailPanel
        gameClass={activeClass}
        subclass={detailSubclass}
        currentLevel={currentLevel}
        unlockedSubclassFeatures={unlockedSubclassFeatures}
      />
    );
  }

  if (pickStep === 'subclass' && activeClass) {
    return (
      <SubclassPickList
        search={search}
        onSearchChange={setSearch}
        filteredSubclasses={filteredSubclasses}
        activeClass={activeClass}
        selectedSubclass={selectedSubclass}
        onOpen={openDetail}
      />
    );
  }

  if (inClassDetail && detailClass) {
    return <ClassDetailPanel gameClass={detailClass} />;
  }

  return (
    <ClassPickList
      search={search}
      onSearchChange={setSearch}
      filteredClasses={filteredClasses}
      selectedClassName={selectedClassName}
      onOpen={openDetail}
    />
  );
}

export function StatsCompactSubclassPicker({
  selection,
  onPick,
  currentLevel = 1,
  unlockedSubclassFeatures,
}: {
  selection: ClassSelection | null;
  onPick: (selection: ClassSelection) => void;
  currentLevel?: number;
  unlockedSubclassFeatures?: Record<string, string[]>;
}) {
  const className =
    selection?.classes?.[0]?.className ?? selection?.className?.split(' / ')[0];
  const gameClass = className ? getClassByName(className) : undefined;
  const selectedSubclass =
    selection?.classes?.[0]?.subclassName ??
    selection?.subclassName?.split(' / ')[0];

  const commitSubclass = useCallback(
    (subclass: GameSubclass) => {
      if (!gameClass) return;
      const subs = new Map<string, GameSubclass>([[gameClass.name, subclass]]);
      const base = buildStandardSelectionLenient([gameClass], subs, selection);
      if (!base) return;
      onPick(
        finalizeClassSelection(
          base,
          gameClass,
          subclass,
          currentLevel,
          unlockedSubclassFeatures,
          selection
        )
      );
    },
    [currentLevel, gameClass, onPick, selection, unlockedSubclassFeatures]
  );

  if (!gameClass) {
    return (
      <p className="stats-heritage-empty">
        Pick a class first, then choose a subclass here.
      </p>
    );
  }

  return (
    <HeritagePickCatalog
      items={gameClass.subclasses}
      searchPlaceholder="Search subclasses…"
      getSearchText={subclass =>
        `${subclass.name} ${subclass.description} ${subclass.features?.map(f => f.name).join(' ') ?? ''}`
      }
      chooseLabel="Choose subclass"
      isSelected={subclass => selectedSubclass === subclass.name}
      onChooseItem={commitSubclass}
      listHeader={
        <p className="heritage-pick-context">
          Subclasses for <strong>{gameClass.name}</strong>
        </p>
      }
      renderDetail={subclass => (
        <HeritageReadPanel
          {...subclassToReadProps(
            gameClass,
            subclass,
            currentLevel,
            unlockedSubclassFeatures
          )}
        />
      )}
      renderTile={(subclass, { selected, onOpen }) => (
        <HeritagePickTile
          key={subclass.name}
          title={subclass.name}
          titleOnly
          selected={selected}
          toneClass={CLASS_COLORS[gameClass.name]}
          onClick={onOpen}
        />
      )}
    />
  );
}
