import { z } from 'zod';

import { resolveRestDiceLightIntensity } from '@/lib/character-sheet/rest-dice-lighting';
import {
  resolveDiceBoxThemeMaterial,
  resolveRestDiceSoundMaterial,
  resolveRestDiceTableSurface,
  sanitizeRestDiceSurfaceTheme,
} from '@/lib/character-sheet/rest-dice-materials';
import { resolveRestDiceGravityMultiplier } from '@/lib/character-sheet/rest-dice-physics';
import {
  DEFAULT_REST_DICE_STUDIO_PRESET_ID,
  getRestDiceStudioPreset,
  resolveRestDiceStudioPreset,
  type RestDiceStudioPreset,
} from '@/lib/character-sheet/rest-dice-themes';

/** Valid @3d-dice/dice-box-threejs colorset ids (see colorsets.js in that repo). */
export const REST_DICE_COLORSET_IDS = [
  'white',
  'black',
  'bronze',
  'inspired',
  'bloodmoon',
  'fire',
  'ice',
  'radiant',
  'psychic',
  'rainbow',
  'astralsea',
  'glitterparty',
] as const;

export const RestDiceColorsetSchema = z.enum(REST_DICE_COLORSET_IDS);

export const REST_DICE_MATERIAL_IDS = [
  'plastic',
  'metal',
  'wood',
  'none',
] as const;

export const RestDiceMaterialSchema = z.preprocess(
  val => (val === 'glass' ? 'plastic' : val),
  z.enum(REST_DICE_MATERIAL_IDS)
);

export const REST_DICE_SCALE_IDS = [
  'small',
  'medium',
  'large',
  'huge',
] as const;

export const RestDiceScaleSchema = z.enum(REST_DICE_SCALE_IDS);

export const REST_DICE_QUALITY_IDS = [
  'performance',
  'balanced',
  'fidelity',
] as const;

export const RestDiceQualitySchema = z.enum(REST_DICE_QUALITY_IDS);

export const REST_DICE_QUALITY_LABELS: Record<
  (typeof REST_DICE_QUALITY_IDS)[number],
  string
> = {
  performance: 'Performance',
  balanced: 'Balanced',
  fidelity: 'Fidelity',
};

const QUALITY_SCALE_BOOST: Record<
  (typeof REST_DICE_QUALITY_IDS)[number],
  number
> = {
  performance: 0.92,
  balanced: 1.12,
  fidelity: 1.34,
};

