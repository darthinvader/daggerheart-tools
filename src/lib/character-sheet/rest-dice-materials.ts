import type {
  RestDiceColorset,
  RestDiceMaterial,
} from '@/lib/character-sheet/rest-dice-prefs';

type DiceBox = import('@3d-dice/dice-box-threejs').default;

/** dice-box shader used for material tuning (includes preset-only glass). */
type DiceShaderTune = RestDiceMaterial | 'glass';

export const REST_DICE_SOUND_MATERIAL_IDS = [
  'auto',
  'plastic',
  'metal',
  'wood',
  'coin',
] as const;

export type RestDiceSoundMaterial =
  (typeof REST_DICE_SOUND_MATERIAL_IDS)[number];

export const REST_DICE_SOUND_MATERIAL_LABELS: Record<
  RestDiceSoundMaterial,
  string
> = {
  auto: 'Auto (match look)',
  plastic: 'Acrylic / plastic clack',
  metal: 'Metal clink',
  wood: 'Wood tap',
  coin: 'Crystal chime',
};

const AUTO_SOUND: Record<RestDiceMaterial, string> = {
  plastic: 'plastic',
  metal: 'metal',
  wood: 'wood',
  none: 'plastic',
};

export interface RestDiceMaterialAppearance {
  filledEdges: boolean;
}

export const DEFAULT_REST_DICE_MATERIAL_APPEARANCE: RestDiceMaterialAppearance =
  { filledEdges: true };

export function resolveRestDiceMaterialAppearance(
  prefs?: Partial<RestDiceMaterialAppearance> | null
): RestDiceMaterialAppearance {
  return {
    filledEdges:
      prefs?.filledEdges ?? DEFAULT_REST_DICE_MATERIAL_APPEARANCE.filledEdges,
  };
}

export function resolveDiceBoxThemeMaterial(
  material: RestDiceMaterial
): string {
  switch (material) {
    case 'plastic':
    case 'none':
      return 'none';
    case 'metal':
      return 'perfectmetal';
    default:
      return material;
  }
}

export function resolveRestDiceSoundMaterial(
  material: RestDiceMaterial,
  pref: RestDiceSoundMaterial = 'auto',
  presetOverride?: string
): string {
  if (pref !== 'auto') return pref;
  if (
    presetOverride &&
    REST_DICE_SOUND_MATERIAL_IDS.includes(
      presetOverride as RestDiceSoundMaterial
    )
  ) {
    return presetOverride;
  }
  return AUTO_SOUND[material];
}

export const REST_DICE_SURFACE_THEME_IDS = [
  'green-felt',
  'blue-felt',
  'red-felt',
  'taverntable',
  'mahogany',
  'stainless',
  'cyberpunk',
  'cagetown',
  'default',
] as const;

export type RestDiceSurfaceTheme = (typeof REST_DICE_SURFACE_THEME_IDS)[number];

const SURFACE_SET = new Set<string>(REST_DICE_SURFACE_THEME_IDS);

const LEGACY_SURFACE: Record<string, RestDiceSurfaceTheme> = {
  felt: 'green-felt',
  metal: 'stainless',
  wood: 'taverntable',
  wood_table: 'taverntable',
  wood_tray: 'cagetown',
};

export function sanitizeRestDiceSurfaceTheme(
  surface: string | undefined
): RestDiceSurfaceTheme {
  if (!surface) return 'green-felt';
  if (SURFACE_SET.has(surface)) return surface as RestDiceSurfaceTheme;
  return LEGACY_SURFACE[surface] ?? 'green-felt';
}

export function resolveRestDiceTableSurface(
  material: RestDiceMaterial,
  presetSurface: string
): RestDiceSurfaceTheme {
  const preset = sanitizeRestDiceSurfaceTheme(presetSurface);
  if (material === 'metal') return 'stainless';
  if (material === 'wood') return 'taverntable';
  return preset;
}

