import type DiceBox from '@3d-dice/dice-box-threejs';

import { paintRestDiceFrame } from '@/lib/character-sheet/rest-dice-lighting';

type Vec3 = { x: number; y: number; z: number };

interface DieNode {
  body?: {
    position: Vec3 & { set: (x: number, y: number, z: number) => void };
    velocity?: { set: (x: number, y: number, z: number) => void };
    angularVelocity?: { set: (x: number, y: number, z: number) => void };
    sleep?: () => void;
  };
  position: Vec3 & { set: (x: number, y: number, z: number) => void };
}

interface DiceBoxInternals {
  diceList: DieNode[];
}

/** Screen-center XY — aligned with `.rest-dice-reveal-glow-ring` (50%, 50%). */
export const PRESENTATION_CENTER_XY = { x: 0, y: 18 } as const;

const CINEMATIC_DURATIONS = {
  postRollBeat: 480,
  glideToCenter: 560,
} as const;

function asInternals(box: DiceBox): DiceBoxInternals {
  return box as unknown as DiceBoxInternals;
}

function easeOutCubic(t: number): number {
  return 1 - (1 - t) ** 3;
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
}

function scaleDuration(ms: number, speed: number): number {
  return Math.round(ms / Math.max(0.5, Math.min(2, speed)));
}

async function animate(
  durationMs: number,
  onFrame: (t: number) => void,
  easing: (t: number) => number = easeInOutCubic
): Promise<void> {
  if (durationMs <= 0) return;
  const start = performance.now();
  return new Promise(resolve => {
    const tick = (now: number) => {
      const raw = Math.min(1, (now - start) / durationMs);
      onFrame(easing(raw));
      if (raw < 1) requestAnimationFrame(tick);
      else resolve();
    };
    requestAnimationFrame(tick);
  });
}

export function centerOffsets(
  count: number,
  spread: number
): Array<{ x: number; y: number }> {
  if (count <= 1) return [{ ...PRESENTATION_CENTER_XY }];
  return Array.from({ length: count }, (_, i) => {
    const angle = (i / count) * Math.PI * 2 - Math.PI / 2;
    return {
      x: PRESENTATION_CENTER_XY.x + Math.cos(angle) * spread,
      y: PRESENTATION_CENTER_XY.y + Math.sin(angle) * spread * 0.45,
    };
  });
}

function freezeDieBody(die: DieNode) {
  die.body?.velocity?.set(0, 0, 0);
  die.body?.angularVelocity?.set(0, 0, 0);
  die.body?.sleep?.();
}

function setDiePos(die: DieNode, x: number, y: number, z: number) {
  die.body?.position.set(x, y, z);
  die.position.set(x, y, z);
  freezeDieBody(die);
}

/**
 * After physics: brief beat → glide XY to glow center (keep settled Z).
 * No camera, rotation, or Z lift — those broke dice visibility.
 */
export async function playRestDiceCinematic(
  box: DiceBox,
  options?: { animationSpeed?: number; notation?: string }
): Promise<void> {
  void options?.notation;
  const speed = options?.animationSpeed ?? 1;
  const internals = asInternals(box);
  const dice = internals.diceList;
  if (!dice.length) return;

  await new Promise(resolve =>
    window.setTimeout(
      resolve,
      scaleDuration(CINEMATIC_DURATIONS.postRollBeat, speed)
    )
  );

  const starts = dice.map(die => ({
    x: die.body?.position.x ?? die.position.x,
    y: die.body?.position.y ?? die.position.y,
    z: die.body?.position.z ?? die.position.z,
  }));
  const targets = centerOffsets(dice.length, dice.length > 1 ? 38 : 0);

  await animate(scaleDuration(CINEMATIC_DURATIONS.glideToCenter, speed), t => {
    const progress = easeOutCubic(t);
    for (let i = 0; i < dice.length; i++) {
      const s = starts[i];
      const target = targets[i];
      setDiePos(
        dice[i],
        s.x + (target.x - s.x) * progress,
        s.y + (target.y - s.y) * progress,
        s.z
      );
    }
    paintRestDiceFrame(box);
  });

  for (let i = 0; i < dice.length; i++) {
    const target = targets[i];
    setDiePos(dice[i], target.x, target.y, starts[i].z);
  }
  paintRestDiceFrame(box);
}
