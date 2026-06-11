import type { RestDicePreferences } from '@/lib/character-sheet/rest-dice-prefs';

type DiceBox = import('@3d-dice/dice-box-threejs').default;

interface Vec3Like {
  set: (x: number, y: number, z: number) => void;
}

interface SpotLightLike {
  position: Vec3Like;
  target: { position: Vec3Like };
  intensity: number;
  castShadow: boolean;
  angle?: number;
  penumbra?: number;
  distance?: number;
  color?: { setHex: (hex: number) => void };
}

interface AmbientLightLike {
  intensity: number;
}

interface DieNode {
  body?: {
    position: { x: number; y: number; z: number };
    quaternion: unknown;
  };
  position?: {
    set: (x: number, y: number, z: number) => void;
    copy?: (v: { x: number; y: number; z: number }) => void;
  };
  quaternion?: { copy: (q: unknown) => void };
  visible?: boolean;
  castShadow?: boolean;
}

interface SceneLike {
  add: (obj: unknown) => void;
  children?: unknown[];
}

interface DiceBoxPaintInternals {
  display?: { containerWidth?: number; containerHeight?: number };
  light?: SpotLightLike;
  light_amb?: AmbientLightLike;
  renderer?: {
    shadowMap?: { enabled: boolean };
    render: (scene: unknown, camera: unknown) => void;
  };
  desk?: { receiveShadow?: boolean };
  diceList?: DieNode[];
  scene?: SceneLike;
  camera?: unknown;
}

interface RestDiceSideRig {
  leftRim: SpotLightLike;
  rightRim: SpotLightLike;
  topFill: SpotLightLike;
  frontGloss: SpotLightLike;
}

const sideRigs = new WeakMap<object, RestDiceSideRig>();

const REST_DICE_RIM_TAG = '__restDiceRim';

function lightPositionFromAngles(
  dist: number,
  azimuthDeg: number,
  elevationDeg: number
) {
  const az = (azimuthDeg * Math.PI) / 180;
  const el = (elevationDeg * Math.PI) / 180;
  return {
    x: dist * Math.cos(el) * Math.cos(az),
    y: dist * Math.cos(el) * Math.sin(az),
    z: dist * Math.sin(el),
  };
}

function ensureSideRig(
  internals: DiceBoxPaintInternals
): RestDiceSideRig | null {
  const keyLight = internals.light;
  const scene = internals.scene;
  if (!keyLight || !scene) return null;

  let rig = sideRigs.get(keyLight as object);
  if (rig) return rig;

  const SpotLightCtor = keyLight.constructor as new (
    color: number,
    intensity: number
  ) => SpotLightLike;

  rig = {
    leftRim: new SpotLightCtor(0xffe8c8, 0),
    rightRim: new SpotLightCtor(0xc8dcff, 0),
    topFill: new SpotLightCtor(0xffffff, 0),
    frontGloss: new SpotLightCtor(0xfff8f0, 0),
  };

  for (const light of [
    rig.leftRim,
    rig.rightRim,
    rig.topFill,
    rig.frontGloss,
  ]) {
    (light as { userData?: Record<string, unknown> }).userData = {
      [REST_DICE_RIM_TAG]: true,
    };
    light.angle = Math.PI / 2.8;
    light.penumbra = 0.55;
    light.castShadow = false;
    scene.add(light);
    scene.add(light.target);
  }

  sideRigs.set(keyLight as object, rig);
  return rig;
}

/** Sync only dice meshes — not desk/walls/other scene children. */
function syncDiceMeshes(internals: DiceBoxPaintInternals) {
  for (const die of internals.diceList ?? []) {
    if (!die.body || !die.position) continue;
    if (die.position.copy) {
      die.position.copy(die.body.position);
    } else {
      die.position.set(
        die.body.position.x,
        die.body.position.y,
        die.body.position.z
      );
    }
    die.quaternion?.copy?.(die.body.quaternion);
    if (die.visible === false) {
      die.visible = true;
    }
  }
}

