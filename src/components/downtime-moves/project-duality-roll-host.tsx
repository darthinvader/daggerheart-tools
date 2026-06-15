import { type ReactNode, useCallback, useRef, useState } from 'react';

import {
  RestDiceBounceLayer,
  type RestDiceBounceRequest,
} from '@/components/rest/rest-dice-bounce';
import { useWarmRestDice } from '@/hooks/use-warm-rest-dice';
import {
  buildRestDiceNotation,
  type RestDicePreferences,
} from '@/lib/character-sheet/rest-dice-prefs';
import { dualityRollPresentation } from '@/lib/character-sheet/rest-dice-presentation';
import { resolveDualityRoll, rollDuality } from '@/lib/mechanics/dice-engine';
import type { ResolvedDualityRoll } from '@/lib/schemas/dice';

export interface ProjectRollOutcome {
  projectId: string;
  result: ResolvedDualityRoll;
}

interface ProjectDualityRollHostProps {
  dicePrefs?: Partial<RestDicePreferences> | null;
  onHopeChange?: (delta: number) => void;
  onStressClear?: () => void;
  children: (startRoll: (projectId: string) => void) => ReactNode;
  onRollOutcome: (outcome: ProjectRollOutcome) => void;
}

/**
 * Runs a 2d12 duality roll with the sheet's 3D dice (when enabled) and
 * delivers the resolved result to the project row for success/failure pick.
 */
export function ProjectDualityRollHost({
  dicePrefs,
  onHopeChange,
  onStressClear,
  children,
  onRollOutcome,
}: ProjectDualityRollHostProps) {
  useWarmRestDice(dicePrefs);
  const [bounceRequest, setBounceRequest] =
    useState<RestDiceBounceRequest | null>(null);
  const pendingProjectRef = useRef<{
    id: string;
    result: ResolvedDualityRoll;
  } | null>(null);

  const startRoll = useCallback(
    (projectId: string) => {
      if (bounceRequest) return;

      const raw = rollDuality(0);
      const resolved = resolveDualityRoll(raw);

      const applyHopeFear = () => {
        if (resolved.hopeGenerated > 0) {
          onHopeChange?.(resolved.hopeGenerated);
        }
        if (resolved.clearsStress) {
          onStressClear?.();
        }
      };

      pendingProjectRef.current = { id: projectId, result: resolved };

      setBounceRequest({
        id: `project-roll-${projectId}-${Date.now()}`,
        label: 'Project action roll',
        dice: [{ rolled: resolved.hopeDie }, { rolled: resolved.fearDie }],
        notation: buildRestDiceNotation(
          [
            { rolled: resolved.hopeDie, sides: 12 },
            { rolled: resolved.fearDie, sides: 12 },
          ],
          12
        ),
        presentation: dualityRollPresentation(
          resolved.hopeDie,
          resolved.fearDie,
          resolved.modifier
        ),
        onApply: applyHopeFear,
        onDismiss: () => {
          setBounceRequest(null);
          const pending = pendingProjectRef.current;
          pendingProjectRef.current = null;
          if (pending) {
            onRollOutcome({
              projectId: pending.id,
              result: pending.result,
            });
          }
        },
      });
    },
    [bounceRequest, onHopeChange, onStressClear, onRollOutcome]
  );

  return (
    <>
      {/* Render prop: startRoll only reads refs when invoked from a click handler. */}
      {/* eslint-disable-next-line react-hooks/refs -- callback is not invoked during render */}
      {children(startRoll)}
      {bounceRequest ? (
        <RestDiceBounceLayer request={bounceRequest} dicePrefs={dicePrefs} />
      ) : null}
    </>
  );
}
