import { type LucideIcon, X } from 'lucide-react';
import { HelpCircle } from 'lucide-react';
import { type ReactNode, useCallback, useMemo, useState } from 'react';
import type { ClassDetailsData } from '@/components/class-selector/class-details/types';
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
import type {
  AncestrySelection,
  CommunitySelection,
} from '@/lib/schemas/identity';
import {
  ANCESTRIES,
  COMMUNITIES,
  createMixedAncestry,
} from '@/lib/schemas/identity';
import { cn } from '@/lib/utils';

import {
  ancestryToReadProps,
  classDetailsToStats,
  communityToReadProps,
  subclassFeaturesToReadFeatures,
} from './stats-heritage-mappers';
import {
  filterBySearch,
  HeritagePickCatalog,
  HeritagePickChooseBar,
  HeritagePickToolbar,
  useHeritagePickDetail,
  useHeritagePickDetailFrame,
  useHeritagePickFrameOverride,
} from './stats-heritage-pick-flow';
import { HeritageReadPanel } from './stats-heritage-read-panel';
import {
  buildSubclassUnlockState,
  mergeSubclassDisabledDefaults,
  subclassFeatureBadges,
} from './stats-heritage-read-utils';

export function HeritagePickTile({
  title,
  hook,
  meta = [],
  selected,
  onClick,
  icon: Icon,
  toneClass,
  titleOnly = false,
  slotRole,
  slotRoleLabel,
  trailing,
}: {
  title: string;
  hook?: string;
  meta?: string[];
  selected?: boolean;
  /** Mixed ancestry: which slot this tile fills (shown as P / S badge). */
  slotRole?: 'primary' | 'secondary';
  /** Override P/S badge text (e.g. Active / Vault on domain cards). */
  slotRoleLabel?: string;
  /** Optional trailing content (e.g. cost badges). */
  trailing?: ReactNode;
  onClick: () => void;
  icon?: LucideIcon;
  toneClass?: string;
  /** Name-only tile — details live in the preview panel (ancestry/community/subclass). */
  titleOnly?: boolean;
}) {
  const TileIcon = Icon ?? HelpCircle;

  return (
    <button
      type="button"
      className={cn(
        'heritage-pick-tile',
        titleOnly && 'heritage-pick-tile-title-only',
        selected && 'heritage-pick-tile-selected'
      )}
      aria-pressed={selected}
      onClick={onClick}
    >
      {Icon ? (
        <span className={cn('heritage-pick-tile-icon', toneClass)} aria-hidden>
          <TileIcon className="size-3.5" />
        </span>
      ) : null}
      <span className="heritage-pick-tile-copy">
        <span className="heritage-pick-tile-title-row">
          <span className="heritage-pick-tile-title">{title}</span>
          {slotRole ? (
            <span
              className={cn(
                'heritage-pick-tile-slot-tag',
                slotRoleLabel && 'heritage-pick-tile-slot-tag-wide',
                slotRole === 'primary'
                  ? 'heritage-pick-tile-slot-tag-primary'
                  : 'heritage-pick-tile-slot-tag-secondary'
              )}
              aria-label={
                slotRoleLabel ??
                (slotRole === 'primary' ? 'Primary slot' : 'Secondary slot')
              }
            >
              {slotRoleLabel ?? (slotRole === 'primary' ? 'P' : 'S')}
            </span>
          ) : null}
        </span>
        {!titleOnly && hook ? (
          <span className="heritage-pick-tile-hook">{hook}</span>
        ) : null}
        {!titleOnly && meta.length > 0 ? (
          <span className="heritage-pick-tile-meta">{meta.join(' · ')}</span>
        ) : null}
      </span>
      {trailing ? (
        <span className="heritage-pick-tile-trailing">{trailing}</span>
      ) : null}
    </button>
  );
}

function HeritageModeChip({
  label,
  active,
  onClick,
}: {
  label: string;
  active?: boolean;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      className={cn('heritage-pick-advanced-chip', active && 'is-active')}
      onClick={onClick}
      aria-pressed={active}
    >
      {label}
    </button>
  );
}

function mixedAncestryMixName(primary: string, secondary: string): string {
  return `${primary}-${secondary} Mix`;
}

function getMixedTileSlotRole(
  ancestryName: string,
  primaryName: string | null,
  secondaryName: string | null
): 'primary' | 'secondary' | undefined {
  if (primaryName === ancestryName) return 'primary';
  if (secondaryName === ancestryName) return 'secondary';
  return undefined;
}

