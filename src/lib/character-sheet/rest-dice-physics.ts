import type { RestDicePreferences } from '@/lib/character-sheet/rest-dice-prefs';

export const REST_DICE_BASE_GRAVITY = 420;

type DiceBox = import('@3d-dice/dice-box-threejs').default;

interface CannonContactMaterial {
  restitution?: number;
  friction?: number;
}

interface CannonContactEntry {
  contactMaterial?: CannonContactMaterial;
}

interface CannonBody {
  linearDamping?: number;
  angularDamping?: number;
}

interface DiceBoxPhysicsInternals {
  world?: {
    gravity?: { set: (x: number, y: number, z: number) => void };
    contactMaterials?: CannonContactEntry[];
  };
  diceList?: Array<{ body?: CannonBody }>;
}

export function resolveRestDiceGravityMultiplier(
  prefs: Pick<RestDicePreferences, 'physicsGravity'>
): number {
  return REST_DICE_BASE_GRAVITY * prefs.physicsGravity;
}

export function applyRestDicePhysics(
  box: DiceBox,
  prefs: Pick<
    RestDicePreferences,
    'physicsGravity' | 'physicsBounce' | 'physicsFriction' | 'physicsSpin'
  >
) {
  const internals = box as unknown as DiceBoxPhysicsInternals;
  const world = internals.world;
  if (!world?.gravity?.set) return;

  world.gravity.set(0, 0, -9.8 * resolveRestDiceGravityMultiplier(prefs));

  for (const entry of world.contactMaterials ?? []) {
    const contact = entry.contactMaterial;
    if (!contact) continue;
    contact.restitution = prefs.physicsBounce;
    contact.friction = prefs.physicsFriction;
  }

  for (const die of internals.diceList ?? []) {
    if (!die.body) continue;
    die.body.linearDamping = prefs.physicsSpin;
    die.body.angularDamping = prefs.physicsSpin;
  }
}