interface MaterialTune {
  roughness?: number;
  metalness?: number;
  envMapIntensity?: number;
  shininess?: number;
  specular?: number;
  clearcoat?: number;
  clearcoatRoughness?: number;
  emissiveIntensity?: number;
  ior?: number;
  thickness?: number;
}

const METALLIC_COLORSETS = new Set<RestDiceColorset>([
  'bronze',
  'black',
  'inspired',
  'bloodmoon',
  'fire',
  'ice',
  'radiant',
]);

const SHADER_TUNES: Record<DiceShaderTune, MaterialTune> = {
  glass: {
    roughness: 0.04,
    metalness: 0,
    clearcoat: 0.65,
    clearcoatRoughness: 0.08,
    envMapIntensity: 1.55,
    ior: 1.52,
    thickness: 0.85,
  },
  plastic: {
    roughness: 0.55,
    metalness: 0.02,
    shininess: 52,
    specular: 0xdddddd,
    envMapIntensity: 0.35,
  },
  metal: {
    metalness: 1,
    roughness: 0.06,
    envMapIntensity: 1.85,
    clearcoat: 0.45,
    clearcoatRoughness: 0.06,
    emissiveIntensity: 0.06,
  },
  wood: {
    roughness: 0.94,
    metalness: 0,
    shininess: 18,
    specular: 0x222222,
    envMapIntensity: 0.2,
  },
  none: {
    shininess: 28,
    specular: 0xaaaaaa,
  },
};

const METALLIC_GLASS: MaterialTune = {
  roughness: 0.07,
  metalness: 0.58,
  clearcoat: 0.88,
  clearcoatRoughness: 0.08,
  envMapIntensity: 1.65,
  emissiveIntensity: 0.04,
  ior: 1.42,
  thickness: 0.5,
};

function resolveShaderTune(
  material: RestDiceMaterial,
  diceShader: string | undefined,
  colorset?: string
): MaterialTune {
  const tuneKey: DiceShaderTune = diceShader === 'glass' ? 'glass' : material;
  const tune = { ...SHADER_TUNES[tuneKey] };
  if (
    tuneKey === 'glass' &&
    colorset &&
    METALLIC_COLORSETS.has(colorset as RestDiceColorset)
  ) {
    return { ...METALLIC_GLASS };
  }
  return tune;
}

function isPhysicalMaterial(mat: Record<string, unknown>): boolean {
  return typeof mat.metalness === 'number' && typeof mat.roughness === 'number';
}

function applyMaterialTune(
  mat: Record<string, unknown>,
  tune: MaterialTune,
  material: RestDiceMaterial
) {
  const physical = isPhysicalMaterial(mat);

  if (physical) {
    if (tune.roughness != null) mat.roughness = tune.roughness;
    if (tune.metalness != null) mat.metalness = tune.metalness;
    if (tune.envMapIntensity != null)
      mat.envMapIntensity = tune.envMapIntensity;
    if (tune.ior != null) mat.ior = tune.ior;
    if (tune.thickness != null) mat.thickness = tune.thickness;
    if (tune.clearcoat != null) mat.clearcoat = tune.clearcoat;
    if (tune.clearcoatRoughness != null) {
      mat.clearcoatRoughness = tune.clearcoatRoughness;
    }
    if (tune.emissiveIntensity != null && mat.emissiveIntensity != null) {
      mat.emissiveIntensity = tune.emissiveIntensity;
    }
    if (material === 'plastic') {
      mat.metalness = 0.02;
      mat.roughness = 0.55;
      mat.clearcoat = 0.08;
    }
  } else {
    if (typeof mat.shininess === 'number' && tune.shininess != null) {
      mat.shininess = tune.shininess;
    }
    if (
      tune.specular != null &&
      mat.specular &&
      typeof (mat.specular as { setHex?: (hex: number) => void }).setHex ===
        'function'
    ) {
      (mat.specular as { setHex: (hex: number) => void }).setHex(tune.specular);
    }
  }

  const map = mat.map as { needsUpdate?: boolean } | null | undefined;
  if (map) map.needsUpdate = true;
  mat.needsUpdate = true;
}