function MixedSlotClear({
  label,
  onClear,
}: {
  label: string;
  onClear: () => void;
}) {
  return (
    <span
      role="button"
      tabIndex={0}
      className="heritage-pick-mixed-clear"
      aria-label={label}
      onClick={event => {
        event.stopPropagation();
        onClear();
      }}
      onKeyDown={event => {
        if (event.key !== 'Enter' && event.key !== ' ') return;
        event.preventDefault();
        event.stopPropagation();
        onClear();
      }}
    >
      <X className="size-3" aria-hidden />
    </span>
  );
}

function HeritageMixedSlotBar({
  activeSlot,
  primaryName,
  secondaryName,
  onSlotChange,
  onClearSlot,
}: {
  activeSlot: 'primary' | 'secondary';
  primaryName: string | null;
  secondaryName: string | null;
  onSlotChange: (slot: 'primary' | 'secondary') => void;
  onClearSlot: (slot: 'primary' | 'secondary') => void;
}) {
  const sameParent =
    primaryName && secondaryName && primaryName === secondaryName;
  const slots = [
    {
      id: 'primary' as const,
      label: 'Primary',
      value: primaryName,
      toneClass: 'heritage-pick-mixed-slot-primary',
    },
    {
      id: 'secondary' as const,
      label: 'Secondary',
      value: secondaryName,
      toneClass: 'heritage-pick-mixed-slot-secondary',
    },
  ];

  return (
    <div className="heritage-pick-mixed-bar flex flex-col gap-1">
      <div className="flex flex-wrap items-stretch gap-1.5">
        {slots.map(slot => (
          <button
            key={slot.id}
            type="button"
            className={cn(
              'heritage-pick-mixed-slot flex min-w-0 flex-1 flex-col gap-0.5 text-left',
              slot.toneClass,
              activeSlot === slot.id && 'is-active'
            )}
            aria-pressed={activeSlot === slot.id}
            onClick={() => onSlotChange(slot.id)}
          >
            <span className="heritage-pick-mixed-slot-head">
              <span className="heritage-pick-mixed-slot-label">
                {slot.label}
              </span>
              {slot.value ? (
                <MixedSlotClear
                  label={`Clear ${slot.label.toLowerCase()} ancestry`}
                  onClear={() => onClearSlot(slot.id)}
                />
              ) : null}
            </span>
            <span className="heritage-pick-mixed-slot-value truncate">
              {slot.value ?? 'Pick ancestry'}
            </span>
          </button>
        ))}
      </div>
      <p className="heritage-pick-mixed-hint">
        Select a slot, then tap an ancestry. Tap a filled tile again to clear.
      </p>
      {sameParent ? (
        <p className="heritage-pick-mixed-warn">
          Choose two different ancestries — one feature each.
        </p>
      ) : null}
    </div>
  );
}

export function ancestryPickerResetKey(
  value: AncestrySelection | null
): string {
  if (value?.mode === 'mixed') {
    return `mixed:${value.mixedAncestry.parentAncestries.join('\0')}`;
  }
  if (value?.mode === 'standard') {
    return `standard:${value.ancestry?.name ?? ''}`;
  }
  return 'empty';
}

