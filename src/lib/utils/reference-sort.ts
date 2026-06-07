/** Locale-aware name comparison for reference list sorting. */
export function compareByName(a: string, b: string): number {
  return a.localeCompare(b);
}

/** Sort by ordered field (e.g. tier), then name as tiebreaker. */
export function compareByFieldThenName(
  aField: string,
  bField: string,
  aName: string,
  bName: string,
  order: readonly string[]
): number {
  const fieldDiff = order.indexOf(aField) - order.indexOf(bField);
  return fieldDiff !== 0 ? fieldDiff : compareByName(aName, bName);
}
