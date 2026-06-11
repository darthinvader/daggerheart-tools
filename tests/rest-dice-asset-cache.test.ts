import { describe, expect, it } from 'vitest';

import {
  isRemoteRestDiceAssetPath,
  isRestDiceAssetUrl,
  restDiceAssetCacheName,
} from '@/lib/character-sheet/rest-dice-asset-cache';

describe('rest-dice-asset-cache', () => {
  it('detects remote CDN asset paths', () => {
    expect(
      isRemoteRestDiceAssetPath(
        'https://example.supabase.co/storage/v1/object/public/game-assets/dice-box-threejs/'
      )
    ).toBe(true);
    expect(isRemoteRestDiceAssetPath('/dice-box-threejs/')).toBe(false);
  });

  it('builds a stable cache name per CDN host', () => {
    const base =
      'https://jgyulmanbyzltuuetoge.supabase.co/storage/v1/object/public/game-assets/dice-box-threejs/';
    expect(restDiceAssetCacheName(base)).toBe(
      'rest-dice-assets-v1-jgyulmanbyzltuuetoge-supabase-co'
    );
    expect(restDiceAssetCacheName('/dice-box-threejs/')).toBeNull();
  });

  it('matches dice-box CDN URLs only', () => {
    expect(
      isRestDiceAssetUrl(
        'https://jgyulmanbyzltuuetoge.supabase.co/storage/v1/object/public/game-assets/dice-box-threejs/textures/ice.webp'
      )
    ).toBe(true);
    expect(isRestDiceAssetUrl('https://example.com/other/file.webp')).toBe(
      false
    );
  });
});
