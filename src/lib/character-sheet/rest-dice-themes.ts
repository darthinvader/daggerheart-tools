import { DEFAULT_REST_DICE_MATERIAL_APPEARANCE } from '@/lib/character-sheet/rest-dice-materials';
import type {
  RestDiceColorset,
  RestDiceMaterial,
  RestDicePreferences,
} from '@/lib/character-sheet/rest-dice-prefs';

/** Custom colorset payload for @3d-dice/dice-box-threejs `theme_customColorset`. */
export interface RestDiceCustomColorset {
  name: string;
  foreground: string | string[];
  background: string | string[];
  outline: string | string[];
  edge?: string | string[];
  texture: string | string[];
}

export interface RestDiceRevealGlow {
  inner: string;
  mid: string;
  dust: string;
  spark: string;
  total: string;
}

export interface RestDiceStudioPreset {
  id: string;
  label: string;
  blurb: string;
  category: 'Signature' | 'Damage' | 'Fantasy' | 'Classic' | 'Playful';
  colorset: RestDiceColorset;
  material: RestDiceMaterial;
  /** dice-box shader id for preset polish (e.g. glass) — not a user material. */
  diceShader?: string;
  /** Overrides colorset texture when set (empty = colorset default). */
  textureOverride?: string;
  customColorset?: RestDiceCustomColorset;
  surface: string;
  shadows: boolean;
  lightIntensity: number;
  colorSpotlight: number;
  soundDieMaterial?: string;
  revealGlow: RestDiceRevealGlow;
}

const GOLD_PIPS = ['#FFE7A8', '#FFD98A', '#F5C96E', '#E8B84A'];
const OBSIDIAN_FACE = ['#120e1c', '#181428', '#1e1830', '#141020', '#0e0a16'];
const HOPE_FACE = ['#1a3050', '#234068', '#2a4a78', '#183050'];
const FEAR_FACE = ['#2a1448', '#3a1c62', '#4a2480', '#1e0e38'];

