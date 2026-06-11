import {
  cacheRestDiceAsset,
  ensureRestDiceAssetCache,
  restDiceAssetCacheName,
} from '@/lib/character-sheet/rest-dice-asset-cache';
import type { RestDiceBoxConfig } from '@/lib/character-sheet/rest-dice-prefs';

/** dice-box `Sp[theme_surface].surface` → surface sound file prefix. */
const THEME_SURFACE_TO_SOUND_SURFACE: Record<string, string> = {
  default: 'wood_tray',
  'blue-felt': 'felt',
  'red-felt': 'felt',
  'green-felt': 'felt',
  taverntable: 'wood_table',
  mahogany: 'wood_table',
  stainless: 'metal',
  cyberpunk: 'metal',
  cagetown: 'wood_table',
};

const SURFACE_SOUND_COUNTS: Record<string, number> = {
  felt: 7,
  wood_table: 7,
  wood_tray: 7,
  metal: 9,
};

const DICE_HIT_SOUND_COUNTS: Record<string, number> = {
  coin: 6,
  metal: 12,
  plastic: 15,
  wood: 12,
};

/** Default texture id(s) per colorset — mirrors @3d-dice/dice-box-threejs colorsets.js. */
const COLORSET_TEXTURE_IDS: Record<string, string | string[]> = {
  white: 'none',
  black: 'none',
  bronze: [
    'bronze01',
    'bronze02',
    'bronze03',
    'bronze03a',
    'bronze03b',
    'bronze04',
  ],
  inspired: 'none',
  bloodmoon: 'marble',
  fire: 'fire',
  ice: 'ice',
  radiant: 'paper',
  psychic: 'speckles',
  rainbow: 'none',
  astralsea: 'astral',
  glitterparty: 'glitter',
};

/** Texture id → CDN/public paths (only files we ship in dice-box-threejs). */
const TEXTURE_ASSET_PATHS: Record<string, string[]> = {
  none: [],
  fire: ['textures/fire.webp'],
  ice: ['textures/ice.webp'],
  marble: ['textures/marble.webp'],
  paper: ['textures/paper.webp', 'textures/paper-bump.webp'],
  speckles: ['textures/speckles.webp'],
  glitter: ['textures/glitter.webp', 'textures/glitter-bump.webp'],
  astral: ['textures/astral.webp'],
  metal: ['textures/metal.webp', 'textures/metal-bump.webp'],
  bronze01: ['textures/bronze01.webp'],
  bronze02: ['textures/bronze02.webp'],
  bronze03: ['textures/bronze03.webp'],
  bronze03a: ['textures/bronze03a.webp'],
  bronze03b: ['textures/bronze03b.webp'],
  bronze04: ['textures/bronze04.webp'],
};

function soundUrls(
  base: string,
  folder: string,
  prefix: string,
  count: number
) {
  const urls: string[] = [];
  for (let i = 1; i <= count; i += 1) {
    urls.push(`${base}sounds/${folder}/${prefix}${i}.mp3`);
  }
  return urls;
}

function normalizeTextureIds(texture: unknown): string[] {
  if (!texture || texture === 'none') return [];
  if (Array.isArray(texture)) {
    return texture.flatMap(item => normalizeTextureIds(item));
  }
  if (typeof texture === 'string') return [texture];
  return [];
}

function resolveRestDiceTextureIds(config: RestDiceBoxConfig): string[] {
  const custom = config.theme_customColorset?.texture;
  if (custom !== undefined && custom !== null) {
    return normalizeTextureIds(custom);
  }
  if (config.theme_texture) {
    return normalizeTextureIds(config.theme_texture);
  }
  return normalizeTextureIds(
    COLORSET_TEXTURE_IDS[config.theme_colorset] ?? 'none'
  );
}

/** WebP textures for the active colorset / preset only. */
export function listRestDiceTextureUrls(config: RestDiceBoxConfig): string[] {
  const base = config.assetPath;
  const ids = resolveRestDiceTextureIds(config);
  const paths = new Set<string>();
  for (const id of ids) {
    for (const rel of TEXTURE_ASSET_PATHS[id] ?? []) {
      paths.add(`${base}${rel}`);
    }
  }
  return [...paths];
}

/** Sound MP3s dice-box loads for this config (not the full 113-file library). */
export function listRestDiceSoundUrls(config: RestDiceBoxConfig): string[] {
  if (!config.sounds) return [];

  const base = config.assetPath;
  const soundSurface =
    THEME_SURFACE_TO_SOUND_SURFACE[config.theme_surface] ?? 'felt';
  const dieMaterial = config.sound_dieMaterial ?? 'plastic';
  const surfaceCount = SURFACE_SOUND_COUNTS[soundSurface] ?? 7;

  const urls = [
    ...soundUrls(base, 'surfaces', `surface_${soundSurface}`, surfaceCount),
    ...soundUrls(base, 'dicehit', 'dicehit_coin', DICE_HIT_SOUND_COUNTS.coin),
  ];

  if (dieMaterial !== 'coin') {
    const hitCount = DICE_HIT_SOUND_COUNTS[dieMaterial] ?? 15;
    urls.push(
      ...soundUrls(base, 'dicehit', `dicehit_${dieMaterial}`, hitCount)
    );
  }

  return urls;
}

/** All remote assets needed for one dice-box config (sounds + theme textures). */
export function listRestDiceAssetUrls(config: RestDiceBoxConfig): string[] {
  return [...listRestDiceSoundUrls(config), ...listRestDiceTextureUrls(config)];
}

let diceBoxModulePromise: Promise<
  typeof import('@3d-dice/dice-box-threejs')
> | null = null;

/** Preload the ~700KB dice-box chunk before the first roll. */
export function prefetchRestDiceModule(): Promise<
  typeof import('@3d-dice/dice-box-threejs')
> {
  diceBoxModulePromise ??= import('@3d-dice/dice-box-threejs');
  return diceBoxModulePromise;
}

async function prefetchUrl(
  url: string,
  cacheName: string | null
): Promise<void> {
  try {
    if (cacheName) {
      await cacheRestDiceAsset(url, cacheName);
      return;
    }
    await fetch(url, { mode: 'cors', cache: 'force-cache' });
  } catch {
    /* best-effort — roll still works if prefetch misses */
  }
}

export async function prefetchRestDiceSounds(
  config: RestDiceBoxConfig
): Promise<void> {
  const urls = listRestDiceSoundUrls(config);
  if (urls.length === 0) return;
  const cacheName = restDiceAssetCacheName(config.assetPath);
  await Promise.allSettled(urls.map(url => prefetchUrl(url, cacheName)));
}

export async function prefetchRestDiceTextures(
  config: RestDiceBoxConfig
): Promise<void> {
  const urls = listRestDiceTextureUrls(config);
  if (urls.length === 0) return;
  const cacheName = restDiceAssetCacheName(config.assetPath);
  await Promise.allSettled(urls.map(url => prefetchUrl(url, cacheName)));
}

/** Prefetch only assets for the given config, in parallel. */
export async function prefetchRestDiceAssets(
  config: RestDiceBoxConfig
): Promise<void> {
  const cacheName = restDiceAssetCacheName(config.assetPath);
  if (cacheName) {
    await ensureRestDiceAssetCache();
  }
  await Promise.all([
    prefetchRestDiceModule(),
    prefetchRestDiceSounds(config),
    prefetchRestDiceTextures(config),
  ]);
}
