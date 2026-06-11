import { describe, expect, it } from 'vitest';

import {
  listRestDiceAssetUrls,
  listRestDiceSoundUrls,
  listRestDiceTextureUrls,
} from '@/lib/character-sheet/rest-dice-prefetch';
import { resolveRestDiceBoxConfig } from '@/lib/character-sheet/rest-dice-prefs';

const CDN =
  'https://example.supabase.co/storage/v1/object/public/game-assets/dice-box-threejs/';

describe('rest-dice-prefetch', () => {
  it('loads only sounds for the active surface + die material', () => {
    const config = resolveRestDiceBoxConfig({
      lookPreset: 'larian-gold',
      sounds: true,
      soundMaterial: 'auto',
    });
    const urls = listRestDiceSoundUrls({ ...config, assetPath: CDN });

    expect(urls.some(u => u.includes('surface_felt'))).toBe(true);
    expect(urls.some(u => u.includes('dicehit_coin'))).toBe(true);
    expect(urls.some(u => u.includes('dicehit_plastic'))).toBe(false);
    expect(urls.length).toBe(7 + 6);
  });

  it('loads bronze textures only for bronze colorset', () => {
    const config = resolveRestDiceBoxConfig({
      colorset: 'bronze',
      material: 'plastic',
    });
    const urls = listRestDiceTextureUrls({ ...config, assetPath: CDN });

    expect(urls).toContain(`${CDN}textures/bronze01.webp`);
    expect(urls).toContain(`${CDN}textures/bronze04.webp`);
    expect(urls.some(u => u.includes('ice.webp'))).toBe(false);
    expect(urls.length).toBe(6);
  });

  it('loads ice texture when colorset is ice', () => {
    const config = resolveRestDiceBoxConfig({
      colorset: 'ice',
      material: 'plastic',
    });
    const urls = listRestDiceTextureUrls({ ...config, assetPath: CDN });

    expect(urls).toEqual([`${CDN}textures/ice.webp`]);
  });

  it('skips sounds when disabled', () => {
    const config = resolveRestDiceBoxConfig({ sounds: false });
    expect(listRestDiceSoundUrls({ ...config, assetPath: CDN })).toEqual([]);
  });

  it('combines sounds and textures without duplicates', () => {
    const config = resolveRestDiceBoxConfig({
      colorset: 'ice',
      sounds: true,
    });
    const urls = listRestDiceAssetUrls({ ...config, assetPath: CDN });
    expect(new Set(urls).size).toBe(urls.length);
    expect(urls.length).toBeGreaterThan(1);
  });
});