export const RestDicePreferencesSchema = z.object({
  /** When false, apply roll results instantly (no 3D animation). */
  enabled: z.boolean().default(true),
  scale: RestDiceScaleSchema.default('large'),
  lookPreset: z.string().default(DEFAULT_REST_DICE_STUDIO_PRESET_ID),
  colorset: RestDiceColorsetSchema.default('bronze'),
  material: RestDiceMaterialSchema.default('plastic'),
  /** Optional global texture override (empty = colorset default). */
  themeTexture: z.string().default(''),
  /** Optional pip / edge color (#rrggbb). Requires customFaceColors. */
  foregroundColor: z.string().optional(),
  /** Optional face background (#rrggbb). Requires customFaceColors. */
  backgroundColor: z.string().optional(),
  /** Override hinge / edge band color on supported presets & custom faces. */
  customEdgeColor: z.boolean().default(false),
  edgeColor: z.string().optional(),
  /** Solid polished edge band; off = thinner outline-style hinges. */
  filledEdges: z.boolean().default(true),
  /** When false, color theme + material from dice-box are used as-is. */
  customFaceColors: z.boolean().default(false),
  /** Full-viewport backdrop during 3D rolls. Off = transparent (sheet shows through). */
  customSceneBackground: z.boolean().default(false),
  /** Roll backdrop color (#rrggbb). Requires customSceneBackground. */
  sceneBackgroundColor: z.string().optional(),
  /** Roll backdrop opacity (0–100). Requires customSceneBackground. */
  sceneBackgroundOpacity: z.number().min(0).max(100).default(72),
  /** Center lift reveal with result below the die (D&D table style). */
  cinematicReveal: z.boolean().default(true),
  /** Show total under the die during cinematic reveal. */
  showResultBelow: z.boolean().default(true),
  /** Legacy caption above the viewport during physics roll. */
  showRollHud: z.boolean().default(false),
  shadows: z.boolean().default(true),
  /** performance / balanced / fidelity — canvas DPR + die mesh scale. */
  quality: z
    .preprocess(
      val => (val === 'sharp' ? 'balanced' : val),
      RestDiceQualitySchema
    )
    .default('fidelity'),
  /** v1 = legacy balanced/sharp; v2+ = performance/balanced/fidelity. */
  qualityVersion: z.number().int().min(1).optional(),
  /** Dice collision + surface sounds (requires copied assets). */
  sounds: z.boolean().default(true),
  soundVolume: z.number().min(0).max(100).default(80),
  /** 0.5 = half speed, 2 = double speed (physics + cinematic). */
  animationSpeed: z.number().min(0.5).max(2).default(1),
  /** auto maps hit sounds from material (plastic → clack, metal → clink). */
  soundMaterial: z
    .enum(['auto', 'plastic', 'metal', 'wood', 'coin'])
    .default('auto'),
  /** Throw impulse multiplier (independent of dice size). */
  throwStrength: z.number().min(0.6).max(2).default(1),
  /** Gravity scale (1 = default tabletop). */
  physicsGravity: z.number().min(0.5).max(1.5).default(1),
  /** Collision bounciness (restitution). */
  physicsBounce: z.number().min(0.15).max(0.95).default(0.52),
  /** Table / dice friction. */
  physicsFriction: z.number().min(0.2).max(0.9).default(0.58),
  /** Linear + angular damping (spin decay). */
  physicsSpin: z.number().min(0.05).max(0.35).default(0.12),
  /** Key light brightness multiplier on studio base intensity. */
  lightBrightness: z.number().min(0.4).max(2.2).default(1),
  /** Horizontal orbit of key light (degrees). */
  lightAzimuth: z.number().min(0).max(360).default(145),
  /** Vertical angle of key light above the table (degrees). */
  lightElevation: z.number().min(20).max(85).default(78),
  /** Key light distance as multiple of viewport span. */
  lightDistance: z.number().min(1.6).max(4.5).default(2.65),
  /** Ambient fill relative to key light (0–1). Side rims are added in code. */
  lightFill: z.number().min(0.15).max(1).default(0.4),
});

export type RestDiceColorset = z.infer<typeof RestDiceColorsetSchema>;
export type RestDiceMaterial = z.infer<typeof RestDiceMaterialSchema>;
export type RestDiceScale = z.infer<typeof RestDiceScaleSchema>;
export type RestDiceQuality = z.infer<typeof RestDiceQualitySchema>;
export type RestDicePreferences = z.infer<typeof RestDicePreferencesSchema>;

export const DEFAULT_REST_DICE_PREFERENCES: RestDicePreferences =
  RestDicePreferencesSchema.parse({});

const SCALE_CONFIG: Record<
  RestDiceScale,
  { strength: number; baseScale: number }
> = {
  small: { strength: 0.95, baseScale: 78 },
  medium: { strength: 1.2, baseScale: 95 },
  large: { strength: 1.45, baseScale: 110 },
  huge: { strength: 1.75, baseScale: 128 },
};

const HEX_COLOR = /^#([0-9a-fA-F]{6})$/;

const LEGACY_COLORSET_MAP: Record<string, RestDiceColorset> = {
  red: 'bloodmoon',
};

function isHexColor(value: string | undefined): value is string {
  return !!value && HEX_COLOR.test(value);
}

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const value = hex.slice(1);
  return {
    r: Number.parseInt(value.slice(0, 2), 16),
    g: Number.parseInt(value.slice(2, 4), 16),
    b: Number.parseInt(value.slice(4, 6), 16),
  };
}

/** Strip pip/face overrides so theme presets and materials apply cleanly. */
export function withoutRestDiceCustomFaceColors<
  T extends Partial<RestDicePreferences>,
>(patch: T): T {
  return {
    ...patch,
    customFaceColors: false,
    foregroundColor: undefined,
    backgroundColor: undefined,
  };
}

function hasActiveCustomEdgeColor(prefs: RestDicePreferences): boolean {
  return prefs.customEdgeColor === true && isHexColor(prefs.edgeColor);
}

