export interface DiceBoxInternals {
  diceList: PoseDie[];
  scene: { children: PoseDie[] };
  camera: unknown;
  renderer: { render: (scene: unknown, camera: unknown) => void };
}

export interface Quat {
  x: number;
  y: number;
  z: number;
  w: number;
}

interface PoseDie {
  body?: {
    quaternion: Quat & {
      set?: (x: number, y: number, z: number, w: number) => void;
    };
  };
  quaternion: Quat & {
    set?: (x: number, y: number, z: number, w: number) => void;
  };
  shape?: string;
  notation?: { type?: string };
  getLastValue?: () => { value?: number };
  getFaceValue?: () => { value?: number };
}

/** One shared “tabletop reveal” pose — triangular face toward camera, apex up. */
const D4_BASE_EULER = {
  x: -0.6154797097,
  y: 2.3561944902,
  z: 0,
} as const;

const D4_VALUE_TWIST = (2 * Math.PI) / 3;

function quatNormalize(q: Quat): Quat {
  const len = Math.hypot(q.x, q.y, q.z, q.w) || 1;
  return { x: q.x / len, y: q.y / len, z: q.z / len, w: q.w / len };
}

function quatFromAxisAngle(
  axis: { x: number; y: number; z: number },
  angle: number
): Quat {
  const half = angle / 2;
  const s = Math.sin(half);
  return quatNormalize({
    x: axis.x * s,
    y: axis.y * s,
    z: axis.z * s,
    w: Math.cos(half),
  });
}

function quatFromEuler(x: number, y: number, z: number): Quat {
  const c1 = Math.cos(x / 2);
  const c2 = Math.cos(y / 2);
  const c3 = Math.cos(z / 2);
  const s1 = Math.sin(x / 2);
  const s2 = Math.sin(y / 2);
  const s3 = Math.sin(z / 2);

  return quatNormalize({
    x: s1 * c2 * c3 + c1 * s2 * s3,
    y: c1 * s2 * c3 - s1 * c2 * s3,
    z: c1 * c2 * s3 + s1 * s2 * c3,
    w: c1 * c2 * c3 - s1 * s2 * s3,
  });
}

function quatMultiply(a: Quat, b: Quat): Quat {
  return quatNormalize({
    x: a.w * b.x + a.x * b.w + a.y * b.z - a.z * b.y,
    y: a.w * b.y - a.x * b.z + a.y * b.w + a.z * b.x,
    z: a.w * b.z + a.x * b.y - a.y * b.x + a.z * b.w,
    w: a.w * b.w - a.x * b.x - a.y * b.y - a.z * b.z,
  });
}

function quatSlerp(a: Quat, b: Quat, t: number): Quat {
  let dot = a.x * b.x + a.y * b.y + a.z * b.z + a.w * b.w;
  let bx = b.x;
  let by = b.y;
  let bz = b.z;
  let bw = b.w;

  if (dot < 0) {
    dot = -dot;
    bx = -bx;
    by = -by;
    bz = -bz;
    bw = -bw;
  }

  if (dot > 0.9995) {
    return quatNormalize({
      x: a.x + t * (bx - a.x),
      y: a.y + t * (by - a.y),
      z: a.z + t * (bz - a.z),
      w: a.w + t * (bw - a.w),
    });
  }

  const theta0 = Math.acos(dot);
  const theta = theta0 * t;
  const sinTheta = Math.sin(theta);
  const sinTheta0 = Math.sin(theta0);
  const s0 = Math.cos(theta) - (dot * sinTheta) / sinTheta0;
  const s1 = sinTheta / sinTheta0;

  return quatNormalize({
    x: s0 * a.x + s1 * bx,
    y: s0 * a.y + s1 * by,
    z: s0 * a.z + s1 * bz,
    w: s0 * a.w + s1 * bw,
  });
}

export function d4PresentationQuaternion(value: number): Quat {
  const clamped = Math.max(1, Math.min(4, Math.round(value)));
  const base = quatFromEuler(D4_BASE_EULER.x, D4_BASE_EULER.y, D4_BASE_EULER.z);
  const twist = quatFromAxisAngle(
    { x: 0, y: 1, z: 0 },
    (clamped - 1) * D4_VALUE_TWIST
  );
  return quatMultiply(twist, base);
}