export function StatsCompactAncestryPicker({
  value,
  onPick,
}: {
  value: AncestrySelection | null;
  onPick: (selection: AncestrySelection) => void;
}) {
  const [search, setSearch] = useState('');
  const [pickMode, setPickMode] = useState<'standard' | 'mixed'>(
    value?.mode === 'mixed' ? 'mixed' : 'standard'
  );
  const [mixedSlot, setMixedSlot] = useState<'primary' | 'secondary'>(
    'primary'
  );
  const [primaryParent, setPrimaryParent] = useState<string | null>(
    value?.mode === 'mixed'
      ? (value.mixedAncestry.parentAncestries[0] ?? null)
      : null
  );
  const [secondaryParent, setSecondaryParent] = useState<string | null>(
    value?.mode === 'mixed'
      ? (value.mixedAncestry.parentAncestries[1] ?? null)
      : null
  );

  const { detailId, openDetail, closeDetail } = useHeritagePickDetail();

  const selectedName =
    value?.mode === 'standard' ? value.ancestry?.name : undefined;

  const filtered = useMemo(
    () =>
      filterBySearch(
        ANCESTRIES,
        search,
        a =>
          `${a.name} ${a.primaryFeature.name} ${a.secondaryFeature.name} ${a.description}`
      ),
    [search]
  );

  const mixedPreview = useMemo(() => {
    if (!primaryParent || !secondaryParent) return null;
    if (primaryParent === secondaryParent) return null;
    return createMixedAncestry(
      mixedAncestryMixName(primaryParent, secondaryParent),
      primaryParent,
      secondaryParent
    );
  }, [primaryParent, secondaryParent]);

  const applyMixedDraft = (
    nextPrimary: string | null,
    nextSecondary: string | null
  ) => {
    setPrimaryParent(nextPrimary);
    setSecondaryParent(nextSecondary);
  };

  const assignMixedSlot = (ancestryName: string) => {
    const nextPrimary = mixedSlot === 'primary' ? ancestryName : primaryParent;
    const nextSecondary =
      mixedSlot === 'secondary' ? ancestryName : secondaryParent;
    applyMixedDraft(nextPrimary, nextSecondary);
    if (mixedSlot === 'primary' && !secondaryParent) {
      setMixedSlot('secondary');
    }
  };

  const confirmMixedMix = () => {
    if (
      !primaryParent ||
      !secondaryParent ||
      primaryParent === secondaryParent
    ) {
      return;
    }
    const mixed = createMixedAncestry(
      mixedAncestryMixName(primaryParent, secondaryParent),
      primaryParent,
      secondaryParent
    );
    if (!mixed) return;
    onPick({
      mode: 'mixed',
      mixedAncestry: mixed,
      disabledFeatures:
        value?.mode === 'mixed' ? value.disabledFeatures : undefined,
    });
  };

  const handleClearMixedSlot = (slot: 'primary' | 'secondary') => {
    if (slot === 'primary') {
      applyMixedDraft(null, secondaryParent);
      setMixedSlot('primary');
      return;
    }
    applyMixedDraft(primaryParent, null);
    setMixedSlot('secondary');
  };

  const handleMixedTileOpen = (ancestryName: string) => {
    if (ancestryName === primaryParent && mixedSlot !== 'primary') {
      setMixedSlot('primary');
      return;
    }
    if (ancestryName === secondaryParent && mixedSlot !== 'secondary') {
      setMixedSlot('secondary');
      return;
    }
    openDetail(ancestryName);
  };

  const detailAncestry = detailId
    ? ANCESTRIES.find(a => a.name === detailId)
    : undefined;
  const inDetail = Boolean(detailAncestry);

  const handleStandardDetailChoose = useCallback(() => {
    if (!detailAncestry) return;
    onPick({ mode: 'standard', ancestry: detailAncestry });
    closeDetail();
  }, [closeDetail, detailAncestry, onPick]);

  const handleMixedDetailChoose = useCallback(() => {
    if (!detailAncestry) return;
    assignMixedSlot(detailAncestry.name);
    closeDetail();
  }, [closeDetail, detailAncestry]);

  useHeritagePickDetailFrame({
    detailTitle: detailAncestry?.name ?? '',
    onBackToList: closeDetail,
    onChoose:
      pickMode === 'mixed'
        ? handleMixedDetailChoose
        : handleStandardDetailChoose,
    chooseLabel:
      pickMode === 'mixed'
        ? mixedSlot === 'primary'
          ? 'Choose as primary'
          : 'Choose as secondary'
        : 'Choose',
    isDetail: inDetail,
  });

  const modeChips = (
    <>
      <HeritageModeChip
        label="Standard"
        active={pickMode === 'standard'}
        onClick={() => setPickMode('standard')}
      />
      <HeritageModeChip
        label="Mixed"
        active={pickMode === 'mixed'}
        onClick={() => {
          if (pickMode !== 'mixed') {
            if (value?.mode === 'standard') {
              setPrimaryParent(value.ancestry.name);
              setSecondaryParent(null);
              setMixedSlot('secondary');
            }
            setPickMode('mixed');
          }
        }}
      />
    </>
  );

  if (inDetail && detailAncestry) {
    return (
      <div className="heritage-pick-studio">
        <div className="heritage-pick-detail-body">
          <div className="heritage-pick-detail-scroll">
            <HeritageReadPanel
              {...ancestryToReadProps({
                mode: 'standard',
                ancestry: detailAncestry,
              })}
            />
          </div>
        </div>
      </div>
    );
  }

  const isMixed = pickMode === 'mixed';

  return (
    <div className="heritage-pick-studio">
      <HeritagePickToolbar
        search={search}
        onSearchChange={setSearch}
        placeholder="Search ancestries…"
        trailing={modeChips}
      />
      {isMixed ? (
        <HeritageMixedSlotBar
          activeSlot={mixedSlot}
          primaryName={primaryParent}
          secondaryName={secondaryParent}
          onSlotChange={setMixedSlot}
          onClearSlot={handleClearMixedSlot}
        />
      ) : null}
      <div className="heritage-pick-list-scroll">
        <div className="heritage-pick-grid heritage-pick-grid-catalog heritage-pick-grid-fill">
          {filtered.map(ancestry => (
            <HeritagePickTile
              key={ancestry.name}
              title={ancestry.name}
              titleOnly
              selected={
                isMixed
                  ? ancestry.name === primaryParent ||
                    ancestry.name === secondaryParent
                  : selectedName === ancestry.name
              }
              slotRole={
                isMixed
                  ? getMixedTileSlotRole(
                      ancestry.name,
                      primaryParent,
                      secondaryParent
                    )
                  : undefined
              }
              onClick={() =>
                isMixed
                  ? handleMixedTileOpen(ancestry.name)
                  : openDetail(ancestry.name)
              }
            />
          ))}
        </div>
      </div>
      {isMixed && mixedPreview ? (
        <footer className="heritage-pick-list-footer">
          <HeritagePickChooseBar
            label={`Choose ${mixedPreview.name}`}
            onClick={confirmMixedMix}
          />
        </footer>
      ) : null}
    </div>
  );
}