export const REST_DICE_STUDIO_PRESETS: RestDiceStudioPreset[] = [
  {
    id: 'larian-gold',
    label: 'Golden Engraved',
    blurb: 'Warm bronze faces with glass polish — tabletop VTT gold',
    category: 'Signature',
    colorset: 'bronze',
    material: 'plastic',
    diceShader: 'glass',
    surface: 'green-felt',
    shadows: true,
    lightIntensity: 1.24,
    colorSpotlight: 0xf8e4b8,
    soundDieMaterial: 'coin',
    revealGlow: {
      inner: '#fff0c8',
      mid: '#e8c06a',
      dust: '#ffe7a8',
      spark: '#f5d17a',
      total: '#f0c96e',
    },
  },
  {
    id: 'obsidian-gold',
    label: 'Obsidian & Gold',
    blurb: 'Smooth dark faces, engraved gold pips — CRPG dice tray',
    category: 'Signature',
    colorset: 'black',
    material: 'plastic',
    diceShader: 'glass',
    customColorset: {
      name: 'Obsidian Gold',
      foreground: GOLD_PIPS,
      background: OBSIDIAN_FACE,
      outline: '#06040c',
      edge: '#c9a227',
      texture: 'none',
    },
    surface: 'green-felt',
    shadows: true,
    lightIntensity: 1.2,
    colorSpotlight: 0xf0dcc0,
    soundDieMaterial: 'coin',
    revealGlow: {
      inner: '#f5e6c8',
      mid: '#c9a84a',
      dust: '#e8d4a0',
      spark: '#d4af5a',
      total: '#e8c468',
    },
  },
  {
    id: 'hope',
    label: 'Hope',
    blurb: 'Daggerheart hope — gold on deep sapphire',
    category: 'Signature',
    colorset: 'inspired',
    material: 'plastic',
    diceShader: 'glass',
    customColorset: {
      name: 'Hope',
      foreground: ['#FFE566', '#FFD84D', '#FFCC33'],
      background: HOPE_FACE,
      outline: '#0a1528',
      edge: '#5a8ab8',
      texture: 'none',
    },
    surface: 'green-felt',
    shadows: true,
    lightIntensity: 1.18,
    colorSpotlight: 0xc8dff5,
    soundDieMaterial: 'coin',
    revealGlow: {
      inner: '#fff4c8',
      mid: '#6eb5ff',
      dust: '#b8dcff',
      spark: '#ffd866',
      total: '#7ec8ff',
    },
  },
  {
    id: 'fear',
    label: 'Fear',
    blurb: 'Violet dread with pale gold numerals',
    category: 'Signature',
    colorset: 'psychic',
    material: 'plastic',
    diceShader: 'glass',
    customColorset: {
      name: 'Fear',
      foreground: ['#E8D4FF', '#D6B8FF', '#C49AFF'],
      background: FEAR_FACE,
      outline: '#120820',
      edge: '#7a4ab8',
      texture: 'none',
    },
    surface: 'green-felt',
    shadows: true,
    lightIntensity: 1.14,
    colorSpotlight: 0xd8b8ff,
    soundDieMaterial: 'coin',
    revealGlow: {
      inner: '#e8d0ff',
      mid: '#9a5cc8',
      dust: '#c49aff',
      spark: '#b888f0',
      total: '#d6a8ff',
    },
  },
  {
    id: 'astral-sea',
    label: 'Astral Sea',
    blurb: 'Iridescent starfield glass',
    category: 'Fantasy',
    colorset: 'astralsea',
    material: 'plastic',
    diceShader: 'glass',
    surface: 'green-felt',
    shadows: true,
    lightIntensity: 1.16,
    colorSpotlight: 0xd8e8ff,
    soundDieMaterial: 'coin',
    revealGlow: {
      inner: '#e8f0ff',
      mid: '#88a8e8',
      dust: '#b8d0ff',
      spark: '#a0c0f0',
      total: '#98b8f0',
    },
  },
  {
    id: 'frost-crystal',
    label: 'Frost Crystal',
    blurb: 'Ice faces with cold blue spotlight',
    category: 'Damage',
    colorset: 'ice',
    material: 'plastic',
    diceShader: 'glass',
    surface: 'green-felt',
    shadows: true,
    lightIntensity: 1.15,
    colorSpotlight: 0xc8f0ff,
    soundDieMaterial: 'coin',
    revealGlow: {
      inner: '#e8fcff',
      mid: '#60c8e8',
      dust: '#a8e8ff',
      spark: '#78d8f8',
      total: '#68d0f0',
    },
  },
  {
    id: 'ember',
    label: 'Ember',
    blurb: 'Forged fire metal with ember glow',
    category: 'Damage',
    colorset: 'fire',
    material: 'metal',
    surface: 'taverntable',
    shadows: true,
    lightIntensity: 1.1,
    colorSpotlight: 0xffc880,
    soundDieMaterial: 'metal',
    revealGlow: {
      inner: '#ffe0a0',
      mid: '#f08020',
      dust: '#ffb860',
      spark: '#ff9830',
      total: '#f89838',
    },
  },
  {
    id: 'radiant-ivory',
    label: 'Radiant Ivory',
    blurb: 'Clean ivory faces, soft gold pips',
    category: 'Damage',
    colorset: 'radiant',
    material: 'plastic',
    diceShader: 'glass',
    textureOverride: 'none',
    surface: 'green-felt',
    shadows: true,
    lightIntensity: 1.14,
    colorSpotlight: 0xfff0d0,
    soundDieMaterial: 'coin',
    revealGlow: {
      inner: '#fff8e8',
      mid: '#f0d080',
      dust: '#ffe8b0',
      spark: '#f8d890',
      total: '#f0c878',
    },
  },
  {
    id: 'arcane-marble',
    label: 'Arcane Marble',
    blurb: 'Violet stone veining, polished glass',
    category: 'Fantasy',
    colorset: 'psychic',
    material: 'plastic',
    diceShader: 'glass',
    customColorset: {
      name: 'Arcane Marble',
      foreground: ['#F0E8FF', '#E0D0FF'],
      background: ['#2a2048', '#342858', '#3e3068', '#241c40'],
      outline: '#100818',
      texture: 'marble',
    },
    surface: 'green-felt',
    shadows: true,
    lightIntensity: 1.12,
    colorSpotlight: 0xe0c8ff,
    soundDieMaterial: 'coin',
    revealGlow: {
      inner: '#f0e0ff',
      mid: '#8868c0',
      dust: '#c0a0e8',
      spark: '#a880d8',
      total: '#b898e8',
    },
  },
  {
    id: 'stained-glass',
    label: 'Stained Glass',
    blurb: 'Cathedral pane colors, luminous edges',
    category: 'Fantasy',
    colorset: 'rainbow',
    material: 'plastic',
    diceShader: 'glass',
    textureOverride: 'stainedglass',
    surface: 'green-felt',
    shadows: true,
    lightIntensity: 1.2,
    colorSpotlight: 0xfff0e0,
    soundDieMaterial: 'coin',
    revealGlow: {
      inner: '#fff8f0',
      mid: '#d888ff',
      dust: '#ffb8e8',
      spark: '#88d8ff',
      total: '#e8c8ff',
    },
  },
  {
    id: 'dragon-forge',
    label: 'Dragon Forge',
    blurb: 'Scaled metal with chromatic faces',
    category: 'Fantasy',
    colorset: 'bronze',
    material: 'metal',
    textureOverride: 'dragon',
    surface: 'taverntable',
    shadows: true,
    lightIntensity: 1.08,
    colorSpotlight: 0xf0d0a8,
    soundDieMaterial: 'metal',
    revealGlow: {
      inner: '#ffe8c0',
      mid: '#c87830',
      dust: '#e8a860',
      spark: '#d89040',
      total: '#e0a050',
    },
  },
  {
    id: 'blood-ruby',
    label: 'Blood Ruby',
    blurb: 'Deep crimson marble, antique gold',
    category: 'Classic',
    colorset: 'bloodmoon',
    material: 'plastic',
    diceShader: 'glass',
    surface: 'green-felt',
    shadows: true,
    lightIntensity: 1.1,
    colorSpotlight: 0xf0d8a0,
    soundDieMaterial: 'coin',
    revealGlow: {
      inner: '#ffe8b0',
      mid: '#a82028',
      dust: '#e87868',
      spark: '#d84850',
      total: '#e85860',
    },
  },
  {
    id: 'classic-ivory',
    label: 'Classic Ivory',
    blurb: 'Clean plastic tabletop dice',
    category: 'Classic',
    colorset: 'white',
    material: 'plastic',
    textureOverride: 'none',
    surface: 'green-felt',
    shadows: false,
    lightIntensity: 0.92,
    colorSpotlight: 0xf0f0f0,
    soundDieMaterial: 'plastic',
    revealGlow: {
      inner: '#ffffff',
      mid: '#c8c8c8',
      dust: '#e8e8e8',
      spark: '#d0d0d0',
      total: '#909090',
    },
  },
  {
    id: 'glitter-party',
    label: 'Glitter Party',
    blurb: 'Animated sparkle faces — confetti energy',
    category: 'Playful',
    colorset: 'glitterparty',
    material: 'plastic',
    diceShader: 'glass',
    textureOverride: 'glitter',
    surface: 'green-felt',
    shadows: true,
    lightIntensity: 1.22,
    colorSpotlight: 0xfff0f8,
    soundDieMaterial: 'coin',
    revealGlow: {
      inner: '#fff8ff',
      mid: '#ff88d8',
      dust: '#ffd0f0',
      spark: '#88e8ff',
      total: '#f0a8e8',
    },
  },
  {
    id: 'prism-pop',
    label: 'Rainbow Prism',
    blurb: 'Shifting stained-glass panes with crystal clinks',
    category: 'Playful',
    colorset: 'rainbow',
    material: 'plastic',
    diceShader: 'glass',
    textureOverride: 'stainedglass',
    surface: 'stainless',
    shadows: true,
    lightIntensity: 1.24,
    colorSpotlight: 0xfff8e8,
    soundDieMaterial: 'coin',
    revealGlow: {
      inner: '#fff8f0',
      mid: '#ff88cc',
      dust: '#a8f0ff',
      spark: '#ffe866',
      total: '#e8b8ff',
    },
  },
  {
    id: 'disco-stars',
    label: 'Disco Stars',
    blurb: 'Starfield glass with holographic glitter',
    category: 'Playful',
    colorset: 'astralsea',
    material: 'plastic',
    diceShader: 'glass',
    textureOverride: 'glitter',
    surface: 'green-felt',
    shadows: true,
    lightIntensity: 1.2,
    colorSpotlight: 0xe8f0ff,
    soundDieMaterial: 'coin',
    revealGlow: {
      inner: '#f0f8ff',
      mid: '#6888f0',
      dust: '#c0d8ff',
      spark: '#f0a8ff',
      total: '#98b0f8',
    },
  },
];

