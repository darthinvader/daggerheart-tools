export interface CoreScoresState {
  evasion: number;
  proficiency: number;
  autoCalculateEvasion?: boolean;
  autoCalculateProficiency?: boolean;
}

export interface CoreScoresAutoContext {
  classEvasion?: number;
  armorEvasionModifier?: number;
  equipmentEvasionModifier?: number;
  bonusEvasionModifier?: number;
  beastformEvasionModifier?: number;
  level?: number;
  equipmentProficiencyModifier?: number;
}

export function computeAutoEvasion(ctx: CoreScoresAutoContext): number {
  return (
    (ctx.classEvasion ?? 10) +
    (ctx.armorEvasionModifier ?? 0) +
    (ctx.equipmentEvasionModifier ?? 0) +
    (ctx.bonusEvasionModifier ?? 0) +
    (ctx.beastformEvasionModifier ?? 0)
  );
}

export function computeAutoProficiency(ctx: CoreScoresAutoContext): number {
  const level = ctx.level ?? 1;
  let base = 1;
  if (level >= 2) base += 1;
  if (level >= 5) base += 1;
  if (level >= 8) base += 1;
  return base + (ctx.equipmentProficiencyModifier ?? 0);
}
