/**
 * Stats heritage pickers — ancestry picker (standard + mixed modes).
 */
import { useCallback, useMemo, useState } from 'react';

import { createMixedAncestry } from '@/lib/schemas/identity';
import { ANCESTRIES } from '@/lib/schemas/identity';
import type { AncestrySelection } from '@/lib/schemas/identity';

import { ancestryToReadProps } from './stats-heritage-mappers';
import {
  filterBySearch,
  HeritagePickChooseBar,
  HeritagePickToolbar,
  useHeritagePickDetail,
  useHeritagePickDetailFrame,
} from './stats-heritage-pick-flow';
import {
  ancestryPickerResetKey,
  getMixedTileSlotRole,
  HeritageMixedSlotBar,
  HeritageModeChip,
  HeritagePickTile,
  mixedAncestryMixName,
} from './stats-heritage-pickers-tile';
import { HeritageReadPanel } from './stats-heritage-read-panel';

export { ancestryPickerResetKey };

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
