import { useCallback, useMemo, useState } from 'react';

import {
  calculateSessionZeroProgress,
  createEmptySessionZero,
  type SessionZero,
} from '@/lib/schemas/session-zero';

export function useSessionZeroPanelState(
  sessionZero: SessionZero | undefined,
  onChange: (sessionZero: SessionZero) => void,
  onBlur: () => void
) {
  const data = sessionZero ?? createEmptySessionZero();
  const [openSections, setOpenSections] = useState<Set<string>>(() => {
    const hasCompletedSteps = Object.values(data.completedSteps).some(Boolean);
    return new Set([
      'cats',
      'safety',
      ...(hasCompletedSteps ? ['checklist'] : []),
    ]);
  });

  const toggleSection = useCallback((section: string) => {
    setOpenSections(prev => {
      const newSet = new Set(prev);
      if (newSet.has(section)) {
        newSet.delete(section);
      } else {
        newSet.add(section);
      }
      return newSet;
    });
  }, []);

  const update = useCallback(
    (updates: Partial<SessionZero>) => {
      const now = new Date().toISOString();
      onChange({
        ...data,
        ...updates,
        updatedAt: now,
      });
    },
    [data, onChange]
  );

  const updateAndBlur = useCallback(
    <K extends keyof SessionZero>(key: K) =>
      (value: SessionZero[K]) => {
        update({ [key]: value } as Partial<SessionZero>);
        onBlur();
      },
    [update, onBlur]
  );

  const progress = useMemo(() => calculateSessionZeroProgress(data), [data]);

  const hasOptionalRules = useMemo(
    () =>
      data.optionalRules?.massiveDamage ||
      data.optionalRules?.spotlightTrackers ||
      data.optionalRules?.definedRanges ||
      data.optionalRules?.goldCoins ||
      (data.optionalRules?.customHouseRules?.length ?? 0) > 0,
    [data.optionalRules]
  );

  return {
    data,
    openSections,
    toggleSection,
    update,
    updateAndBlur,
    progress,
    hasOptionalRules,
  };
}
