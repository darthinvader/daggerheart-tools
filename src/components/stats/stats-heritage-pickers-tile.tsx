/**
 * Stats heritage pickers — shared tile + mixed-ancestry slot UI.
 *
 * `HeritagePickTile` is the catalog row used by every picker.
 * `HeritageModeChip` toggles standard/mixed modes.
 * `HeritageMixedSlotBar` + `MixedSlotClear` drive the two-slot mixed
 * ancestry draft flow. `ancestryPickerResetKey` derives a stable reset key
 * for the ancestry picker from the current selection.
 */
import { HelpCircle, type LucideIcon, X } from 'lucide-react';
import type { ReactNode } from 'react';

import type { AncestrySelection } from '@/lib/schemas/identity';
import { cn } from '@/lib/utils';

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

export function HeritageModeChip({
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

export function mixedAncestryMixName(
  primary: string,
  secondary: string
): string {
  return `${primary}-${secondary} Mix`;
}

export function getMixedTileSlotRole(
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

export function HeritageMixedSlotBar({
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
