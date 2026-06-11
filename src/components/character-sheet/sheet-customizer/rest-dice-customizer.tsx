import { ChevronDown, Dices } from 'lucide-react';
import { type ReactNode, useState } from 'react';

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { useWarmRestDice } from '@/hooks/use-warm-rest-dice';
import { restDiceEngine } from '@/lib/character-sheet/rest-dice-engine';
import {
  REST_DICE_SOUND_MATERIAL_IDS,
  REST_DICE_SOUND_MATERIAL_LABELS,
} from '@/lib/character-sheet/rest-dice-materials';
import {
  REST_DICE_COLORSET_IDS,
  REST_DICE_MATERIAL_IDS,
  REST_DICE_QUALITY_IDS,
  REST_DICE_QUALITY_LABELS,
  REST_DICE_SCALE_IDS,
  type RestDiceColorset,
  type RestDiceMaterial,
  type RestDicePreferences,
  type RestDiceQuality,
  type RestDiceScale,
  withoutRestDiceCustomFaceColors,
} from '@/lib/character-sheet/rest-dice-prefs';
import {
  matchRestDiceStudioPreset,
  REST_DICE_STUDIO_PRESETS,
  type RestDiceStudioPresetId,
  studioPresetPatch,
} from '@/lib/character-sheet/rest-dice-themes';
import {
  normalizeQuickViewPreferences,
  type QuickViewPreferences,
} from '@/lib/schemas/quick-view';
import { cn } from '@/lib/utils';

function formatLabel(id: string): string {
  return id.charAt(0).toUpperCase() + id.slice(1);
}

const SCALE_LABELS: Record<RestDiceScale, string> = {
  small: 'Small',
  medium: 'Medium',
  large: 'Large',
  huge: 'Huge',
};

const SCALE_INDEX: Record<RestDiceScale, number> = {
  small: 0,
  medium: 1,
  large: 2,
  huge: 3,
};

const PRESET_CATEGORIES = [
  'Signature',
  'Fantasy',
  'Damage',
  'Playful',
  'Classic',
] as const;

function DiceCard({
  title,
  hint,
  children,
  className,
}: {
  title: string;
  hint?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cn('space-y-2.5 rounded-lg border px-3 py-2.5', className)}
    >
      <div>
        <h4 className="text-sm font-medium">{title}</h4>
        {hint ? (
          <p className="text-muted-foreground text-[10px] leading-snug">
            {hint}
          </p>
        ) : null}
      </div>
      {children}
    </section>
  );
}

function ToggleRow({
  id,
  label,
  hint,
  checked,
  disabled,
  onCheckedChange,
}: {
  id: string;
  label: string;
  hint?: string;
  checked: boolean;
  disabled?: boolean;
  onCheckedChange: (checked: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-2 py-0.5">
      <div className="min-w-0 flex-1">
        <Label htmlFor={id} className="text-[11px] font-medium">
          {label}
        </Label>
        {hint ? (
          <p className="text-muted-foreground text-[10px] leading-snug">
            {hint}
          </p>
        ) : null}
      </div>
      <Switch
        id={id}
        checked={checked}
        disabled={disabled}
        onCheckedChange={onCheckedChange}
      />
    </div>
  );
}

function SliderRow({
  id,
  label,
  valueLabel,
  value,
  min,
  max,
  step,
  disabled,
  onChange,
}: {
  id: string;
  label: string;
  valueLabel: string;
  value: number;
  min: number;
  max: number;
  step: number;
  disabled?: boolean;
  onChange: (value: number) => void;
}) {
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between gap-2">
        <Label htmlFor={id} className="text-[11px] font-medium">
          {label}
        </Label>
        <span className="text-muted-foreground text-[10px] tabular-nums">
          {valueLabel}
        </span>
      </div>
      <Slider
        id={id}
        disabled={disabled}
        min={min}
        max={max}
        step={step}
        value={[value]}
        onValueChange={([next]) => onChange(next ?? value)}
      />
    </div>
  );
}

