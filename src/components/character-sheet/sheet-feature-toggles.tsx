import type { LucideIcon } from 'lucide-react';
import { PawPrint, Sparkles } from 'lucide-react';

import { cn } from '@/lib/utils';

interface SheetFeatureToggleProps {
  id: string;
  label: string;
  description: string;
  icon: LucideIcon;
  checked: boolean;
  disabled?: boolean;
  onChange: (value: boolean) => void;
}

function SheetFeatureToggle({
  id,
  label,
  description,
  icon: Icon,
  checked,
  disabled,
  onChange,
}: SheetFeatureToggleProps) {
  return (
    <button
      type="button"
      id={id}
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => !disabled && onChange(!checked)}
      className={cn(
        'flex w-full items-start gap-3 rounded-lg border p-3 text-left transition-colors',
        checked
          ? 'border-primary/35 bg-primary/5'
          : 'border-border/60 bg-muted/20 hover:bg-muted/40',
        disabled && 'cursor-not-allowed opacity-70'
      )}
    >
      <div
        className={cn(
          'flex size-8 shrink-0 items-center justify-center rounded-md ring-1 ring-inset',
          checked
            ? 'bg-primary/10 text-primary ring-primary/25'
            : 'bg-background text-muted-foreground ring-border/50'
        )}
      >
        <Icon className="size-4" />
      </div>
      <div className="min-w-0 flex-1">
        <span className="block text-sm font-medium">{label}</span>
        <span className="text-muted-foreground mt-0.5 block text-xs leading-relaxed">
          {description}
        </span>
      </div>
      <span
        className={cn(
          'mt-0.5 size-4 shrink-0 rounded-full border-2 transition-colors',
          checked ? 'border-primary bg-primary' : 'border-muted-foreground/40'
        )}
        aria-hidden
      />
    </button>
  );
}

interface SheetFeatureTogglesProps {
  beastformEnabled: boolean;
  companionEnabled: boolean;
  onBeastformEnabledChange: (value: boolean) => void;
  onCompanionEnabledChange: (value: boolean) => void;
  isNativeDruid: boolean;
  hasNativeCompanion: boolean;
  readOnly?: boolean;
  /** When false, omit intro copy (studio header covers it). */
  showHint?: boolean;
}

/** Companion and beastform enable toggles — also surfaced in Features build section. */
export function SheetFeatureToggles({
  beastformEnabled,
  companionEnabled,
  onBeastformEnabledChange,
  onCompanionEnabledChange,
  isNativeDruid,
  hasNativeCompanion,
  readOnly,
  showHint = true,
}: SheetFeatureTogglesProps) {
  return (
    <div className="sheet-feature-toggles space-y-2">
      {showHint ? (
        <p className="sheet-section-features-hint">
          Enable optional sheet sections. Class-granted features stay on
          automatically.
        </p>
      ) : null}
      <SheetFeatureToggle
        id="features-beastform"
        label="Beastform"
        description={
          isNativeDruid
            ? 'Always enabled for Druids — shapeshift tracking and combat panel.'
            : 'Track shapeshift forms, stats, and a combat panel.'
        }
        icon={Sparkles}
        checked={isNativeDruid || beastformEnabled}
        disabled={readOnly || isNativeDruid}
        onChange={onBeastformEnabledChange}
      />
      <SheetFeatureToggle
        id="features-companion"
        label="Companion"
        description={
          hasNativeCompanion
            ? 'Granted by your subclass — companion sheet and combat panel.'
            : 'Beastbound ally tracking, training, and combat panel.'
        }
        icon={PawPrint}
        checked={hasNativeCompanion || companionEnabled}
        disabled={readOnly || hasNativeCompanion}
        onChange={onCompanionEnabledChange}
      />
    </div>
  );
}
