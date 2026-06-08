import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

import { SheetFlowRail, SheetFlowZone } from './sheet-flow-layout';

export {
  QuickFlowShell,
  scrollToFlowZone,
  scrollToMergedSection,
  SheetFlowRail,
  SheetFlowSurface,
  SheetFlowZone,
  SheetFlowZones,
  SheetSectionFrame,
} from './sheet-flow-layout';

/** Content shell for a sheet section — flat dividers, no card chrome. */
export function CharacterSectionPane({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <article className={cn('flex flex-col gap-5 md:gap-6', className)}>
      {children}
    </article>
  );
}

/** @deprecated use SheetFlowRail */
export function CharacterMergedJumpNav({
  items,
  className,
}: {
  items: { id: string; label: string }[];
  className?: string;
}) {
  return <SheetFlowRail items={items} className={className} />;
}

/** @deprecated use SheetFlowZone */
export function CharacterMergedGroup({
  id,
  title,
  hint,
  actions,
  children,
  defaultOpen = false,
  nested = false,
  className,
}: {
  id: string;
  title: string;
  hint?: string;
  actions?: ReactNode;
  children: ReactNode;
  defaultOpen?: boolean;
  nested?: boolean;
  className?: string;
}) {
  return (
    <SheetFlowZone
      id={id}
      title={title}
      hint={hint}
      actions={actions}
      defaultOpen={defaultOpen}
      className={cn(nested && 'sheet-flow-zone-nested', className)}
    >
      {children}
    </SheetFlowZone>
  );
}

export function CharacterSectionBlock({
  title,
  children,
  className,
}: {
  title?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cn(
        'border-border/50 space-y-3 border-b pb-5 last:border-b-0 last:pb-0',
        className
      )}
    >
      {title ? (
        <h3 className="text-foreground/70 text-[11px] font-semibold tracking-wider uppercase">
          {title}
        </h3>
      ) : null}
      {children}
    </section>
  );
}
