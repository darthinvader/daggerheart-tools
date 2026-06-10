import { ChevronDown } from 'lucide-react';
import type { ReactNode } from 'react';

import type { DemoState } from '@/components/demo/demo-types';
import { useCompactSheet } from '@/hooks/use-compact-sheet';
import {
  type CharacterSectionId,
  getCharacterSection,
} from '@/lib/character-sheet/sections';
import { cn } from '@/lib/utils';

export function scrollToFlowZone(sectionId: string) {
  const target = document.getElementById(sectionId);
  if (!target) return;
  const details =
    target instanceof HTMLDetailsElement ? target : target.closest('details');
  if (details instanceof HTMLDetailsElement) {
    details.open = true;
  }
  target.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/** @deprecated use scrollToFlowZone */
export const scrollToMergedSection = scrollToFlowZone;

const PLAY_CONTEXT_SECTIONS: CharacterSectionId[] = ['combat', 'quick'];

/** Section chrome — intro header mobile only; desktop uses sidebar labels. */
export function SheetSectionFrame({
  sectionId,
  state,
  children,
  className,
}: {
  sectionId: CharacterSectionId;
  state?: DemoState;
  children: ReactNode;
  className?: string;
}) {
  const isMobile = useCompactSheet();
  const section = getCharacterSection(sectionId);
  const Icon = section.icon;
  const showContext =
    isMobile && state && PLAY_CONTEXT_SECTIONS.includes(sectionId);

  return (
    <div
      className={cn(
        'sheet-flow-frame',
        isMobile && 'sheet-flow-frame-mobile',
        className
      )}
    >
      {isMobile ? (
        <header className="sheet-flow-intro">
          <div className="sheet-flow-intro-icon" aria-hidden>
            <Icon className="size-4" />
          </div>
          <div className="sheet-flow-intro-copy">
            <h2 className="sheet-flow-intro-title">{section.label}</h2>
            <p className="sheet-flow-intro-summary">{section.purpose}</p>
          </div>
        </header>
      ) : null}
      {showContext ? <SheetContextStrip state={state} /> : null}
      {children}
    </div>
  );
}

function SheetContextStrip({ state }: { state: DemoState }) {
  const hopeMax =
    state.hopeWithScars.max +
    (state.companion?.training.lightInTheDark ? 1 : 0);

  const chips = [
    {
      label: 'HP',
      value: `${state.resources.hp.current}/${state.resources.hp.max}`,
      tone:
        state.resources.hp.current <= state.resources.hp.max * 0.25
          ? 'danger'
          : 'hp',
    },
    {
      label: 'Stress',
      value: `${state.resources.stress.current}/${state.resources.stress.max}`,
      tone: 'stress',
    },
    {
      label: 'Hope',
      value: `${state.hopeWithScars.current}/${hopeMax}`,
      tone: 'hope',
    },
    {
      label: 'Evasion',
      value: String(state.coreScores.evasion),
      tone: 'neutral',
    },
  ] as const;

  return (
    <div className="sheet-flow-context" aria-label="Character vitals">
      {chips.map(chip => (
        <div
          key={chip.label}
          className={cn(
            'sheet-flow-context-chip',
            `sheet-flow-context-${chip.tone}`
          )}
        >
          <span className="sheet-flow-context-label">{chip.label}</span>
          <span className="sheet-flow-context-value">{chip.value}</span>
        </div>
      ))}
    </div>
  );
}

/** Flow stack — rail + zones; no card chrome, dividers only. */
export function SheetFlowSurface({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return <div className={cn('sheet-flow-surface', className)}>{children}</div>;
}

/** Timeline column — rail sits above zones in the flow stack. */
export function SheetFlowZones({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return <div className={cn('sheet-flow-zones', className)}>{children}</div>;
}

/** In-surface anchor nav — part of the panel, not floating above it. */
export function SheetFlowRail({
  items,
  className,
}: {
  items: { id: string; label: string }[];
  className?: string;
}) {
  if (items.length <= 1) return null;

  return (
    <nav
      aria-label="Section contents"
      className={cn('sheet-flow-rail', className)}
    >
      <div className="sheet-flow-rail-track">
        {items.map(item => (
          <button
            key={item.id}
            type="button"
            onClick={() => scrollToFlowZone(item.id)}
            className="sheet-flow-rail-btn"
          >
            {item.label}
          </button>
        ))}
      </div>
    </nav>
  );
}

/** Timeline-connected collapsible zone inside the flow surface. */
export function SheetFlowZone({
  id,
  title,
  hint,
  actions,
  children,
  defaultOpen = false,
  variant = 'default',
  className,
}: {
  id: string;
  title: string;
  hint?: string;
  actions?: ReactNode;
  children: ReactNode;
  defaultOpen?: boolean;
  /** `lite` — flat play zones; zone titles hidden on desktop */
  variant?: 'default' | 'lite';
  className?: string;
}) {
  const isMobile = useCompactSheet();
  const showZoneHeader = isMobile || variant !== 'lite';

  if (variant === 'lite') {
    return (
      <section
        id={id}
        className={cn('sheet-flow-zone sheet-flow-zone-lite', className)}
      >
        {showZoneHeader ? (
          <header className="sheet-flow-zone-lite-header">
            <span className="sheet-flow-zone-title">{title}</span>
            {hint ? <span className="sheet-flow-zone-hint">{hint}</span> : null}
            {actions}
          </header>
        ) : null}
        <div className="sheet-flow-zone-body">{children}</div>
      </section>
    );
  }

  return (
    <details
      id={id}
      open={defaultOpen}
      className={cn('sheet-flow-zone group', className)}
    >
      <summary className="sheet-flow-zone-summary">
        <span className="sheet-flow-zone-marker" aria-hidden />
        <span className="sheet-flow-zone-heading">
          <span className="sheet-flow-zone-title">{title}</span>
          {hint ? <span className="sheet-flow-zone-hint">{hint}</span> : null}
        </span>
        <span className="sheet-flow-zone-controls">
          {actions}
          <ChevronDown className="sheet-flow-zone-chevron" />
        </span>
      </summary>
      <div className="sheet-flow-zone-body">{children}</div>
    </details>
  );
}

/** Mobile-only quick tab — action dashboard, not a shrunk desktop sheet. */
export function QuickFlowShell({
  children,
  className,
  danger = false,
}: {
  children: ReactNode;
  className?: string;
  danger?: boolean;
}) {
  return (
    <div
      className={cn(
        'quick-flow-shell',
        danger && 'quick-flow-shell-danger',
        className
      )}
    >
      {children}
    </div>
  );
}