function hasActiveCustomFaceColors(prefs: RestDicePreferences): boolean {
  return (
    prefs.customFaceColors === true &&
    isHexColor(prefs.foregroundColor) &&
    isHexColor(prefs.backgroundColor)
  );
}

function hasActiveSceneBackground(prefs: RestDicePreferences): boolean {
  return (
    prefs.customSceneBackground === true &&
    isHexColor(prefs.sceneBackgroundColor)
  );
}

export function sanitizeRestDiceMaterial(
  material: string | undefined
): RestDiceMaterial {
  if (material === 'glass') return 'plastic';
  if (
    material &&
    REST_DICE_MATERIAL_IDS.includes(material as RestDiceMaterial)
  ) {
    return material as RestDiceMaterial;
  }
  return DEFAULT_REST_DICE_PREFERENCES.material;
}

/** Map saved/legacy colorset strings to a library-supported id. */
export function sanitizeRestDiceColorset(
  colorset: string | undefined
): RestDiceColorset {
  if (!colorset) return DEFAULT_REST_DICE_PREFERENCES.colorset;
  if (LEGACY_COLORSET_MAP[colorset]) return LEGACY_COLORSET_MAP[colorset];
  if (REST_DICE_COLORSET_IDS.includes(colorset as RestDiceColorset)) {
    return colorset as RestDiceColorset;
  }
  return DEFAULT_REST_DICE_PREFERENCES.colorset;
}

/** Map saved quality strings (incl. legacy sharp / v1 balanced). */
export function sanitizeRestDiceQuality(
  quality: string | undefined,
  qualityVersion?: number
): RestDiceQuality {
  const version = qualityVersion ?? 2;

  if (version >= 2) {
    if (quality === 'sharp') return 'balanced';
    if (quality && REST_DICE_QUALITY_IDS.includes(quality as RestDiceQuality)) {
      return quality as RestDiceQuality;
    }
    return 'balanced';
  }

  if (quality === 'sharp') return 'balanced';
  if (quality === 'balanced') return 'performance';
  if (quality && REST_DICE_QUALITY_IDS.includes(quality as RestDiceQuality)) {
    return quality as RestDiceQuality;
  }

  return 'balanced';
}

const LEGACY_LOOK_PRESET_MAP: Record<string, string> = {
  bg3: 'larian-gold',
  astral: 'astral-sea',
  radiant: 'radiant-ivory',
};

export function sanitizeRestDiceLookPreset(
  lookPreset: string | undefined
): string {
  if (!lookPreset) return DEFAULT_REST_DICE_STUDIO_PRESET_ID;
  if (LEGACY_LOOK_PRESET_MAP[lookPreset]) {
    return LEGACY_LOOK_PRESET_MAP[lookPreset];
  }
  return lookPreset;
}

function fallbackStudioLighting(
  material: RestDiceMaterial,
  shadows: boolean
): {
  lightIntensity: number;
  colorSpotlight: number;
  surface: string;
} {
  const base =
    material === 'metal'
      ? { lightIntensity: 1.06, colorSpotlight: 0xefdfd5 }
      : material === 'wood'
        ? { lightIntensity: 0.96, colorSpotlight: 0xe8dcc8 }
        : { lightIntensity: 0.9, colorSpotlight: 0xefdfd5 };

  return {
    lightIntensity: shadows ? base.lightIntensity + 0.06 : base.lightIntensity,
    colorSpotlight: base.colorSpotlight,
    surface: resolveRestDiceTableSurface(material, 'green-felt'),
  };
}

export function restDiceQualityScaleBoost(quality: RestDiceQuality): number {
  return QUALITY_SCALE_BOOST[quality];
}

/** Canvas devicePixelRatio cap for each quality tier (browser only). */
export function resolveRestDicePixelRatio(quality: RestDiceQuality): number {
  if (typeof window === 'undefined') {
    return quality === 'performance' ? 1 : quality === 'balanced' ? 1.5 : 2;
  }

  const dpr = window.devicePixelRatio || 1;
  switch (quality) {
    case 'performance':
      return 1;
    case 'balanced':
      return Math.min(dpr, 1.5);
    case 'fidelity':
      return Math.min(dpr, 2);
  }
}

