import type { RestCharacterResources } from './rest-character-resources';
import type { RestMove, RestMoveSelection, RestType } from './types';

export interface RestPreviewLine {
  id: string;
  icon: string;
  title: string;
  before: string;
  after: string;
  note?: string;
}

function formatHp(marked: number, max: number): string {
  return `${marked} of ${max} HP marked`;
}

function formatStress(current: number, max: number): string {
  return `${current} of ${max} Stress`;
}

function formatArmor(marked: number, total: number): string {
  return `${marked} of ${total} armor slots marked`;
}

function formatHope(current: number, max: number): string {
  return `${current} of ${max} Hope`;
}

interface ClearMoveConfig {
  icon: string;
  verb: 'Clears' | 'Repairs';
  unit: string;
  emptyNote: string;
  fullNote: (marked: number) => string;
  getMarked: (resources: RestCharacterResources) => number;
  getMax: (resources: RestCharacterResources) => number;
  format: (marked: number, max: number) => string;
}

const CLEAR_MOVE_CONFIG: Partial<
  Record<RestMove['category'], ClearMoveConfig>
> = {
  healing: {
    icon: '❤️',
    verb: 'Clears',
    unit: 'HP',
    emptyNote: 'No HP marked to clear',
    fullNote: marked => `Clears all ${marked} marked HP`,
    getMarked: resources => resources.hpMarked,
    getMax: resources => resources.hpMax,
    format: formatHp,
  },
  stress: {
    icon: '🧠',
    verb: 'Clears',
    unit: 'Stress',
    emptyNote: 'No Stress to clear',
    fullNote: marked => `Clears all ${marked} Stress`,
    getMarked: resources => resources.stressCurrent,
    getMax: resources => resources.stressMax,
    format: formatStress,
  },
  armor: {
    icon: '🛡️',
    verb: 'Repairs',
    unit: 'slots',
    emptyNote: 'No armor slots marked',
    fullNote: marked => `Repairs all ${marked} armor slots`,
    getMarked: resources => resources.armorMarked,
    getMax: resources => resources.armorTotal,
    format: formatArmor,
  },
};

function previewClearMove(
  config: ClearMoveConfig,
  move: RestMove,
  restType: RestType,
  tier: number,
  resources: RestCharacterResources,
  id: string
): RestPreviewLine {
  const marked = config.getMarked(resources);
  const max = config.getMax(resources);
  const before = config.format(marked, max);

  if (move.isFullClear || restType === 'long') {
    return {
      id,
      icon: config.icon,
      title: move.name,
      before,
      after: config.format(0, max),
      note: marked > 0 ? config.fullNote(marked) : config.emptyNote,
    };
  }

  const minRoll = tier + 1;
  const maxRoll = tier + 4;
  const minClear = Math.min(marked, minRoll);
  const maxClear = Math.min(marked, maxRoll);
  const range =
    minClear === maxClear ? `${minClear}` : `${minClear}–${maxClear}`;
  return {
    id,
    icon: config.icon,
    title: move.name,
    before,
    after:
      marked === 0
        ? config.format(0, max)
        : `${config.verb} ${range} ${config.unit}`,
    note: `Rolls 1d4+${tier} (${minRoll}–${maxRoll}) when you apply`,
  };
}

function previewSingleMove(
  move: RestMove,
  restType: RestType,
  tier: number,
  resources: RestCharacterResources,
  preparingWithParty: boolean,
  slot: 1 | 2
): RestPreviewLine | null {
  const id = `${move.id}-${slot}`;

  if (move.id === 'prepare') {
    const gain = preparingWithParty ? 2 : 1;
    const next = Math.min(resources.hopeMax, resources.hopeCurrent + gain);
    return {
      id,
      icon: '✨',
      title: move.name,
      before: formatHope(resources.hopeCurrent, resources.hopeMax),
      after: formatHope(next, resources.hopeMax),
      note: preparingWithParty
        ? 'Preparing with the party (+2 Hope)'
        : 'Gain 1 Hope',
    };
  }

  if (move.id === 'work-on-project') {
    return {
      id,
      icon: '📜',
      title: move.name,
      before: 'Project countdown',
      after: 'Advances by 1 step',
      note: 'Needs GM approval for the project',
    };
  }

  const config = CLEAR_MOVE_CONFIG[move.category];
  if (!config) return null;
  return previewClearMove(config, move, restType, tier, resources, id);
}

export function previewRestSelection(
  restType: RestType,
  selection: RestMoveSelection,
  tier: number,
  resources: RestCharacterResources,
  preparingWithParty: boolean
): RestPreviewLine[] {
  const moves = [selection.move1, selection.move2].filter(
    (move): move is RestMove => move !== null
  );

  if (moves.length === 0) {
    return [
      {
        id: 'pick-moves',
        icon: '👆',
        title: 'Pick two moves',
        before: 'Nothing selected yet',
        after: 'Preview appears here',
        note: 'Each rest lets you take exactly 2 downtime moves',
      },
    ];
  }

  if (moves.length === 1) {
    const line = previewSingleMove(
      moves[0]!,
      restType,
      tier,
      resources,
      preparingWithParty,
      1
    );
    return [
      ...(line ? [line] : []),
      {
        id: 'need-second',
        icon: '2️⃣',
        title: 'Second move',
        before: '1 of 2 selected',
        after: 'Choose one more move',
      },
    ];
  }

  const lines: RestPreviewLine[] = [];
  if (selection.move1) {
    const line = previewSingleMove(
      selection.move1,
      restType,
      tier,
      resources,
      preparingWithParty,
      1
    );
    if (line) lines.push(line);
  }
  if (selection.move2) {
    const line = previewSingleMove(
      selection.move2,
      restType,
      tier,
      resources,
      preparingWithParty,
      2
    );
    if (line) lines.push(line);
  }

  if (restType === 'long') {
    lines.push({
      id: 'long-rest-reset',
      icon: '↺',
      title: 'Short rest counter',
      before: 'Counts toward 3 short rests',
      after: 'Resets to 0 / 3',
      note: 'Long rest also refreshes your short rest limit',
    });
  }

  return lines;
}
