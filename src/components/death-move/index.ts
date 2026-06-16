export type { DeathMoveState } from './types';
export { DeathMoveModal } from './death-move-modal';
export { DeathMoveSubsection } from './death-move-subsection';
export { DeathStatusIndicator } from './death-status-indicator';
export {
  applyDeathMoveClearing,
  dismissDeathMoveSubsection,
  markDeathMovePending,
  shouldShowDeathSubsection,
  syncDeathStateForHpChange,
  syncDeathStateOnHpRecover,
} from './death-move-utils';