export function buildRestDiceNotation(
  dice: Array<{ rolled: number; sides?: number }>,
  defaultSides = 4
): string {
  const sides = dice[0]?.sides ?? defaultSides;
  const values = dice.map(d => d.rolled).join(',');
  return `${dice.length}d${sides}@${values}`;
}

export function normalizeRestDicePreferences(
  prefs?: Partial<RestDicePreferences> | null
): RestDicePreferences {
  const merged = {
    ...DEFAULT_REST_DICE_PREFERENCES,
    ...prefs,
  };
  const colorset = sanitizeRestDiceColorset(merged.colorset);
  const material = sanitizeRestDiceMaterial(merged.material);
  const quality = sanitizeRestDiceQuality(
    merged.quality,
    merged.qualityVersion
  );
  const lookPreset = sanitizeRestDiceLookPreset(merged.lookPreset);

  let result: RestDicePreferences = {
    ...merged,
    colorset,
    material,
    quality,
    qualityVersion: 2,
    lookPreset,
    themeTexture: merged.themeTexture ?? '',
  };

  if (!hasActiveCustomFaceColors(result)) {
    result = {
      ...result,
      customFaceColors: false,
      foregroundColor: undefined,
      backgroundColor: undefined,
    };
  } else {
    result = {
      ...result,
      customFaceColors: true,
      foregroundColor: merged.foregroundColor,
      backgroundColor: merged.backgroundColor,
    };
  }

  if (!hasActiveSceneBackground(result)) {
    result = {
      ...result,
      customSceneBackground: false,
      sceneBackgroundColor: undefined,
      sceneBackgroundOpacity: 72,
    };
  } else {
    result = {
      ...result,
      customSceneBackground: true,
      sceneBackgroundColor: merged.sceneBackgroundColor,
      sceneBackgroundOpacity: Math.max(
        0,
        Math.min(100, merged.sceneBackgroundOpacity ?? 72)
      ),
    };
  }

  if (!hasActiveCustomEdgeColor(result)) {
    result = {
      ...result,
      customEdgeColor: false,
      edgeColor: undefined,
    };
  } else {
    result = {
      ...result,
      customEdgeColor: true,
      edgeColor: merged.edgeColor,
    };
  }

  return result;
}

export interface RestDiceBoxConfig {
  assetPath: string;
  sounds: boolean;
  shadows: boolean;
  theme_colorset: string;
  theme_material: string;
  theme_surface: string;
  theme_texture: string;
  theme_customColorset: Record<string, unknown> | null;
  sound_dieMaterial?: string;
  strength: number;
  baseScale: number;
  gravity_multiplier: number;
  light_intensity: number;
  color_spotlight: number;
  framerate: number;
  volume: number;
}

function resolveRestDiceThemeCustomColorset(
  normalized: RestDicePreferences,
  studio: RestDiceStudioPreset,
  useCustomFace: boolean,
  useStudioColorset: boolean
): Record<string, unknown> | null {
  const edgeOverride = hasActiveCustomEdgeColor(normalized)
    ? normalized.edgeColor
    : undefined;

  if (useCustomFace) {
    const colorset: Record<string, unknown> = {
      name: 'Sheet custom',
      foreground: normalized.foregroundColor!,
      background: normalized.backgroundColor!,
      outline: 'black',
      texture: 'none',
    };
    if (edgeOverride) colorset.edge = edgeOverride;
    return colorset;
  }

  if (useStudioColorset && studio.customColorset) {
    const colorset = {
      ...(studio.customColorset as unknown as Record<string, unknown>),
    };
    if (edgeOverride) colorset.edge = edgeOverride;
    return colorset;
  }

  if (edgeOverride && studio.customColorset) {
    return {
      ...(studio.customColorset as unknown as Record<string, unknown>),
      edge: edgeOverride,
    };
  }

  return null;
}

