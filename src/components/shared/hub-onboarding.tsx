import { Link } from '@tanstack/react-router';
import type { LucideIcon } from 'lucide-react';
import {
  ArrowRight,
  BookOpen,
  ChevronDown,
  Compass,
  HelpCircle,
  LayoutGrid,
  Library,
  Search,
  Sparkles,
  Swords,
  Users,
} from 'lucide-react';
import type { ReactNode } from 'react';

import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { SmartTooltip } from '@/components/ui/smart-tooltip';
import type {
  HubGlossaryChip,
  HubQuickLink,
  HubWorkflowTip,
} from '@/lib/data/hub-onboarding';
import { cn } from '@/lib/utils';

const tipIcons: Record<NonNullable<HubWorkflowTip['icon']>, LucideIcon> = {
  search: Search,
  layout: LayoutGrid,
  book: BookOpen,
  sparkles: Sparkles,
  users: Users,
  compass: Compass,
};

function linkSearch(
  search?: Record<string, string | undefined>
): Record<string, string | undefined> | undefined {
  if (!search) return undefined;
  const entries = Object.entries(search).filter(
    (entry): entry is [string, string] => entry[1] != null && entry[1] !== ''
  );
  return entries.length > 0 ? Object.fromEntries(entries) : undefined;
}

const guideIntroLinks = {
  rules: [
    {
      to: '/rules/core-mechanics' as const,
      search: { view: 'read', section: 'duality' },
      icon: BookOpen,
      label: 'Core loop',
      hint: 'Duality Dice, Hope & Fear',
    },
    {
      to: '/character/new' as const,
      icon: Users,
      label: 'Create hero',
      hint: 'Guided character builder',
    },
    {
      to: '/references' as const,
      icon: Library,
      label: 'SRD stats',
      hint: 'Classes, gear, adversaries',
    },
  ],
  references: [
    {
      to: '/references/classes' as const,
      icon: Users,
      label: 'Build a hero',
      hint: 'Classes & ancestries',
    },
    {
      to: '/references/adversaries' as const,
      icon: Swords,
      label: 'Run encounters',
      hint: 'Adversaries & environments',
    },
    {
      to: '/rules' as const,
      icon: BookOpen,
      label: 'Learn rules',
      hint: 'How mechanics work',
    },
  ],
} as const;

/** Compact intro: quick links + rules/references comparison in one panel. */
export function HubGuideIntro({
  variant,
  className,
}: {
  variant: 'rules' | 'references';
  className?: string;
}) {
  const links = guideIntroLinks[variant];

  return (
    <div
      className={cn(
        'bg-card space-y-3 rounded-xl border p-3 shadow-sm sm:p-4',
        className
      )}
    >
      <div className="flex flex-wrap gap-2">
        {links.map(link => (
          <Link
            key={link.label}
            to={link.to}
            search={'search' in link ? linkSearch(link.search) : undefined}
            className="hover:border-primary/40 hover:bg-muted/50 inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors"
            title={link.hint}
          >
            <link.icon className="text-primary size-3.5 shrink-0" />
            {link.label}
          </Link>
        ))}
      </div>

      <div className="grid gap-2 sm:grid-cols-2">
        <div
          className={cn(
            'rounded-lg border px-3 py-2',
            variant === 'rules' && 'border-primary/30 bg-primary/5'
          )}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold">Rules Guide</span>
            {variant !== 'rules' && (
              <Link
                to="/rules"
                className="text-primary text-[10px] font-medium hover:underline"
              >
                Open
              </Link>
            )}
          </div>
          <p className="text-muted-foreground mt-0.5 text-[11px] leading-snug">
            How things work — learning paths &amp; explanations
          </p>
        </div>
        <div
          className={cn(
            'rounded-lg border px-3 py-2',
            variant === 'references' && 'border-primary/30 bg-primary/5'
          )}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold">SRD References</span>
            {variant !== 'references' && (
              <Link
                to="/references"
                className="text-primary text-[10px] font-medium hover:underline"
              >
                Open
              </Link>
            )}
          </div>
          <p className="text-muted-foreground mt-0.5 text-[11px] leading-snug">
            Exact stat blocks — lookup at the table
          </p>
        </div>
      </div>
    </div>
  );
}

