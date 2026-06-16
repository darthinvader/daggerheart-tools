export type VitalTone = 'hp' | 'armor' | 'stress' | 'hope';

export function getVitalDisplayState(
  tone: VitalTone,
  current: number,
  max: number
) {
  const percent = max > 0 ? Math.min((current / max) * 100, 100) : 0;
  const isCriticalHp = tone === 'hp' && current === 1 && max > 0;
  const isStressMaxed = tone === 'stress' && max > 0 && current >= max;
  const isHopeMaxed = tone === 'hope' && max > 0 && current >= max;
  const isArmorEmpty = tone === 'armor' && max <= 0;
  const isArmorBroken = tone === 'armor' && max > 0 && current === 0;
  const isLow =
    max > 0 && current <= Math.ceil(max * 0.25) && current > 0 && !isCriticalHp;

  return {
    percent,
    isCriticalHp,
    isStressMaxed,
    isHopeMaxed,
    isArmorEmpty,
    isArmorBroken,
    isLow,
  };
}
