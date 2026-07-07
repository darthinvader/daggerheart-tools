/**
 * Content Detail Views — shared constants + helpers.
 *
 * `levelColors` and `formatThresholds` are part of the public API (consumed
 * by the official-content-browser cards/dialog). `formatFeature` and
 * `SafeDetail`/`GenericDetail` are internal building blocks reused by the
 * per-domain detail view modules.
 */
import type { ReactNode } from 'react';

export const levelColors: Record<number, string> = {
  1: 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300',
  2: 'bg-sky-500/20 text-sky-700 dark:text-sky-300',
  3: 'bg-violet-500/20 text-violet-700 dark:text-violet-300',
  4: 'bg-amber-500/20 text-amber-700 dark:text-amber-300',
  5: 'bg-rose-500/20 text-rose-700 dark:text-rose-300',
  6: 'bg-fuchsia-500/20 text-fuchsia-700 dark:text-fuchsia-300',
  7: 'bg-red-500/20 text-red-700 dark:text-red-300',
  8: 'bg-orange-500/20 text-orange-700 dark:text-orange-300',
  9: 'bg-pink-500/20 text-pink-700 dark:text-pink-300',
  10: 'bg-indigo-500/20 text-indigo-700 dark:text-indigo-300',
};

export function formatThresholds(
  thresholds:
    | string
    | { major?: number | null; severe?: number | null; massive?: number | null }
    | undefined
): string {
  if (!thresholds) return '-';
  if (typeof thresholds === 'string') return thresholds;
  const parts = [];
  if (thresholds.major != null) parts.push(thresholds.major);
  if (thresholds.severe != null) parts.push(thresholds.severe);
  if (thresholds.massive != null) parts.push(thresholds.massive);
  return parts.join('/') || '-';
}

export function formatFeature(
  feature: string | { name: string; type?: string; description: string }
): string {
  if (typeof feature === 'string') return feature;
  const type = feature.type ? `${feature.type}: ` : '';
  return `${feature.name} — ${type}${feature.description}`;
}

/** Defensive wrapper that renders a fallback when data is missing/empty. */
export function SafeDetail({
  data,
  label,
  children,
}: {
  data: unknown;
  label: string;
  children: ReactNode;
}) {
  const isValid =
    data !== null &&
    data !== undefined &&
    typeof data === 'object' &&
    Object.keys(data).length > 0;

  if (!isValid) {
    return (
      <div className="bg-destructive/10 text-destructive rounded-lg border p-4 text-sm">
        <strong>Unable to display {label}</strong>
        <p className="mt-1">
          The content data appears to be corrupted or in an unexpected format.
        </p>
      </div>
    );
  }

  return <>{children}</>;
}

/** Fallback detail for unknown content types. */
export function GenericDetail({ raw }: { raw: unknown }) {
  const data = raw as Record<string, unknown>;
  const description =
    typeof data.description === 'string' ? data.description : null;

  return (
    <div className="space-y-4">
      {description && (
        <div className="bg-card rounded-lg border p-4">
          <div className="mb-2 inline-flex items-center gap-1 rounded-full border border-slate-500/30 bg-slate-500/10 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-slate-700 uppercase dark:text-slate-300">
            Description
          </div>
          <p className="text-muted-foreground text-sm">{description}</p>
        </div>
      )}
    </div>
  );
}