export function HubQuickLinkChips({
  links,
  className,
}: {
  links: HubQuickLink[];
  className?: string;
}) {
  return (
    <div className={cn('flex flex-wrap gap-2', className)}>
      {links.map(link => (
        <SmartTooltip
          key={link.label}
          content={link.hint ?? link.label}
          side="top"
        >
          <Link
            to={link.to}
            search={linkSearch(link.search)}
            className="hover:border-primary/40 hover:bg-primary/5 bg-background/80 inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors"
          >
            {link.label}
            <ArrowRight className="text-muted-foreground size-3" />
          </Link>
        </SmartTooltip>
      ))}
    </div>
  );
}

export function HubGlossaryStrip({
  chips,
  title = 'Key terms',
  className,
}: {
  chips: HubGlossaryChip[];
  title?: string;
  className?: string;
}) {
  return (
    <div className={cn('space-y-2', className)}>
      <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">
        {title}
      </p>
      <div className="flex flex-wrap gap-2">
        {chips.map(chip => (
          <SmartTooltip key={chip.term} content={chip.hint} side="top">
            <Link
              to={chip.to}
              search={linkSearch(chip.search)}
              className="border-primary/20 bg-primary/5 text-primary hover:border-primary/40 hover:bg-primary/10 inline-flex items-center rounded-md border px-2.5 py-1 text-xs font-medium transition-colors"
            >
              {chip.term}
            </Link>
          </SmartTooltip>
        ))}
      </div>
    </div>
  );
}

export function HubSuggestedSearchChips({
  terms,
  onSelect,
  className,
}: {
  terms: readonly string[];
  onSelect: (term: string) => void;
  className?: string;
}) {
  return (
    <div className={cn('flex flex-wrap items-center gap-2', className)}>
      <span className="text-muted-foreground text-xs">Try:</span>
      {terms.map(term => (
        <button
          key={term}
          type="button"
          onClick={() => onSelect(term)}
          className="hover:border-primary/40 hover:bg-muted rounded-full border px-2.5 py-0.5 text-xs transition-colors"
        >
          {term}
        </button>
      ))}
    </div>
  );
}

export function HubReferenceSearchChips({
  items,
  className,
}: {
  items: readonly {
    label: string;
    to: string;
    search?: Record<string, string | undefined>;
  }[];
  className?: string;
}) {
  return (
    <div className={cn('flex flex-wrap items-center gap-2', className)}>
      <span className="text-muted-foreground text-xs">Popular lookups:</span>
      {items.map(item => (
        <Link
          key={item.label}
          to={item.to}
          search={linkSearch(item.search)}
          className="hover:border-primary/40 hover:bg-muted rounded-full border px-2.5 py-0.5 text-xs transition-colors"
        >
          {item.label}
        </Link>
      ))}
    </div>
  );
}

export function HubWorkflowTipGrid({
  tips,
  className,
}: {
  tips: HubWorkflowTip[];
  className?: string;
}) {
  return (
    <div className={cn('grid gap-3 sm:grid-cols-2 lg:grid-cols-3', className)}>
      {tips.map(tip => {
        const Icon = tip.icon ? tipIcons[tip.icon] : Sparkles;
        return (
          <Card key={tip.id} className="bg-card/60">
            <CardHeader className="p-4">
              <div className="mb-2 flex items-center gap-2">
                <div className="bg-muted flex size-7 items-center justify-center rounded-md">
                  <Icon className="text-primary size-3.5" />
                </div>
                <CardTitle className="text-sm">{tip.title}</CardTitle>
              </div>
              <CardDescription className="text-xs leading-relaxed">
                {tip.body}
              </CardDescription>
            </CardHeader>
          </Card>
        );
      })}
    </div>
  );
}