export function resolveRestDiceLightIntensity(
  baseIntensity: number,
  prefs: Pick<RestDicePreferences, 'lightBrightness'>
): number {
  return baseIntensity * prefs.lightBrightness;
}

/** Overhead key + warm/cool side rims + top fill (VTT studio rig). */
export function applyRestDiceLighting(
  box: DiceBox,
  prefs: Pick<
    RestDicePreferences,
    | 'shadows'
    | 'lightBrightness'
    | 'lightAzimuth'
    | 'lightElevation'
    | 'lightDistance'
    | 'lightFill'
  >,
  baseIntensity: number,
  spotlightColor?: number
) {
  const internals = box as unknown as DiceBoxPaintInternals;
  const width = internals.display?.containerWidth ?? 800;
  const height = internals.display?.containerHeight ?? 600;
  const span = Math.max(width, height);
  const dist = span * prefs.lightDistance;
  const keyPos = lightPositionFromAngles(
    dist,
    prefs.lightAzimuth,
    prefs.lightElevation
  );
  const keyIntensity = resolveRestDiceLightIntensity(baseIntensity, prefs);
  const fillIntensity = keyIntensity * prefs.lightFill;

  if (internals.renderer?.shadowMap) {
    internals.renderer.shadowMap.enabled = prefs.shadows;
  }

  const renderer = internals.renderer as
    | (NonNullable<DiceBoxPaintInternals['renderer']> & {
        transmissionResolutionScale?: number;
      })
    | undefined;
  if (renderer?.transmissionResolutionScale != null) {
    renderer.transmissionResolutionScale = 0.75;
  }
  if (renderer?.setClearColor) {
    renderer.setClearColor(0x000000, 0);
  }

  if (internals.light) {
    internals.light.position.set(keyPos.x, keyPos.y, keyPos.z);
    internals.light.intensity = keyIntensity;
    internals.light.castShadow = prefs.shadows;
    internals.light.target.position.set(0, 0, 0);
    if (spotlightColor != null && internals.light.color?.setHex) {
      internals.light.color.setHex(spotlightColor);
    }
  }

  if (internals.light_amb) {
    internals.light_amb.intensity = fillIntensity * 0.42;
  }

  const rig = ensureSideRig(internals);
  if (rig) {
    const sideDist = dist * 0.88;
    const sideLift = span * 0.28;
    const topDist = dist * 1.08;
    const frontZ = span * 0.72;

    rig.leftRim.intensity = keyIntensity * 0.58;
    rig.leftRim.position.set(-sideDist, sideLift, span * 0.42);
    rig.leftRim.target.position.set(0, 0, 0);

    rig.rightRim.intensity = keyIntensity * 0.52;
    rig.rightRim.position.set(sideDist, -sideLift * 0.25, span * 0.38);
    rig.rightRim.target.position.set(0, 0, 0);

    rig.topFill.intensity = keyIntensity * 0.44;
    rig.topFill.position.set(0, 0, topDist);
    rig.topFill.target.position.set(0, 0, 0);

    rig.frontGloss.intensity = keyIntensity * 0.36;
    rig.frontGloss.position.set(0, span * 0.08, frontZ);
    rig.frontGloss.target.position.set(0, 0, 0);
  }

  if (internals.desk) {
    internals.desk.receiveShadow = prefs.shadows;
  }

  for (const die of internals.diceList ?? []) {
    die.castShadow = prefs.shadows;
  }

  const rendererFinal = internals.renderer;
  if (rendererFinal?.render && internals.scene && internals.camera) {
    rendererFinal.render(internals.scene, internals.camera);
  }
}

export function paintRestDiceFrame(box: DiceBox) {
  const internals = box as unknown as DiceBoxPaintInternals;
  syncDiceMeshes(internals);
  const renderer = internals.renderer;
  if (renderer?.render && internals.scene && internals.camera) {
    try {
      renderer.render(internals.scene, internals.camera);
    } catch {
      /* ignore lost context */
    }
  }
}