/** Map sheet prefs → @3d-dice/dice-box-threejs constructor options. */
export function resolveRestDiceBoxConfig(
  prefs?: Partial<RestDicePreferences> | null
): RestDiceBoxConfig {
  const normalized = normalizeRestDicePreferences(prefs);
  const studio =
    getRestDiceStudioPreset(normalized.lookPreset) ??
    resolveRestDiceStudioPreset(normalized);
  const fallback = fallbackStudioLighting(
    normalized.material,
    normalized.shadows
  );
  const scale = SCALE_CONFIG[normalized.scale];
  const scaleBoost = restDiceQualityScaleBoost(normalized.quality);
  const useCustomFace = hasActiveCustomFaceColors(normalized);
  const useStudioColorset =
    !useCustomFace &&
    studio.customColorset &&
    getRestDiceStudioPreset(normalized.lookPreset)?.id === studio.id;

  const speed = Math.max(0.5, Math.min(2, normalized.animationSpeed));
  const onStudioPreset =
    normalized.lookPreset !== 'custom' &&
    !useCustomFace &&
    getRestDiceStudioPreset(normalized.lookPreset)?.id === studio.id;
  const tableSurface = sanitizeRestDiceSurfaceTheme(
    onStudioPreset && studio.surface
      ? studio.surface
      : resolveRestDiceTableSurface(
          normalized.material,
          studio.surface ?? 'green-felt'
        )
  );
  const soundDieMaterial = resolveRestDiceSoundMaterial(
    normalized.material,
    normalized.soundMaterial,
    onStudioPreset ? studio.soundDieMaterial : undefined
  );
  const spotlight = studio.colorSpotlight ?? fallback.colorSpotlight;
  const baseLightIntensity = studio.lightIntensity ?? fallback.lightIntensity;

  const themeCustomColorset = resolveRestDiceThemeCustomColorset(
    normalized,
    studio,
    useCustomFace,
    Boolean(useStudioColorset)
  );

  return {
    assetPath: resolveRestDiceAssetPath(),
    sounds: normalized.sounds,
    volume: normalized.soundVolume,
    shadows: normalized.shadows,
    theme_colorset: normalized.colorset,
    theme_material:
      onStudioPreset && studio.diceShader
        ? studio.diceShader
        : resolveDiceBoxThemeMaterial(normalized.material),
    theme_surface: tableSurface,
    theme_texture: normalized.themeTexture || studio.textureOverride || '',
    theme_customColorset: themeCustomColorset,
    sound_dieMaterial: soundDieMaterial,
    strength: scale.strength * normalized.throwStrength,
    baseScale: Math.round(scale.baseScale * scaleBoost),
    gravity_multiplier: resolveRestDiceGravityMultiplier(normalized),
    light_intensity: resolveRestDiceLightIntensity(
      baseLightIntensity,
      normalized
    ),
    color_spotlight: spotlight,
    framerate: (1 / 60) * speed,
  };
}

export function restDiceAnimationSpeed(
  prefs?: Partial<RestDicePreferences> | null
): number {
  return Math.max(
    0.5,
    Math.min(2, normalizeRestDicePreferences(prefs).animationSpeed)
  );
}

const DEFAULT_CDN_BUCKET = 'game-assets';
const DEFAULT_CDN_PREFIX = 'dice-box-threejs';

function resolveDiceBoxAssetPathFromEnv(): string | undefined {
  const explicit = process.env.NEXT_PUBLIC_DICE_BOX_ASSET_PATH?.trim();
  if (explicit) {
    return explicit.endsWith('/') ? explicit : `${explicit}/`;
  }
  const supabase =
    process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ||
    process.env.VITE_SUPABASE_URL?.trim();
  if (!supabase) return undefined;
  const base = supabase.replace(/\/$/, '');
  return `${base}/storage/v1/object/public/${DEFAULT_CDN_BUCKET}/${DEFAULT_CDN_PREFIX}/`;
}

/** Base URL for dice-box textures + sounds (Supabase Storage CDN). */
export function resolveRestDiceAssetPath(): string {
  return resolveDiceBoxAssetPathFromEnv() ?? '';
}

/** CSS background for the dice viewport host during rolls. */
export function resolveRestDiceSceneBackground(
  prefs?: Partial<RestDicePreferences> | null
): string {
  const normalized = normalizeRestDicePreferences(prefs);
  if (
    normalized.customSceneBackground &&
    isHexColor(normalized.sceneBackgroundColor)
  ) {
    const { r, g, b } = hexToRgb(normalized.sceneBackgroundColor);
    const alpha = normalized.sceneBackgroundOpacity / 100;
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }
  return 'transparent';
}