/** Collapsible dense tip list — for hub footers without the full card grid. */
export function HubWorkflowTipsCompact({
  tips,
  label = 'Quick tips',
  className,
}: {
  tips: HubWorkflowTip[];
  label?: string;
  className?: string;
}) {
  return (
    <details
      className={cn(
        'group bg-muted/30 rounded-lg border px-3 py-2.5 sm:px-4',
        className
      )}
    >
      <summary className="text-muted-foreground hover:text-foreground flex cursor-pointer list-none items-center gap-2 text-xs font-medium transition-colors [&::-webkit-details-marker]:hidden">
        <HelpCircle className="text-primary/70 size-3.5 shrink-0" />
        <span>{label}</span>
        <span className="text-muted-foreground/60 hidden font-normal sm:inline">
          — Browse vs Read, shortcuts, progress sync
        </span>
        <ChevronDown className="ml-auto size-3.5 shrink-0 transition-transform group-open:rotate-180" />
      </summary>
      <ul className="mt-3 grid gap-x-5 gap-y-2.5 pb-1 sm:grid-cols-2">
        {tips.map(tip => {
          const Icon = tip.icon ? tipIcons[tip.icon] : Sparkles;
          return (
            <li key={tip.id} className="flex gap-2 text-[11px] leading-snug">
              <Icon className="text-primary/80 mt-0.5 size-3 shrink-0" />
              <span>
                <span className="text-foreground font-medium">{tip.title}</span>
                <span className="text-muted-foreground"> — {tip.body}</span>
              </span>
            </li>
          );
        })}
      </ul>
    </details>
  );
}

export function HubLearningPathStepper({
  steps,
  className,
}: {
  steps: Array<{
    pageId: string;
    title: string;
    description: string;
    why: string;
  }>;
  className?: string;
}) {
  return (
    <div className={cn('space-y-4', className)}>
      <div className="hidden lg:flex lg:items-stretch lg:gap-0">
        {steps.map((step, index) => (
          <div key={step.pageId} className="flex min-w-0 flex-1 items-stretch">
            <Link
              to={`/rules/${step.pageId}`}
              search={index === 0 ? { view: 'read' } : undefined}
              className="group flex min-w-0 flex-1 flex-col"
            >
              <div className="flex items-center">
                <div
                  className={cn(
                    'bg-primary text-primary-foreground flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-bold shadow-sm',
                    index > 0 && 'bg-primary/80'
                  )}
                >
                  {index + 1}
                </div>
                {index < steps.length - 1 && (
                  <div className="bg-border mx-2 h-px flex-1" />
                )}
              </div>
              <p className="group-hover:text-primary mt-2 text-sm font-semibold transition-colors">
                {step.title}
              </p>
              <p className="text-muted-foreground mt-1 line-clamp-2 text-xs">
                {step.description}
              </p>
              <Badge variant="outline" className="mt-2 w-fit text-[10px]">
                {step.why}
              </Badge>
            </Link>
          </div>
        ))}
      </div>

      <HubCardGridDense>
        {steps.map((step, index) => (
          <Link
            key={step.pageId}
            to={`/rules/${step.pageId}`}
            search={index === 0 ? { view: 'read' } : undefined}
            className="group lg:hidden"
          >
            <Card className="hover:border-primary/40 relative h-full overflow-hidden transition-all hover:-translate-y-0.5 hover:shadow-lg">
              <div className="bg-primary/80 absolute top-3 right-3 rounded-full px-2 py-0.5 text-[10px] font-semibold text-white">
                {step.why}
              </div>
              <CardHeader className="pt-8">
                <div className="bg-primary/10 text-primary mb-2 flex size-8 items-center justify-center rounded-full text-sm font-bold">
                  {index + 1}
                </div>
                <CardTitle className="group-hover:text-primary text-base transition-colors">
                  {step.title}
                </CardTitle>
                <CardDescription className="text-sm leading-relaxed">
                  {step.description}
                </CardDescription>
              </CardHeader>
            </Card>
          </Link>
        ))}
      </HubCardGridDense>
    </div>
  );
}

function HubCardGridDense({ children }: { children: ReactNode }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">{children}</div>
  );
}