export type RestDiceStudioPresetId =
  (typeof REST_DICE_STUDIO_PRESETS)[number]['id'];

export const DEFAULT_REST_DICE_STUDIO_PRESET_ID: RestDiceStudioPresetId =
  'larian-gold';

const PRESET_BY_ID = new Map(
  REST_DICE_STUDIO_PRESETS.map(preset => [preset.id, preset])
);

export function getRestDiceStudioPreset(
  id: string | undefined
): RestDiceStudioPreset | undefined {
  if (!id) return undefined;
  return PRESET_BY_ID.get(id);
}

export function resolveRestDiceStudioPreset(
  prefs: Pick<RestDicePreferences, 'lookPreset'>
): RestDiceStudioPreset {
  return (
    getRestDiceStudioPreset(prefs.lookPreset) ??
    PRESET_BY_ID.get(DEFAULT_REST_DICE_STUDIO_PRESET_ID)!
  );
}

/** Match manual tweaks back to a studio preset, else `custom`. */
export function matchRestDiceStudioPreset(
  prefs: RestDicePreferences
): RestDiceStudioPresetId | 'custom' {
  if (prefs.customFaceColors || prefs.lookPreset === 'custom') return 'custom';

  const preset = getRestDiceStudioPreset(prefs.lookPreset);
  if (!preset) return 'custom';
  if (preset.colorset !== prefs.colorset) return 'custom';
  if (preset.material !== prefs.material) return 'custom';
  if (preset.shadows !== prefs.shadows) return 'custom';
  if ((preset.textureOverride ?? '') !== (prefs.themeTexture ?? '')) {
    return 'custom';
  }

  return preset.id;
}