export function parsePredeterminedRollValues(notation: string): number[] {
  const match = notation.match(/@[\d,]+/);
  if (!match) return [];
  return match[0]
    .slice(1)
    .split(',')
    .map(part => Number.parseInt(part, 10))
    .filter(value => Number.isFinite(value));
}

function dieShape(die: PoseDie): string {
  return die.shape ?? die.notation?.type ?? 'd4';
}

function setDieQuaternion(die: PoseDie, quat: Quat) {
  if (die.body?.quaternion) {
    if (die.body.quaternion.set) {
      die.body.quaternion.set(quat.x, quat.y, quat.z, quat.w);
    } else {
      die.body.quaternion.x = quat.x;
      die.body.quaternion.y = quat.y;
      die.body.quaternion.z = quat.z;
      die.body.quaternion.w = quat.w;
    }
  }

  if (die.quaternion.set) {
    die.quaternion.set(quat.x, quat.y, quat.z, quat.w);
  } else {
    die.quaternion.x = quat.x;
    die.quaternion.y = quat.y;
    die.quaternion.z = quat.z;
    die.quaternion.w = quat.w;
  }
}

function resolveRolledValue(
  die: PoseDie,
  index: number,
  rolledValues: number[]
): number {
  if (rolledValues[index] != null) return rolledValues[index]!;
  const fromDie = die.getLastValue?.()?.value ?? die.getFaceValue?.()?.value;
  if (fromDie != null) return fromDie;
  return 1;
}

export function presentationQuaternionForDie(
  die: PoseDie,
  index: number,
  rolledValues: number[]
): Quat | null {
  const shape = dieShape(die);
  if (shape !== 'd4') return null;
  return d4PresentationQuaternion(resolveRolledValue(die, index, rolledValues));
}

export function syncPresentationMeshes(internals: DiceBoxInternals) {
  internals.renderer.render(internals.scene, internals.camera);
}

export async function animateDiceShowcaseRock(
  internals: DiceBoxInternals,
  durationMs: number,
  onFrame?: () => void
): Promise<void> {
  const dice = internals.diceList as PoseDie[];
  if (!dice.length || durationMs <= 0) return;

  const starts = dice.map(die => ({ ...die.quaternion }));
  /** Gentle Y-axis rock from the physics-settled pose — keeps the rolled face visible. */
  const maxAngle = Math.PI * 0.22;

  const start = performance.now();
  await new Promise<void>(resolve => {
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / durationMs);
      const eased = 1 - (1 - t) ** 3;
      const angle = maxAngle * Math.sin(eased * Math.PI);
      const spin = quatFromAxisAngle({ x: 0, y: 1, z: 0 }, angle);
      for (let i = 0; i < dice.length; i++) {
        setDieQuaternion(dice[i], quatMultiply(spin, starts[i]));
      }
      syncPresentationMeshes(internals);
      onFrame?.();
      if (t < 1) requestAnimationFrame(tick);
      else resolve();
    };
    requestAnimationFrame(tick);
  });
}

export async function orientDiceToPresentationPose(
  internals: DiceBoxInternals,
  rolledValues: number[],
  durationMs: number,
  onFrame?: () => void
): Promise<void> {
  const dice = internals.diceList as PoseDie[];
  if (!dice.length) return;

  const starts = dice.map(die => ({ ...die.quaternion }));
  const targets = dice.map((die, index) =>
    presentationQuaternionForDie(die, index, rolledValues)
  );

  if (targets.every(target => target == null)) return;

  if (durationMs <= 0) {
    for (let i = 0; i < dice.length; i++) {
      const target = targets[i];
      if (!target) continue;
      setDieQuaternion(dice[i], target);
    }
    syncPresentationMeshes(internals);
    onFrame?.();
    return;
  }

  const start = performance.now();
  await new Promise<void>(resolve => {
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / durationMs);
      const eased = 1 - (1 - t) ** 3;
      for (let i = 0; i < dice.length; i++) {
        const target = targets[i];
        if (!target) continue;
        setDieQuaternion(dice[i], quatSlerp(starts[i], target, eased));
      }
      syncPresentationMeshes(internals);
      onFrame?.();
      if (t < 1) requestAnimationFrame(tick);
      else resolve();
    };
    requestAnimationFrame(tick);
  });
}
