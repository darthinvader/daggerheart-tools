/**
 * Standard-mode equipment is stored as a full object snapshot in the
 * character record. Re-resolve it against the static SRD data by name so
 * data fixes (e.g. official errata) propagate to existing characters on
 * hydration. Falls back to the stored snapshot when the name is not in the
 * current catalogs (renamed/removed items, or data predating a fix) — never
 * worse than what was stored.
 */
export function resolveStandardByName<T extends { name: string }>(
  snapshot: unknown,
  catalog: readonly T[]
): T | null {
  if (!snapshot || typeof snapshot !== 'object') return null;
  const name = (snapshot as { name?: unknown }).name;
  if (typeof name !== 'string') return null;
  return catalog.find(item => item.name === name) ?? (snapshot as T);
}
