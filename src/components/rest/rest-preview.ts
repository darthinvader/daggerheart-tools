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

  if (move.category === 'healing') {
    if (move.isFullClear || restType === 'long') {
      const cleared = resources.hpMarked;
      return {
        id,
        icon: '❤️',
        title: move.name,
        before: formatHp(resources.hpMarked, resources.hpMax),
        after: formatHp(0, resources.hpMax),
        note:
          cleared > 0
            ? `Clears all ${cleared} marked HP`
            : 'No HP marked to clear',
      };
    }
    const minRoll = tier + 1;
    const maxRoll = tier + 4;
    const minClear = Math.min(resources.hpMarked, minRoll);
    const maxClear = Math.min(resources.hpMarked, maxRoll);
    return {
      id,
      icon: '❤️',
      title: move.name,
      before: formatHp(resources.hpMarked, resources.hpMax),
      after:
        resources.hpMarked === 0
          ? formatHp(0, resources.hpMax)
          : `Clears ${minClear === maxClear ? `${minClear}` : `${minClear}–${maxClear}`} HP`,
      note: `Rolls 1d4+${tier} (${minRoll}–${maxRoll}) when you apply`,
    };
  }

  if (move.category === 'stress') {
    if (move.isFullClear || restType === 'long') {
      return {
        id,
        icon: '🧠',
        title: move.name,
        before: formatStress(resources.stressCurrent, resources.stressMax),
        after: formatStress(0, resources.stressMax),
        note:
          resources.stressCurrent > 0
            ? `Clears all ${resources.stressCurrent} Stress`
            : 'No Stress to clear',
      };
    }
    const minRoll = tier + 1;
    const maxRoll = tier + 4;
    const minClear = Math.min(resources.stressCurrent, minRoll);
    const maxClear = Math.min(resources.stressCurrent, maxRoll);
    return {
      id,
      icon: '🧠',
      title: move.name,
      before: formatStress(resources.stressCurrent, resources.stressMax),
      after:
        resources.stressCurrent === 0
          ? formatStress(0, resources.stressMax)
          : `Clears ${minClear === maxClear ? `${minClear}` : `${minClear}–${maxClear}`} Stress`,
      note: `Rolls 1d4+${tier} (${minRoll}–${maxRoll}) when you apply`,
    };
  }

  if (move.category === 'armor') {
    if (move.isFullClear || restType === 'long') {
      return {
        id,
        icon: '🛡️',
        title: move.name,
        before: formatArmor(resources.armorMarked, resources.armorTotal),
        after: formatArmor(0, resources.armorTotal),
        note:
          resources.armorMarked > 0
            ? `Repairs all ${resources.armorMarked} armor slots`
            : 'No armor slots marked',
      };
    }
    const minRoll = tier + 1;
    const maxRoll = tier + 4;
    const minClear = Math.min(resources.armorMarked, minRoll);
    const maxClear = Math.min(resources.armorMarked, maxRoll);
    return {
      id,
      icon: '🛡️',
      title: move.name,
      before: formatArmor(resources.armorMarked, resources.armorTotal),
      after:
        resources.armorMarked === 0
          ? formatArmor(0, resources.armorTotal)
          : `Repairs ${minClear === maxClear ? `${minClear}` : `${minClear}–${maxClear}`} slots`,
      note: `Rolls 1d4+${tier} (${minRoll}–${maxRoll}) when you apply`,
    };
  }

  return null;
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