function TintChip({
  id,
  label,
  value,
  disabled,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  disabled?: boolean;
  onChange: (hex: string) => void;
}) {
  return (
    <label
      htmlFor={id}
      className="flex min-w-0 flex-1 items-center gap-1.5 rounded-md border px-1.5 py-1"
      title={label}
    >
      <Input
        id={id}
        type="color"
        disabled={disabled}
        value={value}
        onChange={e => onChange(e.target.value)}
        className="size-6 shrink-0 cursor-pointer border-0 p-0 shadow-none"
      />
      <span className="text-muted-foreground truncate text-[10px] font-medium">
        {label}
      </span>
    </label>
  );
}

export function RestDiceCustomizer({
  quickView,
  onQuickViewChange,
  readOnly,
  variant = 'embedded',
}: {
  quickView: QuickViewPreferences;
  onQuickViewChange: (next: QuickViewPreferences) => void;
  readOnly?: boolean;
  variant?: 'embedded' | 'page';
}) {
  const prefs = normalizeQuickViewPreferences(quickView);
  const dice = prefs.restDice;
  const [advancedOpen, setAdvancedOpen] = useState(false);
  useWarmRestDice(dice);

  const patch = (patchPrefs: Partial<RestDicePreferences>) => {
    const nextDice = { ...dice, ...patchPrefs };
    onQuickViewChange({ ...quickView, restDice: nextDice });
    restDiceEngine.refreshStageLook(nextDice);
  };

  const disabled = readOnly || !dice.enabled;
  const materialOptions = REST_DICE_MATERIAL_IDS.filter(id => id !== 'none');
  const activePreset = matchRestDiceStudioPreset(dice);
  const presetMeta = REST_DICE_STUDIO_PRESETS.find(p => p.id === activePreset);

  return (
    <div className="space-y-2.5">
      {variant === 'embedded' ? (
        <div className="flex items-center gap-2">
          <Dices className="text-primary size-4 shrink-0" aria-hidden />
          <p className="text-muted-foreground text-xs leading-snug">
            Full dice controls live in the <strong>Dice</strong> customizer tab.
          </p>
        </div>
      ) : (
        <p className="text-muted-foreground text-[11px] leading-snug">
          Short &amp; long rest rolls use these settings. Presets set the look;
          tints apply on the <strong>next roll</strong>. Filled edges &amp;
          lighting update live after a roll is on screen.
        </p>
      )}

      <DiceCard title="Animation">
        <ToggleRow
          id="rest-dice-enabled"
          label="3D roll"
          hint="Off applies recovery instantly"
          checked={dice.enabled}
          disabled={readOnly}
          onCheckedChange={enabled => patch({ enabled })}
        />

        <div className="space-y-1">
          <Label className="text-[11px] font-medium">Look preset</Label>
          <Select
            value={activePreset === 'custom' ? 'custom' : activePreset}
            disabled={disabled}
            onValueChange={value => {
              if (value === 'custom') {
                patch(
                  withoutRestDiceCustomFaceColors({
                    lookPreset: 'custom',
                  })
                );
                return;
              }
              patch(
                withoutRestDiceCustomFaceColors(
                  studioPresetPatch(value as RestDiceStudioPresetId)
                )
              );
            }}
          >
            <SelectTrigger className="h-8 w-full text-xs">
              <SelectValue placeholder="Custom mix" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="custom">Custom mix</SelectItem>
              {PRESET_CATEGORIES.map(category => {
                const presets = REST_DICE_STUDIO_PRESETS.filter(
                  p => p.category === category
                );
                if (presets.length === 0) return null;
                return (
                  <div key={category}>
                    <p className="text-muted-foreground px-2 py-1 text-[10px] font-semibold uppercase">
                      {category}
                    </p>
                    {presets.map(preset => (
                      <SelectItem key={preset.id} value={preset.id}>
                        {preset.label}
                      </SelectItem>
                    ))}
                  </div>
                );
              })}
            </SelectContent>
          </Select>
          <p className="text-muted-foreground text-[10px] leading-snug">
            {presetMeta?.blurb ??
              'Custom — pick theme & material below or tint colors.'}
          </p>
        </div>

        <div className="grid gap-2 sm:grid-cols-3">
          <div className="space-y-1 sm:col-span-2">
            <div className="flex items-center justify-between gap-2">
              <Label className="text-[11px] font-medium">Size</Label>
              <span className="text-muted-foreground text-[10px]">
                {SCALE_LABELS[dice.scale]}
              </span>
            </div>
            <Slider
              disabled={disabled}
              min={0}
              max={3}
              step={1}
              value={[SCALE_INDEX[dice.scale]]}
              onValueChange={([index]) => {
                const scale = REST_DICE_SCALE_IDS[index ?? 2] ?? 'large';
                patch({ scale });
              }}
            />
          </div>
          <div className="space-y-1">
            <Label className="text-[11px] font-medium">Quality</Label>
            <Select
              value={dice.quality}
              disabled={disabled}
              onValueChange={value =>
                patch({ quality: value as RestDiceQuality, qualityVersion: 2 })
              }
            >
              <SelectTrigger className="h-8 w-full text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {REST_DICE_QUALITY_IDS.map(id => (
                  <SelectItem key={id} value={id}>
                    {REST_DICE_QUALITY_LABELS[id]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </DiceCard>

      <DiceCard
        title="Custom colors"
        hint="Optional overrides — baked in on the next roll"
      >
        <div className="flex flex-wrap items-center gap-2">
          <TintChip
            id="rest-dice-fg"
            label="Pips"
            value={dice.foregroundColor ?? '#111111'}
            disabled={disabled}
            onChange={hex =>
              patch({
                customFaceColors: true,
                foregroundColor: hex,
              })
            }
          />
          <TintChip
            id="rest-dice-bg"
            label="Face"
            value={dice.backgroundColor ?? '#1a1020'}
            disabled={disabled}
            onChange={hex =>
              patch({
                customFaceColors: true,
                backgroundColor: hex,
              })
            }
          />
          <TintChip
            id="rest-dice-edge"
            label="Edge"
            value={dice.edgeColor ?? '#c9a227'}
            disabled={disabled}
            onChange={hex => patch({ customEdgeColor: true, edgeColor: hex })}
          />
        </div>
        <div className="flex items-center justify-between gap-2">
          <Label
            htmlFor="rest-dice-filled-edges"
            className="text-[11px] font-medium"
          >
            Filled edge bands
          </Label>
          <Switch
            id="rest-dice-filled-edges"
            checked={dice.filledEdges}
            disabled={disabled}
            onCheckedChange={filledEdges => patch({ filledEdges })}
          />
        </div>
        {activePreset === 'custom' ? (
          <div className="grid gap-2 sm:grid-cols-2">
            <Select
              value={dice.colorset}
              disabled={disabled}
              onValueChange={value =>
                patch(
                  withoutRestDiceCustomFaceColors({
                    lookPreset: 'custom',
                    colorset: value as RestDiceColorset,
                  })
                )
              }
            >
              <SelectTrigger className="h-8 text-xs">
                <SelectValue placeholder="Theme" />
              </SelectTrigger>
              <SelectContent>
                {REST_DICE_COLORSET_IDS.map(id => (
                  <SelectItem key={id} value={id}>
                    {formatLabel(id)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select
              value={dice.material}
              disabled={disabled}
              onValueChange={value =>
                patch(
                  withoutRestDiceCustomFaceColors({
                    lookPreset: 'custom',
                    material: value as RestDiceMaterial,
                  })
                )
              }
            >
              <SelectTrigger className="h-8 text-xs">
                <SelectValue placeholder="Material" />
              </SelectTrigger>
              <SelectContent>
                {materialOptions.map(id => (
                  <SelectItem key={id} value={id}>
                    {formatLabel(id)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        ) : null}
        {dice.customFaceColors ? (
          <button
            type="button"
            disabled={disabled}
            className="text-muted-foreground hover:text-foreground text-[10px] underline-offset-2 hover:underline"
            onClick={() => patch(withoutRestDiceCustomFaceColors({}))}
          >
            Reset tints to preset
          </button>
        ) : null}
      </DiceCard>

      <DiceCard title="During the roll">
        <div className="divide-y rounded-md border">
          <ToggleRow
            id="rest-dice-scene-bg"
            label="Dim backdrop"
            hint="Off keeps the sheet visible behind the die"
            checked={dice.customSceneBackground}
            disabled={disabled}
            onCheckedChange={on => {
              if (on) {
                patch({
                  customSceneBackground: true,
                  sceneBackgroundColor: dice.sceneBackgroundColor ?? '#14141c',
                  sceneBackgroundOpacity: dice.sceneBackgroundOpacity ?? 72,
                });
              } else {
                patch({
                  customSceneBackground: false,
                  sceneBackgroundColor: undefined,
                  sceneBackgroundOpacity: undefined,
                });
              }
            }}
          />
          {dice.customSceneBackground ? (
            <div className="space-y-2 px-2 py-2">
              <div className="flex items-center gap-2">
                <Label htmlFor="rest-dice-scene-bg-color" className="sr-only">
                  Backdrop color
                </Label>
                <Input
                  id="rest-dice-scene-bg-color"
                  type="color"
                  disabled={disabled}
                  value={dice.sceneBackgroundColor ?? '#14141c'}
                  onChange={e =>
                    patch({
                      customSceneBackground: true,
                      sceneBackgroundColor: e.target.value,
                    })
                  }
                  className="size-8 shrink-0 cursor-pointer p-0.5"
                />
                <span className="text-muted-foreground text-[10px]">
                  Backdrop color
                </span>
              </div>
              <SliderRow
                id="rest-dice-scene-bg-opacity"
                label="Backdrop strength"
                valueLabel={`${dice.sceneBackgroundOpacity ?? 72}%`}
                value={dice.sceneBackgroundOpacity ?? 72}
                min={10}
                max={100}
                step={5}
                disabled={disabled}
                onChange={sceneBackgroundOpacity =>
                  patch({ customSceneBackground: true, sceneBackgroundOpacity })
                }
              />
            </div>
          ) : null}
          <ToggleRow
            id="rest-dice-cinematic"
            label="Cinematic reveal"
            hint="Center, lift, glow, total below"
            checked={dice.cinematicReveal}
            disabled={disabled}
            onCheckedChange={cinematicReveal => patch({ cinematicReveal })}
          />
          <ToggleRow
            id="rest-dice-result-below"
            label="Show total under die"
            checked={dice.showResultBelow}
            disabled={disabled || !dice.cinematicReveal}
            onCheckedChange={showResultBelow => patch({ showResultBelow })}
          />
          <ToggleRow
            id="rest-dice-sounds"
            label="Roll sounds"
            checked={dice.sounds}
            disabled={disabled}
            onCheckedChange={sounds => patch({ sounds })}
          />
          <ToggleRow
            id="rest-dice-shadows"
            label="Ground shadows"
            checked={dice.shadows}
            disabled={disabled}
            onCheckedChange={shadows => patch({ shadows })}
          />
        </div>
      </DiceCard>

      <Collapsible open={advancedOpen} onOpenChange={setAdvancedOpen}>
        <CollapsibleTrigger className="hover:bg-muted/40 flex w-full items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-sm font-medium transition-colors">
          <span>Fine tuning</span>
          <ChevronDown
            className={cn(
              'text-muted-foreground size-4 shrink-0 transition-transform',
              advancedOpen && 'rotate-180'
            )}
            aria-hidden
          />
        </CollapsibleTrigger>
        <CollapsibleContent className="space-y-2 pt-2">
          <DiceCard title="Motion">
            <SliderRow
              id="rest-dice-anim-speed"
              label="Animation speed"
              valueLabel={`${Math.round(dice.animationSpeed * 100)}%`}
              value={dice.animationSpeed}
              min={0.5}
              max={2}
              step={0.1}
              disabled={disabled}
              onChange={animationSpeed => patch({ animationSpeed })}
            />
            <SliderRow
              id="rest-dice-throw"
              label="Throw strength"
              valueLabel={`${Math.round(dice.throwStrength * 100)}%`}
              value={dice.throwStrength}
              min={0.6}
              max={2}
              step={0.05}
              disabled={disabled}
              onChange={throwStrength => patch({ throwStrength })}
            />
          </DiceCard>

          <DiceCard title="Table physics">
            <div className="grid gap-2 sm:grid-cols-2">
              <SliderRow
                id="rest-dice-gravity"
                label="Gravity"
                valueLabel={`${Math.round(dice.physicsGravity * 100)}%`}
                value={dice.physicsGravity}
                min={0.5}
                max={1.5}
                step={0.05}
                disabled={disabled}
                onChange={physicsGravity => patch({ physicsGravity })}
              />
              <SliderRow
                id="rest-dice-bounce"
                label="Bounce"
                valueLabel={`${Math.round(dice.physicsBounce * 100)}%`}
                value={dice.physicsBounce}
                min={0.15}
                max={0.95}
                step={0.01}
                disabled={disabled}
                onChange={physicsBounce => patch({ physicsBounce })}
              />
              <SliderRow
                id="rest-dice-friction"
                label="Friction"
                valueLabel={`${Math.round(dice.physicsFriction * 100)}%`}
                value={dice.physicsFriction}
                min={0.2}
                max={0.9}
                step={0.01}
                disabled={disabled}
                onChange={physicsFriction => patch({ physicsFriction })}
              />
              <SliderRow
                id="rest-dice-spin"
                label="Spin decay"
                valueLabel={`${Math.round(dice.physicsSpin * 100)}%`}
                value={dice.physicsSpin}
                min={0.05}
                max={0.35}
                step={0.01}
                disabled={disabled}
                onChange={physicsSpin => patch({ physicsSpin })}
              />
            </div>
          </DiceCard>

          <DiceCard title="Lighting">
            <div className="grid gap-2 sm:grid-cols-2">
              <SliderRow
                id="rest-dice-light-bright"
                label="Brightness"
                valueLabel={`${Math.round(dice.lightBrightness * 100)}%`}
                value={dice.lightBrightness}
                min={0.4}
                max={2.2}
                step={0.05}
                disabled={disabled}
                onChange={lightBrightness => patch({ lightBrightness })}
              />
              <SliderRow
                id="rest-dice-light-fill"
                label="Fill"
                valueLabel={`${Math.round(dice.lightFill * 100)}%`}
                value={dice.lightFill}
                min={0.15}
                max={1}
                step={0.05}
                disabled={disabled}
                onChange={lightFill => patch({ lightFill })}
              />
              <SliderRow
                id="rest-dice-light-az"
                label="Direction"
                valueLabel={`${Math.round(dice.lightAzimuth)}°`}
                value={dice.lightAzimuth}
                min={0}
                max={360}
                step={5}
                disabled={disabled}
                onChange={lightAzimuth => patch({ lightAzimuth })}
              />
              <SliderRow
                id="rest-dice-light-el"
                label="Height"
                valueLabel={`${Math.round(dice.lightElevation)}°`}
                value={dice.lightElevation}
                min={20}
                max={85}
                step={1}
                disabled={disabled}
                onChange={lightElevation => patch({ lightElevation })}
              />
            </div>
          </DiceCard>

          {dice.sounds ? (
            <DiceCard title="Sound">
              <SliderRow
                id="rest-dice-volume"
                label="Volume"
                valueLabel={`${dice.soundVolume}%`}
                value={dice.soundVolume}
                min={0}
                max={100}
                step={5}
                disabled={disabled}
                onChange={soundVolume => patch({ soundVolume })}
              />
              <div className="space-y-1">
                <Label className="text-[11px] font-medium">Hit sound</Label>
                <Select
                  value={dice.soundMaterial}
                  disabled={disabled}
                  onValueChange={value =>
                    patch({
                      soundMaterial:
                        value as RestDicePreferences['soundMaterial'],
                    })
                  }
                >
                  <SelectTrigger className="h-8 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {REST_DICE_SOUND_MATERIAL_IDS.map(id => (
                      <SelectItem key={id} value={id}>
                        {REST_DICE_SOUND_MATERIAL_LABELS[id]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </DiceCard>
          ) : null}

          <ToggleRow
            id="rest-dice-hud"
            label="Roll caption (legacy HUD)"
            checked={dice.showRollHud}
            disabled={disabled}
            onCheckedChange={showRollHud => patch({ showRollHud })}
          />
        </CollapsibleContent>
      </Collapsible>
    </div>
  );
}