export function studioPresetPatch(
  presetId: RestDiceStudioPresetId
): Partial<RestDicePreferences> {
  const preset = PRESET_BY_ID.get(presetId);
  if (!preset) return {};

  return {
    lookPreset: preset.id,
    colorset: preset.colorset,
    material: preset.material,
    shadows: preset.shadows,
    themeTexture: preset.textureOverride ?? '',
    customFaceColors: false,
    foregroundColor: undefined,
    backgroundColor: undefined,
    customEdgeColor: false,
    edgeColor: undefined,
    ...DEFAULT_REST_DICE_MATERIAL_APPEARANCE,
  };
}

export function applyRestDiceRevealGlowTheme(preset: RestDiceStudioPreset) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.style.setProperty('--rest-dice-glow-inner', preset.revealGlow.inner);
  root.style.setProperty('--rest-dice-glow-mid', preset.revealGlow.mid);
  root.style.setProperty('--rest-dice-glow-dust', preset.revealGlow.dust);
  root.style.setProperty('--rest-dice-glow-spark', preset.revealGlow.spark);
  root.style.setProperty('--rest-dice-glow-total', preset.revealGlow.total);
}

export function clearRestDiceRevealGlowTheme() {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  for (const key of [
    '--rest-dice-glow-inner',
    '--rest-dice-glow-mid',
    '--rest-dice-glow-dust',
    '--rest-dice-glow-spark',
    '--rest-dice-glow-total',
  ]) {
    root.style.removeProperty(key);
  }
}
