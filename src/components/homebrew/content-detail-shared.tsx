/**
 * Content Detail Views — shared constants + helpers.
 *
 * `levelColors` and `formatThresholds` are part of the public API (consumed
 * by the official-content-browser cards/dialog). `DetailFeatureList` and
 * `SafeDetail`/`GenericDetail` are internal building blocks reused by the
 * per-domain detail view modules.
 */
import type { ReactNode } from 'react';

import {
  DetailProse,
  DetailSection,
  MetaBadge,
} from '@/components/references/browser/reference-detail-layout';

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

/** Feature shape shared by adversary/environment/equipment detail views. */
export interface DetailFeatureLike {
  name: string;
  type?: string;
  description: string;
  questions?: string[];
}

/**
 * Compact feature blocks — name + type chip with a text-xs body, matching
 * the reference-detail idiom. String features render as a plain text block.
 */
export function DetailFeatureList({
  features,
}: {
  features: (string | DetailFeatureLike)[];
}) {
  if (!features || features.length === 0) return null;
  return (
    <div className="space-y-1.5">
      {features.map((feature, i) => {
        if (typeof feature === 'string') {
          return (
            <div key={i} className="bg-muted/30 rounded-lg border px-3 py-2">
              <p className="text-muted-foreground text-xs leading-relaxed">
                {feature}
              </p>
            </div>
          );
        }
        return (
          <div key={i} className="bg-muted/30 rounded-lg border px-3 py-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-sm font-medium">{feature.name}</span>
              {feature.type ? (
                <MetaBadge compact variant="outline">
                  {feature.type}
                </MetaBadge>
              ) : null}
            </div>
            {feature.description ? (
              <p className="text-muted-foreground mt-1 text-xs leading-relaxed whitespace-pre-line">
                {feature.description}
              </p>
            ) : null}
            {feature.questions && feature.questions.length > 0 ? (
              <ul className="text-muted-foreground mt-1.5 list-disc space-y-0.5 pl-4 text-[11px] leading-snug italic">
                {feature.questions.map((question, j) => (
                  <li key={j}>{question}</li>
                ))}
              </ul>
            ) : null}
          </div>
        );
      })}
    </div>
  );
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

  if (!description) return null;

  return (
    <DetailSection title="Description">
      <DetailProse>{description}</DetailProse>
    </DetailSection>
  );
}
