import type { BARD } from './bard';
import type { DRUID } from './druid';
import type { GUARDIAN } from './guardian';
import type { RANGER } from './ranger';
import type { ROGUE } from './rogue';
import type { SERAPH } from './seraph';
import type { SORCERER } from './sorcerer';
import type { WARRIOR } from './warrior';
import type { WIZARD } from './wizard';

export type GameClass =
  | typeof BARD
  | typeof DRUID
  | typeof GUARDIAN
  | typeof RANGER
  | typeof ROGUE
  | typeof SERAPH
  | typeof SORCERER
  | typeof WARRIOR
  | typeof WIZARD;

export type GameSubclass = GameClass['subclasses'][number];
