import { describe, expect, it } from 'vitest';

import {
  resolveDiceBoxThemeMaterial,
  resolveRestDiceMaterialAppearance,
  resolveRestDiceMaterialTune,
  resolveRestDiceSoundMaterial,
  resolveRestDiceTableSurface,
  sanitizeRestDiceSurfaceTheme,
} from '@/lib/character-sheet/rest-dice-materials';
import {
  resolveRestDiceGravityMultiplier,
  REST_DICE_BASE_GRAVITY,
} from '@/lib/character-sheet/rest-dice-physics';
import {
  normalizeRestDicePreferences,
  resolveRestDiceBoxConfig,
} from '@/lib/character-sheet/rest-dice-prefs';

describe('rest dice materials & physics', () => {
  it('maps materials to default hit sounds', () => {
    expect(resolveRestDiceSoundMaterial('plastic')).toBe('plastic');
    expect(resolveRestDiceSoundMaterial('metal')).toBe('metal');
    expect(resolveRestDiceSoundMaterial('wood')).toBe('wood');
  });

  it('honours manual sound material override', () => {
    expect(resolveRestDiceSoundMaterial('plastic', 'wood')).toBe('wood');
    expect(resolveRestDiceSoundMaterial('plastic', 'metal')).toBe('metal');
  });

  it('uses preset sound override when auto', () => {
    expect(resolveRestDiceSoundMaterial('plastic', 'auto', 'coin')).toBe(
      'coin'
    );
    expect(resolveRestDiceSoundMaterial('plastic', 'auto', 'metal')).toBe(
      'metal'
    );
  });

  it('picks table theme ids that match material feel', () => {
    expect(resolveRestDiceTableSurface('plastic', 'green-felt')).toBe(
      'green-felt'
    );
    expect(resolveRestDiceTableSurface('metal', 'green-felt')).toBe(
      'stainless'
    );
    expect(resolveRestDiceTableSurface('wood', 'green-felt')).toBe(
      'taverntable'
    );
  });

  it('sanitizes legacy physical surface ids to theme ids', () => {
    expect(sanitizeRestDiceSurfaceTheme('metal')).toBe('stainless');
    expect(sanitizeRestDiceSurfaceTheme('wood_table')).toBe('taverntable');
    expect(sanitizeRestDiceSurfaceTheme('felt')).toBe('green-felt');
    expect(sanitizeRestDiceSurfaceTheme('green-felt')).toBe('green-felt');
  });

  it('scales gravity multiplier from physics prefs', () => {
    expect(resolveRestDiceGravityMultiplier({ physicsGravity: 1 })).toBe(
      REST_DICE_BASE_GRAVITY
    );
    expect(resolveRestDiceGravityMultiplier({ physicsGravity: 0.5 })).toBe(
      REST_DICE_BASE_GRAVITY * 0.5
    );
  });

  it('maps user materials to dice-box theme_material ids', () => {
    expect(resolveDiceBoxThemeMaterial('plastic')).toBe('none');
    expect(resolveDiceBoxThemeMaterial('metal')).toBe('perfectmetal');
    expect(resolveDiceBoxThemeMaterial('wood')).toBe('wood');
  });

  it('boosts metallic response for glass shader + bronze colorset', () => {
    const plain = resolveRestDiceMaterialTune('plastic', 'white', 'glass');
    const bronze = resolveRestDiceMaterialTune('plastic', 'bronze', 'glass');
    expect(bronze.metalness).toBeGreaterThan(plain.metalness ?? 0);
    expect(bronze.clearcoat).toBeGreaterThan(plain.clearcoat ?? 0);
  });

  it('metal material tune is highly reflective', () => {
    const tune = resolveRestDiceMaterialTune('metal', 'white');
    expect(tune.metalness).toBeGreaterThan(0.9);
    expect(tune.roughness).toBeLessThan(0.2);
  });

  it('filled edges preference resolves from prefs', () => {
    const look = resolveRestDiceMaterialAppearance({ filledEdges: false });
    expect(look.filledEdges).toBe(false);
  });

  it('migrates legacy glass material saves to plastic', () => {
    expect(normalizeRestDicePreferences({ material: 'glass' }).material).toBe(
      'plastic'
    );
  });

  it('resolveRestDiceBoxConfig wires sound, surface, throw, and gravity', () => {
    const config = resolveRestDiceBoxConfig({
      lookPreset: 'custom',
      material: 'plastic',
      throwStrength: 1.4,
      physicsGravity: 0.8,
      soundMaterial: 'auto',
    });
    expect(config.sound_dieMaterial).toBe('plastic');
    expect(config.theme_material).toBe('none');
    expect(config.theme_surface).toBe('green-felt');
    expect(config.gravity_multiplier).toBe(REST_DICE_BASE_GRAVITY * 0.8);
    expect(config.strength).toBeCloseTo(1.45 * 1.4, 2);
  });

  it('resolveRestDiceBoxConfig uses preset dice shader for studio looks', () => {
    const config = resolveRestDiceBoxConfig({
      lookPreset: 'obsidian-gold',
    });
    expect(config.theme_material).toBe('glass');
    expect(config.sound_dieMaterial).toBe('coin');
  });
});