export function StatsCompactCommunityPicker({
  value,
  onPick,
}: {
  value: CommunitySelection | null;
  onPick: (selection: CommunitySelection) => void;
}) {
  const selectedName =
    value?.mode === 'standard' ? value.community?.name : undefined;

  return (
    <HeritagePickCatalog
      items={COMMUNITIES}
      searchPlaceholder="Search communities…"
      getSearchText={community =>
        `${community.name} ${community.feature.name} ${community.description} ${community.commonTraits.join(' ')}`
      }
      isSelected={community => selectedName === community.name}
      onChooseItem={community => onPick({ mode: 'standard', community })}
      renderDetail={community => (
        <HeritageReadPanel
          {...communityToReadProps({
            mode: 'standard',
            community,
          })}
        />
      )}
      renderTile={(community, { selected, onOpen }) => (
        <HeritagePickTile
          key={community.name}
          title={community.name}
          titleOnly
          selected={selected}
          onClick={onOpen}
        />
      )}
    />
  );
}

function classDetailsDataToReadProps(
  data: ClassDetailsData
): Parameters<typeof HeritageReadPanel>[0] {
  return {
    hero: data.className,
    badges: data.domains,
    stats: classDetailsToStats(data),
    blurb: data.description,
    features: [
      ...(data.classFeatures?.map(f => ({
        label: 'Class feature',
        name: f.name,
        description: f.description,
        tone: 'primary' as const,
      })) ?? []),
      ...(data.hopeFeature
        ? [
            {
              label: `Hope · ${data.hopeFeature.hopeCost}`,
              name: data.hopeFeature.name,
              description: data.hopeFeature.description,
              tone: 'community' as const,
            },
          ]
        : []),
    ],
  };
}

function gameClassToReadProps(
  gameClass: GameClass
): Parameters<typeof HeritageReadPanel>[0] {
  return classDetailsDataToReadProps({
    className: gameClass.name,
    subclassName: '',
    domains: gameClass.domains ? [...gameClass.domains] : undefined,
    description: gameClass.description,
    classFeatures: gameClass.classFeatures,
    hopeFeature: gameClass.hopeFeature,
    startingHitPoints: gameClass.startingHitPoints,
    startingEvasion: gameClass.startingEvasion,
  });
}

