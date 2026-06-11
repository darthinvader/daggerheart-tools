import { describe, expect, it } from 'vitest';

import {
  buildRestDiceNotation,
  DEFAULT_REST_DICE_PREFERENCES,
  normalizeRestDicePreferences,
  resolveRestDiceAssetPath,
  resolveRestDiceBoxConfig,
  resolveRestDicePixelRatio,
  resolveRestDiceSceneBackground,
  RestDicePreferencesSchema,
  restDiceQualityScaleBoost,
  sanitizeRestDiceColorset,
  sanitizeRestDiceLookPreset,
  sanitizeRestDiceQuality,
} from '@/lib/character-sheet/rest-dice-prefs';
import {
  normalizeQuickViewPreferences,
  QuickViewPreferencesSchema,
} from '@/lib/schemas/quick-view';

describe('rest dice preferences', () => {
  it('RestDicePreferencesSchema applies defaults', () => {
    const parsed = RestDicePreferencesSchema.parse({});
    expect(parsed.enabled).toBe(true);
    expect(parsed.scale).toBe('large');
    expect(parsed.colorset).toBe('bronze');
    expect(parsed.material).toBe('plastic');
    expect(parsed.shadows).toBe(true);
    expect(parsed.showRollHud).toBe(false);
    expect(parsed.cinematicReveal).toBe(true);
    expect(parsed.showResultBelow).toBe(true);
    expect(parsed.quality).toBe('fidelity');
    expect(parsed.lookPreset).toBe('larian-gold');
    expect(parsed.sounds).toBe(true);
    expect(parsed.soundVolume).toBe(80);
    expect(parsed.animationSpeed).toBe(1);
    expect(parsed.throwStrength).toBe(1);
    expect(parsed.physicsGravity).toBe(1);
    expect(parsed.physicsBounce).toBe(0.52);
    expect(parsed.soundMaterial).toBe('auto');
    expect(parsed.lightBrightness).toBe(1);
    expect(parsed.lightAzimuth).toBe(145);
    expect(parsed.lightElevation).toBe(78);
    expect(parsed.lightFill).toBe(0.4);
    expect(parsed.customSceneBackground).toBe(false);
  });

  it('normalizeRestDicePreferences merges partial saves', () => {
    const merged = normalizeRestDicePreferences({
      scale: 'huge',
      showRollHud: true,
    });
    expect(merged.scale).toBe('huge');
    expect(merged.showRollHud).toBe(true);
    expect(merged.colorset).toBe('bronze');
  });

  it('sanitizeRestDiceColorset maps legacy red to bloodmoon', () => {
    expect(sanitizeRestDiceColorset('red')).toBe('bloodmoon');
    expect(sanitizeRestDiceColorset('not-a-theme')).toBe('bronze');
    expect(sanitizeRestDiceColorset('fire')).toBe('fire');
  });

  it('normalizeRestDicePreferences sanitizes invalid saved colorsets', () => {
    const merged = normalizeRestDicePreferences({ colorset: 'red' as 'fire' });
    expect(merged.colorset).toBe('bloodmoon');
  });

  it('buildRestDiceNotation formats predetermined d4 rolls', () => {
    expect(buildRestDiceNotation([{ rolled: 3 }])).toBe('1d4@3');
    expect(buildRestDiceNotation([{ rolled: 2 }, { rolled: 4 }])).toBe(
      '2d4@2,4'
    );
  });

  it('resolveRestDiceBoxConfig maps scale to throw strength', () => {
    const small = resolveRestDiceBoxConfig({ scale: 'small' });
    const huge = resolveRestDiceBoxConfig({ scale: 'huge' });
    expect(small.strength).toBeLessThan(huge.strength);
    expect(small.baseScale).toBeLessThan(huge.baseScale);
    expect(small.sounds).toBe(true);
    expect(small.volume).toBe(80);
    expect(small.shadows).toBe(true);
    expect(small.light_intensity).toBeGreaterThan(1);
    expect(small.color_spotlight).toBe(0xf8e4b8);
    expect(small.baseScale).toBeGreaterThan(70);
  });

  it('resolveRestDiceBoxConfig respects sound and speed prefs', () => {
    const fast = resolveRestDiceBoxConfig({
      sounds: false,
      soundVolume: 40,
      animationSpeed: 2,
    });
    expect(fast.sounds).toBe(false);
    expect(fast.volume).toBe(40);
    expect(fast.framerate).toBeGreaterThan(1 / 60);
  });

  it('resolveRestDiceBoxConfig scales mesh by quality tier', () => {
    const performance = resolveRestDiceBoxConfig({
      scale: 'medium',
      quality: 'performance',
    });
    const balanced = resolveRestDiceBoxConfig({
      scale: 'medium',
      quality: 'balanced',
    });
    const fidelity = resolveRestDiceBoxConfig({
      scale: 'medium',
      quality: 'fidelity',
    });
    expect(balanced.baseScale).toBeGreaterThan(performance.baseScale);
    expect(fidelity.baseScale).toBeGreaterThan(balanced.baseScale);
  });

  it('sanitizeRestDiceQuality migrates legacy v1 tokens', () => {
    expect(sanitizeRestDiceQuality('balanced', 1)).toBe('performance');
    expect(sanitizeRestDiceQuality('sharp', 1)).toBe('balanced');
    expect(sanitizeRestDiceQuality('sharp', 2)).toBe('balanced');
    expect(sanitizeRestDiceQuality('fidelity', 2)).toBe('fidelity');
  });

  it('restDiceQualityScaleBoost increases with fidelity', () => {
    expect(restDiceQualityScaleBoost('performance')).toBeLessThan(
      restDiceQualityScaleBoost('balanced')
    );
    expect(restDiceQualityScaleBoost('balanced')).toBeLessThan(
      restDiceQualityScaleBoost('fidelity')
    );
  });

  it('resolveRestDicePixelRatio caps DPR by tier', () => {
    expect(resolveRestDicePixelRatio('performance')).toBe(1);
    expect(resolveRestDicePixelRatio('fidelity')).toBeLessThanOrEqual(2);
  });

  it('resolveRestDiceBoxConfig uses custom colors when explicitly enabled', () => {
    const config = resolveRestDiceBoxConfig({
      customFaceColors: true,
      foregroundColor: '#ff0000',
      backgroundColor: '#00ff00',
    });
    expect(config.theme_customColorset).toMatchObject({
      foreground: '#ff0000',
      background: '#00ff00',
    });
  });

  it('resolveRestDiceBoxConfig ignores stray hex colors without customFaceColors', () => {
    const config = resolveRestDiceBoxConfig({
      colorset: 'fire',
      material: 'plastic',
      foregroundColor: '#ff0000',
      backgroundColor: '#00ff00',
    });
    expect(config.theme_colorset).toBe('fire');
    expect(config.theme_customColorset).toBeNull();
  });

  it('resolveRestDiceBoxConfig ignores partial custom colors', () => {
    const config = resolveRestDiceBoxConfig({
      customFaceColors: true,
      foregroundColor: '#ff0000',
    });
    expect(config.theme_customColorset).toBeNull();
  });

  it('resolveRestDiceBoxConfig keeps theme colorset without custom hex', () => {
    const config = resolveRestDiceBoxConfig({ colorset: 'fire' });
    expect(config.theme_colorset).toBe('fire');
    expect(config.theme_customColorset).toBeNull();
  });

  it('resolveRestDiceBoxConfig uses studio custom colorset for obsidian gold', () => {
    const config = resolveRestDiceBoxConfig({
      lookPreset: 'obsidian-gold',
      colorset: 'black',
      material: 'plastic',
    });
    expect(config.theme_customColorset).toMatchObject({
      name: 'Obsidian Gold',
      texture: 'none',
    });
    expect(config.theme_material).toBe('glass');
    expect(config.light_intensity).toBeGreaterThan(1.1);
    expect(config.theme_surface).toBe('green-felt');
  });

  it('resolveRestDiceBoxConfig avoids speckle texture for fear preset', () => {
    const config = resolveRestDiceBoxConfig({
      lookPreset: 'fear',
      colorset: 'psychic',
      material: 'plastic',
    });
    expect(config.theme_customColorset).toMatchObject({
      name: 'Fear',
      texture: 'none',
    });
  });

  it('sanitizeRestDiceLookPreset maps legacy bg3 preset id', () => {
    expect(sanitizeRestDiceLookPreset('bg3')).toBe('larian-gold');
  });

  it('resolveRestDiceAssetPath returns empty when unset', () => {
    const prevPath = process.env.NEXT_PUBLIC_DICE_BOX_ASSET_PATH;
    const prevUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const prevVite = process.env.VITE_SUPABASE_URL;
    delete process.env.NEXT_PUBLIC_DICE_BOX_ASSET_PATH;
    delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    delete process.env.VITE_SUPABASE_URL;
    expect(resolveRestDiceAssetPath()).toBe('');
    if (prevPath) process.env.NEXT_PUBLIC_DICE_BOX_ASSET_PATH = prevPath;
    if (prevUrl) process.env.NEXT_PUBLIC_SUPABASE_URL = prevUrl;
    if (prevVite) process.env.VITE_SUPABASE_URL = prevVite;
  });

  it('resolveRestDiceAssetPath derives CDN URL from Supabase project URL', () => {
    const prevPath = process.env.NEXT_PUBLIC_DICE_BOX_ASSET_PATH;
    const prevUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const prevVite = process.env.VITE_SUPABASE_URL;
    delete process.env.NEXT_PUBLIC_DICE_BOX_ASSET_PATH;
    process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://example.supabase.co';
    expect(resolveRestDiceAssetPath()).toBe(
      'https://example.supabase.co/storage/v1/object/public/game-assets/dice-box-threejs/'
    );
    if (prevPath) process.env.NEXT_PUBLIC_DICE_BOX_ASSET_PATH = prevPath;
    else delete process.env.NEXT_PUBLIC_DICE_BOX_ASSET_PATH;
    if (prevUrl) process.env.NEXT_PUBLIC_SUPABASE_URL = prevUrl;
    else delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    if (prevVite) process.env.VITE_SUPABASE_URL = prevVite;
    else delete process.env.VITE_SUPABASE_URL;
  });

  it('resolveRestDiceAssetPath normalizes trailing slash on CDN URL', () => {
    const prev = process.env.NEXT_PUBLIC_DICE_BOX_ASSET_PATH;
    const prevUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    process.env.NEXT_PUBLIC_DICE_BOX_ASSET_PATH =
      'https://example.supabase.co/storage/v1/object/public/game-assets/dice-box-threejs';
    expect(resolveRestDiceAssetPath()).toBe(
      'https://example.supabase.co/storage/v1/object/public/game-assets/dice-box-threejs/'
    );
    if (prev) process.env.NEXT_PUBLIC_DICE_BOX_ASSET_PATH = prev;
    else delete process.env.NEXT_PUBLIC_DICE_BOX_ASSET_PATH;
    if (prevUrl) process.env.NEXT_PUBLIC_SUPABASE_URL = prevUrl;
  });

  it('resolveRestDiceSceneBackground returns transparent by default', () => {
    expect(resolveRestDiceSceneBackground({})).toBe('transparent');
  });

  it('resolveRestDiceSceneBackground uses custom hex when enabled', () => {
    expect(
      resolveRestDiceSceneBackground({
        customSceneBackground: true,
        sceneBackgroundColor: '#1a2030',
        sceneBackgroundOpacity: 72,
      })
    ).toBe('rgba(26, 32, 48, 0.72)');
  });

  it('resolveRestDiceSceneBackground respects opacity slider', () => {
    expect(
      resolveRestDiceSceneBackground({
        customSceneBackground: true,
        sceneBackgroundColor: '#000000',
        sceneBackgroundOpacity: 50,
      })
    ).toBe('rgba(0, 0, 0, 0.5)');
  });

  it('resolveRestDiceSceneBackground ignores stray hex without toggle', () => {
    expect(
      resolveRestDiceSceneBackground({ sceneBackgroundColor: '#1a2030' })
    ).toBe('transparent');
  });

  it('QuickViewPreferencesSchema migrates legacy glass material to plastic', () => {
    const parsed = QuickViewPreferencesSchema.parse({
      restDice: { scale: 'medium', material: 'glass' },
    });
    expect(parsed.restDice?.scale).toBe('medium');
    expect(parsed.restDice?.material).toBe('plastic');
  });

  it('normalizeQuickViewPreferences includes restDice defaults', () => {
    const normalized = normalizeQuickViewPreferences(null);
    expect(normalized.restDice).toEqual(DEFAULT_REST_DICE_PREFERENCES);
  });
});
