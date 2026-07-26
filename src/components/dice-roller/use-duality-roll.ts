import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { resolveDualityRoll, rollDuality } from '@/lib/mechanics/dice-engine';
import type { ResolvedDualityRoll } from '@/lib/schemas/dice';

import type { RollExperience } from './roll-experience';

/** Regex for validating multi-dice notation like "2d6+1d4+3" or "3d8 + 2d6 + 2". */
export const MULTI_DICE_REGEX = /^(\d+d\d+|\d+)(\s*\+\s*(\d+d\d+|\d+))*$/;

interface RollCallbacks {
  onHopeChange?: (delta: number) => void;
  onFearChange?: (delta: number) => void;
  onStressClear?: () => void;
  onSpendHope?: (amount: number) => void;
}

/** Pre-roll resource spending: Hope burns and experience burns. */
function useDualityRollResources({
  currentHope,
  experiences,
}: {
  currentHope?: number;
  experiences?: RollExperience[];
}) {
  const [hopeSpent, setHopeSpent] = useState(0);
  const [burnedExperienceIds, setBurnedExperienceIds] = useState<Set<string>>(
    () => new Set()
  );

  const hasResources =
    currentHope !== undefined ||
    (experiences !== undefined && experiences.length > 0);
  const burnedExperienceBonus = useMemo(
    () =>
      experiences
        ?.filter(e => burnedExperienceIds.has(e.id))
        .reduce((sum, e) => sum + e.value, 0) ?? 0,
    [experiences, burnedExperienceIds]
  );
  const totalHopeSpent = hopeSpent + burnedExperienceIds.size;
  const availableHope = (currentHope ?? 0) - totalHopeSpent;
  const resourceBonus = hopeSpent + burnedExperienceBonus;

  const resetResources = useCallback(() => {
    setHopeSpent(0);
    setBurnedExperienceIds(new Set());
  }, []);

  const toggleExperience = useCallback((id: string) => {
    setBurnedExperienceIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
        // Auto-unspend 1 Hope when deselecting (via set-size cost).
        setHopeSpent(h => Math.max(0, h));
      } else {
        next.add(id);
        // Auto-spend 1 Hope when selecting (via set-size cost).
      }
      return next;
    });
  }, []);

  return {
    hopeSpent,
    setHopeSpent,
    burnedExperienceIds,
    hasResources,
    totalHopeSpent,
    availableHope,
    resourceBonus,
    resetResources,
    toggleExperience,
  };
}

/** Roll execution: the timed d20 pair roll plus its resolved result. */
function useRollExecution({
  effectiveModifier,
  totalHopeSpent,
  hasAdvantage,
  hasDisadvantage,
  effectDieEnabled,
  effectDieNotation,
  onHopeChange,
  onFearChange,
  onStressClear,
  onSpendHope,
}: {
  effectiveModifier: number;
  totalHopeSpent: number;
  hasAdvantage: boolean;
  hasDisadvantage: boolean;
  effectDieEnabled: boolean;
  effectDieNotation: string;
} & RollCallbacks) {
  const [result, setResult] = useState<ResolvedDualityRoll | null>(null);
  const [isRolling, setIsRolling] = useState(false);
  const rollTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (rollTimerRef.current) clearTimeout(rollTimerRef.current);
    };
  }, []);

  const handleRoll = useCallback(() => {
    setIsRolling(true);

    if (totalHopeSpent > 0) {
      onSpendHope?.(totalHopeSpent);
    }

    // Brief delay for animation feel.
    if (rollTimerRef.current) clearTimeout(rollTimerRef.current);
    rollTimerRef.current = setTimeout(() => {
      const rawRoll = rollDuality(effectiveModifier, {
        advantage: hasAdvantage,
        disadvantage: hasDisadvantage,
        effectDie:
          effectDieEnabled && MULTI_DICE_REGEX.test(effectDieNotation)
            ? effectDieNotation
            : undefined,
      });
      const resolved = resolveDualityRoll(rawRoll);

      setResult(resolved);
      setIsRolling(false);

      if (resolved.hopeGenerated > 0) {
        onHopeChange?.(resolved.hopeGenerated);
      }
      if (resolved.fearGenerated > 0) {
        onFearChange?.(resolved.fearGenerated);
      }
      if (resolved.clearsStress) {
        onStressClear?.();
      }
    }, 150);
  }, [
    effectiveModifier,
    totalHopeSpent,
    hasAdvantage,
    hasDisadvantage,
    effectDieEnabled,
    effectDieNotation,
    onHopeChange,
    onFearChange,
    onStressClear,
    onSpendHope,
  ]);

  const resetResult = useCallback(() => {
    setResult(null);
  }, []);

  const handleRollAgain = useCallback(() => {
    resetResult();
    // Small delay so the UI resets visually before re-rolling.
    if (rollTimerRef.current) clearTimeout(rollTimerRef.current);
    rollTimerRef.current = setTimeout(handleRoll, 50);
  }, [resetResult, handleRoll]);

  return {
    result,
    setResult,
    isRolling,
    setIsRolling,
    handleRoll,
    handleRollAgain,
    resetResult,
  };
}