function subclassToReadProps(
  gameClass: GameClass,
  subclass: GameSubclass,
  currentLevel = 1,
  unlockedSubclassFeatures?: Record<string, string[]>
): Parameters<typeof HeritageReadPanel>[0] {
  const unlockState = buildSubclassUnlockState(unlockedSubclassFeatures);
  const previewDisabled = mergeSubclassDisabledDefaults(
    gameClass.name,
    subclass,
    currentLevel,
    unlockedSubclassFeatures,
    undefined,
    []
  );
  return {
    hero: subclass.name,
    subtitle: gameClass.name,
    badges:
      subclass.features && subclass.features.length > 0
        ? subclassFeatureBadges(subclass.features)
        : undefined,
    blurb: subclass.description,
    features: subclassFeaturesToReadFeatures(
      gameClass.name,
      subclass.features ?? [],
      previewDisabled,
      undefined,
      unlockState,
      currentLevel
    ),
  };
}

function finalizeClassSelection(
  base: ClassSelection,
  gameClass: GameClass,
  subclass: GameSubclass | undefined,
  currentLevel: number,
  unlockedSubclassFeatures: Record<string, string[]> | undefined,
  previousSelection: ClassSelection | null
): ClassSelection {
  if (!subclass) return base;
  const previousSubclassName =
    previousSelection?.classes?.find(p => p.className === gameClass.name)
      ?.subclassName ?? previousSelection?.subclassName?.split(' / ')[0];
  const previousSubclass = previousSubclassName
    ? getSubclassByName(gameClass.name, previousSubclassName)
    : undefined;
  const previousFeatureNames =
    previousSubclass?.features?.map(f => f.name) ?? [];

  return {
    ...base,
    disabledFeatures: mergeSubclassDisabledDefaults(
      gameClass.name,
      subclass,
      currentLevel,
      unlockedSubclassFeatures,
      previousSelection?.disabledFeatures,
      previousFeatureNames
    ),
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
  const [pickStep, setPickStep] = useState<'class' | 'subclass'>('class');
  const [pendingClass, setPendingClass] = useState<GameClass | null>(null);
  const { detailId, openDetail, closeDetail } = useHeritagePickDetail();

  const selectedClassName = selection?.className?.split(' / ')[0];
  const selectedSubclass =
    selection?.classes?.[0]?.subclassName ??
    selection?.subclassName?.split(' / ')[0];

  const commitClass = useCallback(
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

  const activeClass = pickStep === 'subclass' ? pendingClass : null;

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
      setSearch('');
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
    requireSubclass,
  ]);

  const detailChooseLabel = inSubclassDetail
    ? 'Choose subclass'
    : requireSubclass
      ? 'Choose class'
      : 'Choose';

  const classPickerFrameOverride = useMemo(() => {
    const detailTitle = inSubclassDetail
      ? detailSubclass?.name
      : inClassDetail
        ? detailClass?.name
        : undefined;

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
    if (pickStep === 'subclass' && activeClass && !detailId) {
      return {
        title: `Subclass · ${activeClass.name}`,
        onBack: () => {
          setPickStep('class');
          setPendingClass(null);
          setSearch('');
        },
      };
    }
    return null;
  }, [
    activeClass,
    closeDetail,
    detailChooseLabel,
    detailClass?.name,
    detailId,
    detailSubclass?.name,
    handleDetailChoose,
    inClassDetail,
    inSubclassDetail,
    pickStep,
  ]);

  useHeritagePickFrameOverride(classPickerFrameOverride);

  if (inSubclassDetail && detailSubclass && activeClass) {
    return (
      <div className="heritage-pick-studio">
        <div className="heritage-pick-detail-body">
          <div className="heritage-pick-detail-scroll">
            <HeritageReadPanel
              {...subclassToReadProps(
                activeClass,
                detailSubclass,
                currentLevel,
                unlockedSubclassFeatures
              )}
            />
          </div>
        </div>
      </div>
    );
  }

  if (pickStep === 'subclass' && activeClass) {
    return (
      <div className="heritage-pick-studio">
        <HeritagePickToolbar
          search={search}
          onSearchChange={setSearch}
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
                onClick={() => openDetail(subclass.name)}
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (inClassDetail && detailClass) {
    return (
      <div className="heritage-pick-studio">
        <div className="heritage-pick-detail-body">
          <div className="heritage-pick-detail-scroll">
            <HeritageReadPanel {...gameClassToReadProps(detailClass)} />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="heritage-pick-studio">
      <HeritagePickToolbar
        search={search}
        onSearchChange={setSearch}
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
                onClick={() => openDetail(gameClass.name)}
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