function faceTune(shader: DiceShaderTune, base: MaterialTune): MaterialTune {
  switch (shader) {
    case 'glass':
      return {
        roughness: 0.08,
        metalness: 0,
        clearcoat: 0.82,
        clearcoatRoughness: 0.04,
        envMapIntensity: base.envMapIntensity ?? 1.35,
        ior: 1.5,
        thickness: 0.55,
      };
    case 'metal':
      return {
        metalness: 0.28,
        roughness: 0.22,
        clearcoat: 0.62,
        clearcoatRoughness: 0.08,
        envMapIntensity: 1.45,
      };
    case 'wood':
      return {
        roughness: 0.92,
        metalness: 0,
        clearcoat: 0.06,
        envMapIntensity: 0.22,
      };
    case 'plastic':
    case 'none':
      return { shininess: 48, specular: 0xdddddd };
    default:
      return { shininess: 28, specular: 0xaaaaaa };
  }
}

function edgeTune(
  shader: DiceShaderTune,
  base: MaterialTune,
  filledEdges: boolean
): MaterialTune {
  let tune: MaterialTune;
  switch (shader) {
    case 'glass':
      tune = {
        metalness: 0.42,
        roughness: 0.04,
        clearcoat: 0.98,
        clearcoatRoughness: 0.04,
        envMapIntensity: (base.envMapIntensity ?? 1.2) * 1.25,
        ior: 1.52,
      };
      break;
    case 'metal':
      tune = {
        metalness: 1,
        roughness: 0.03,
        clearcoat: 0.72,
        clearcoatRoughness: 0.04,
        envMapIntensity: 2.1,
        emissiveIntensity: 0.08,
      };
      break;
    case 'wood':
      tune = {
        roughness: 0.88,
        metalness: 0,
        clearcoat: 0.12,
        envMapIntensity: 0.25,
      };
      break;
    default:
      tune = {
        shininess: 64,
        specular: 0xcccccc,
        envMapIntensity: 0.45,
      };
  }

  if (!filledEdges) {
    return {
      ...tune,
      clearcoat: (tune.clearcoat ?? 0.4) * 0.45,
      metalness: (tune.metalness ?? 0) * 0.5,
    };
  }
  return tune;
}

export function resolveRestDiceMaterialTune(
  material: RestDiceMaterial,
  colorset?: string,
  diceShader?: string
): MaterialTune {
  return resolveShaderTune(material, diceShader, colorset);
}

export function enhanceRestDiceMaterials(
  box: DiceBox,
  material: RestDiceMaterial,
  colorset?: string,
  appearance?: Partial<RestDiceMaterialAppearance> | null,
  diceShader?: string
): boolean {
  const look = resolveRestDiceMaterialAppearance(appearance);
  const base = resolveShaderTune(material, diceShader, colorset);
  const shader: DiceShaderTune = diceShader === 'glass' ? 'glass' : material;
  const internals = box as unknown as {
    diceList?: Array<{ material?: unknown }>;
  };
  const dice = internals.diceList ?? [];
  if (dice.length === 0) return false;

  for (const die of dice) {
    const materials = Array.isArray(die.material)
      ? die.material
      : die.material
        ? [die.material]
        : [];
    materials.forEach((entry, index) => {
      if (!entry || typeof entry !== 'object') return;
      const mat = entry as Record<string, unknown>;
      applyMaterialTune(
        mat,
        index === 0
          ? edgeTune(shader, base, look.filledEdges)
          : faceTune(shader, base),
        material
      );
    });
  }

  return true;
}

export function restDiceMaterialStageKey(
  material: RestDiceMaterial,
  colorset: string,
  diceCount: number,
  diceShader: string | undefined,
  appearance?: Partial<RestDiceMaterialAppearance> | null
): string {
  const look = resolveRestDiceMaterialAppearance(appearance);
  return `${material}|${diceShader ?? '-'}|${colorset}|${diceCount}|${look.filledEdges}`;
}