interface UseDualityRollParams extends RollCallbacks {
  open: boolean;
  defaultModifier: number;
  defaultEffectDie: string;
  onOpenChange: (open: boolean) => void;
  currentHope?: number;
  experiences?: RollExperience[];
}

export function useDualityRoll({
  open,
  defaultModifier,
  defaultEffectDie,
  onOpenChange,
  onHopeChange,
  onFearChange,
  onStressClear,
  currentHope,
  experiences,
  onSpendHope,
}: UseDualityRollParams) {
  const [modifier, setModifier] = useState(defaultModifier);
  const [advantage, setAdvantage] = useState(false);
  const [disadvantage, setDisadvantage] = useState(false);
  const [effectDieEnabled, setEffectDieEnabled] = useState(false);
  const [effectDieNotation, setEffectDieNotation] = useState(defaultEffectDie);

  const resources = useDualityRollResources({ currentHope, experiences });
  const { resetResources, toggleExperience: toggleExperienceBurn } = resources;

  const hasAdvantage = advantage && !disadvantage;
  const hasDisadvantage = disadvantage && !advantage;
  const effectiveModifier = modifier + resources.resourceBonus;

  const execution = useRollExecution({
    effectiveModifier,
    totalHopeSpent: resources.totalHopeSpent,
    hasAdvantage,
    hasDisadvantage,
    effectDieEnabled,
    effectDieNotation,
    onHopeChange,
    onFearChange,
    onStressClear,
    onSpendHope,
  });
  const { result, setResult, isRolling, setIsRolling, resetResult } = execution;

  useEffect(() => {
    if (open) {
      // Defer state updates to avoid synchronous setState-in-effect warning.
      const timer = setTimeout(() => {
        setModifier(defaultModifier);
        setEffectDieNotation(defaultEffectDie);
        setResult(null);
        setIsRolling(false);
        resetResources();
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [
    open,
    defaultModifier,
    defaultEffectDie,
    setResult,
    setIsRolling,
    resetResources,
  ]);

  const toggleAdvantage = useCallback(() => {
    setAdvantage(prev => !prev);
    if (disadvantage) setDisadvantage(false);
    resetResult();
  }, [disadvantage, resetResult]);

  const toggleDisadvantage = useCallback(() => {
    setDisadvantage(prev => !prev);
    if (advantage) setAdvantage(false);
    resetResult();
  }, [advantage, resetResult]);

  const handleOpenChange = useCallback(
    (nextOpen: boolean) => {
      if (!nextOpen) {
        setResult(null);
        setIsRolling(false);
        resetResources();
      }
      onOpenChange(nextOpen);
    },
    [onOpenChange, setResult, setIsRolling, resetResources]
  );

  const handleModifierChange = useCallback(
    (value: number) => {
      setModifier(value);
      resetResult();
    },
    [resetResult]
  );

  const handleEffectDieEnabledChange = useCallback(
    (checked: boolean) => {
      setEffectDieEnabled(checked);
      resetResult();
    },
    [resetResult]
  );

  const handleEffectDieNotationChange = useCallback(
    (value: string) => {
      setEffectDieNotation(value);
      resetResult();
    },
    [resetResult]
  );

  const toggleExperience = useCallback(
    (id: string) => {
      toggleExperienceBurn(id);
      resetResult();
    },
    [toggleExperienceBurn, resetResult]
  );

  return {
    modifier,
    hasAdvantage,
    hasDisadvantage,
    effectDieEnabled,
    effectDieNotation,
    result,
    isRolling,
    hopeSpent: resources.hopeSpent,
    setHopeSpent: resources.setHopeSpent,
    burnedExperienceIds: resources.burnedExperienceIds,
    hasResources: resources.hasResources,
    availableHope: resources.availableHope,
    resourceBonus: resources.resourceBonus,
    resetResult,
    handleRoll: execution.handleRoll,
    handleRollAgain: execution.handleRollAgain,
    toggleAdvantage,
    toggleDisadvantage,
    handleOpenChange,
    handleModifierChange,
    handleEffectDieEnabledChange,
    handleEffectDieNotationChange,
    toggleExperience,
  };
}
