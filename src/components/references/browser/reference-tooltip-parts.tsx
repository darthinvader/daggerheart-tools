import type * as React from 'react';

import { DetailSection, DetailStat, RefTerm } from './reference-detail-layout';

/** @deprecated Use DetailSection */
export function TooltipSection({
  label,
  children,
}: {
  label: string;
  tooltip?: React.ReactNode;
  icon?: React.ComponentType<{ className?: string }>;
  className?: string;
  children?: React.ReactNode;
}) {
  return <DetailSection title={label}>{children}</DetailSection>;
}

/** @deprecated Use DetailStat + RefTerm */
export function TooltipStat({
  label,
  value,
  labelTooltip,
  className,
}: {
  label: string;
  value: React.ReactNode;
  labelTooltip: React.ReactNode;
  valueTooltip?: React.ReactNode;
  className?: string;
}) {
  return (
    <DetailStat
      label={label}
      value={value}
      hint={typeof labelTooltip === 'string' ? labelTooltip : undefined}
      className={className}
    />
  );
}

/** Inline label with hover definition on the text itself. */
export function HintLabel({
  children,
  hint,
  className,
}: {
  children: React.ReactNode;
  hint?: string;
  className?: string;
}) {
  if (!hint) return <span className={className}>{children}</span>;
  return (
    <RefTerm hint={hint} className={className}>
      {children}
    </RefTerm>
  );
}

/** @deprecated Use RefTerm */
export function HelpHint({ text }: { text: string }) {
  return null;
}
