import { Link } from '@tanstack/react-router';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Crown,
  Dices,
  Heart,
  Sparkles,
  Users,
} from 'lucide-react';
import * as React from 'react';

import { Logo } from '@/components/logo';
import { HubSection } from '@/components/shared/hub-page-layout';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

import {
  dualityOutcomes,
  heroNotes,
  type HomePersona,
  journeys,
  personaLane,
  personas,
  referenceCategories,
  rollSteps,
  siteFeatures,
  type ToolkitLane,
  toolkitLanes,
} from './data';

const PAGE_X = 'px-4 lg:px-8 xl:px-12 2xl:px-16';

function DiceBackground() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="from-primary/12 absolute -top-32 left-1/2 h-64 w-64 max-w-[100vw] -translate-x-1/2 rounded-full bg-radial via-violet-500/5 to-transparent blur-3xl" />
    </div>
  );
}

export function HomeHeroSection() {
  return (
    <section
      className={cn(
        'border-border/60 relative w-full overflow-hidden border-b',
        'from-primary/[0.03] bg-gradient-to-b to-transparent',
        PAGE_X,
        'py-8 sm:py-10'
      )}
    >
      <DiceBackground />

      <div className="relative z-10 mx-auto flex w-full max-w-3xl min-w-0 flex-col items-center text-center">
        <Badge
          variant="secondary"
          className="mb-3 gap-1.5 px-2.5 py-0.5 text-[11px] font-medium sm:text-xs"
        >
          <Sparkles className="size-3 text-amber-500" />
          Free fan-made companion
        </Badge>

        <div className="mb-3 flex w-full min-w-0 flex-col items-center gap-2 sm:flex-row sm:justify-center sm:gap-3">
          <Logo size={40} className="sm:hidden" />
          <Logo size={48} className="hidden sm:block" />
          <h1 className="min-w-0 text-2xl font-bold tracking-tight sm:text-3xl md:text-4xl">
            <span className="from-primary bg-gradient-to-r via-violet-500 to-fuchsia-500 bg-clip-text text-transparent">
              Daggerheart
            </span>{' '}
            <span className="text-foreground">Tools</span>
          </h1>
        </div>

        <p className="text-muted-foreground mb-1 max-w-lg text-sm leading-relaxed sm:text-base">
          Characters, rules, GM tools, and SRD lookup — built for actually
          playing, not just reading.
        </p>
        <p className="text-muted-foreground/75 mb-6 text-xs">
          Not affiliated with Darrington Press.
        </p>

        <div className="flex w-full max-w-2xl min-w-0 flex-col gap-3 sm:flex-row sm:gap-4">
          <Link to="/character/new" className="group min-w-0 flex-1">
            <div className="relative overflow-hidden rounded-2xl border-2 border-blue-500/25 bg-gradient-to-br from-blue-500/15 via-indigo-500/10 to-violet-500/10 px-4 py-3 transition-all duration-300 hover:scale-[1.02] hover:border-blue-500/45 hover:shadow-lg hover:shadow-blue-500/20 sm:px-5 sm:py-3.5 dark:from-blue-500/20 dark:to-violet-500/15">
              <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/10 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
              <div className="relative flex items-center gap-3">
                <div className="rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 p-2 shadow-lg shadow-blue-500/30">
                  <Users className="size-5 text-white" />
                </div>
                <div className="min-w-0 flex-1 text-left">
                  <div className="text-base font-bold sm:text-lg">
                    I&apos;m a Player
                  </div>
                  <div className="text-muted-foreground text-xs sm:text-sm">
                    Create & manage characters
                  </div>
                </div>
                <ArrowRight className="text-muted-foreground size-5 shrink-0 transition-all group-hover:translate-x-0.5 group-hover:text-blue-500" />
              </div>
            </div>
          </Link>

          <Link to="/gm" className="group min-w-0 flex-1">
            <div className="relative overflow-hidden rounded-2xl border-2 border-amber-500/25 bg-gradient-to-br from-amber-500/15 via-orange-500/10 to-rose-500/10 px-4 py-3 transition-all duration-300 hover:scale-[1.02] hover:border-amber-500/45 hover:shadow-lg hover:shadow-amber-500/25 sm:px-5 sm:py-3.5 dark:from-amber-500/20 dark:to-rose-500/15">
              <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/10 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
              <div className="relative flex items-center gap-3">
                <div className="rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 p-2 shadow-lg shadow-amber-500/30">
                  <Crown className="size-5 text-white" />
                </div>
                <div className="min-w-0 flex-1 text-left">
                  <div className="text-base font-bold sm:text-lg">
                    I&apos;m a GM
                  </div>
                  <div className="text-muted-foreground text-xs sm:text-sm">
                    Run campaigns & battles
                  </div>
                </div>
                <ArrowRight className="text-muted-foreground size-5 shrink-0 transition-all group-hover:translate-x-0.5 group-hover:text-amber-500" />
              </div>
            </div>
          </Link>
        </div>

        <ul className="text-muted-foreground mt-5 flex w-full min-w-0 flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[11px] sm:text-xs">
          {heroNotes.map(item => (
            <li key={item} className="inline-flex items-center gap-1">
              <CheckCircle2 className="text-success size-3 shrink-0" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function OutcomePill({ outcome }: { outcome: (typeof dualityOutcomes)[0] }) {
  const isHope = outcome.resource === 'hope';
  return (
    <div
      className={cn(
        'min-w-0 rounded-md border px-2 py-1.5 text-center',
        isHope
          ? 'border-hope-muted bg-hope-muted/20'
          : 'border-fear-muted bg-fear-muted/20'
      )}
    >
      <p className="text-[10px] font-semibold uppercase opacity-75">
        {isHope ? 'Hope' : 'Fear'} · {outcome.result}
      </p>
      <p className="text-xs font-bold">{outcome.beat}</p>
    </div>
  );
}

function DualityCheatSheet({ defaultOpen }: { defaultOpen: boolean }) {
  return (
    <details className="group border-b" open={defaultOpen || undefined}>
      <summary className="hover:bg-muted/20 flex min-w-0 cursor-pointer list-none items-center justify-between gap-2 px-3 py-2.5 sm:px-4 [&::-webkit-details-marker]:hidden">
        <div className="flex min-w-0 items-center gap-2">
          <Dices className="text-primary size-4 shrink-0" />
          <span className="text-sm font-medium">Duality Dice cheat sheet</span>
        </div>
        <ChevronDown className="text-muted-foreground size-4 shrink-0 transition-transform group-open:rotate-180" />
      </summary>

      <div className="bg-muted/10 space-y-3 border-t px-3 py-3 sm:px-4">
        <div className="grid min-w-0 gap-2 sm:grid-cols-2">
          <p className="text-muted-foreground text-xs leading-relaxed">
            <Heart className="text-hope-foreground mr-1 inline size-3.5" />
            Hope die wins → you gain Hope.
          </p>
          <p className="text-muted-foreground text-xs leading-relaxed">
            <Dices className="text-fear-foreground mr-1 inline size-3.5" />
            Fear die wins → GM gains Fear.
          </p>
        </div>

        <div className="flex min-w-0 flex-wrap gap-1.5">
          {rollSteps.map((step, i) => (
            <span
              key={step}
              className="bg-background rounded-md border px-2 py-0.5 text-[11px]"
            >
              {i + 1}. {step}
            </span>
          ))}
        </div>

        <div className="grid min-w-0 grid-cols-2 gap-1.5">
          {dualityOutcomes.map(outcome => (
            <OutcomePill key={outcome.beat} outcome={outcome} />
          ))}
        </div>

        <Button asChild size="sm" variant="secondary" className="h-8 gap-1.5">
          <Link to="/rules/core-mechanics">
            <BookOpen className="size-3.5" />
            Full mechanics guide
          </Link>
        </Button>
      </div>
    </details>
  );
}

function ToolkitColumn({
  lane,
  highlighted,
}: {
  lane: ToolkitLane;
  highlighted: boolean;
}) {
  const FeaturedIcon = lane.featured.icon;
  return (
    <div
      className={cn(
        'min-w-0 border-b p-3 last:border-b-0 sm:p-3.5 lg:border-r lg:border-b-0 lg:last:border-r-0',
        lane.accent,
        highlighted && cn('ring-2 ring-inset', lane.ring)
      )}
    >
      <p className="text-muted-foreground mb-2 text-[10px] font-semibold tracking-wide uppercase">
        {lane.label}
      </p>
      <Link
        to={lane.featured.to}
        className="group hover:text-primary mb-2 flex min-w-0 items-center gap-2"
      >
        <FeaturedIcon className="size-4 shrink-0 opacity-80" />
        <span className="truncate text-sm font-semibold">
          {lane.featured.title}
        </span>
        <ChevronRight className="size-3.5 shrink-0 opacity-40 transition-transform group-hover:translate-x-0.5" />
      </Link>
      <ul className="space-y-0.5">
        {lane.links.map(link => (
          <li key={link.to}>
            <Link
              to={link.to}
              search={link.search}
              className="text-muted-foreground hover:text-foreground block truncate py-0.5 text-xs"
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function HomeExploreSection() {
  const [persona, setPersona] = React.useState<HomePersona>('new-rpg');
  const active = personas.find(p => p.id === persona)!;
  const steps = journeys[persona];
  const highlightLane = personaLane[persona];
  const showDualityOpen = persona === 'new-rpg' || persona === 'new-dh';

  return (
    <div id="explore" className="scroll-mt-20">
      <HubSection
        dense
        className="pt-6 pb-8 md:pt-8 md:pb-10"
        title="Explore the site"
        description="Pick where you're starting from — steps, tools, and references update from there."
      >
        <div className="bg-card min-w-0 overflow-hidden rounded-xl border shadow-sm">
          {/* Persona strip */}
          <div className="border-b p-2 sm:p-2.5">
            <p className="text-muted-foreground mb-2 px-1 text-[11px] font-medium tracking-wide uppercase">
              I am…
            </p>
            <div className="flex min-w-0 [scrollbar-width:none] gap-1.5 overflow-x-auto pb-0.5 [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
              {personas.map(option => {
                const Icon = option.icon;
                const selected = persona === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => setPersona(option.id)}
                    className={cn(
                      'inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-left text-xs transition-colors',
                      selected
                        ? 'border-primary bg-primary text-primary-foreground shadow-sm'
                        : 'border-border bg-background hover:bg-muted/50'
                    )}
                  >
                    <Icon className="size-3.5 shrink-0" />
                    <span className="max-w-[9rem] truncate font-medium sm:max-w-none">
                      {option.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Suggested steps */}
          <div className="bg-muted/15 border-b px-3 py-3 sm:px-4">
            <p className="mb-2 text-xs font-medium">
              Suggested for{' '}
              <span className="text-primary">{active.label.toLowerCase()}</span>
            </p>
            <ol className="space-y-1.5">
              {steps.map((step, index) => (
                <li key={step.title}>
                  <Link
                    to={step.to}
                    className="group hover:bg-background/80 hover:border-border/60 flex min-w-0 items-start gap-2 rounded-md border border-transparent px-2 py-1.5 transition-colors"
                  >
                    <span className="bg-primary text-primary-foreground flex size-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold">
                      {index + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="group-hover:text-primary truncate text-sm font-medium transition-colors">
                        {step.title}
                      </p>
                      <p className="text-muted-foreground line-clamp-2 text-[11px] leading-snug sm:line-clamp-1">
                        {step.description}
                      </p>
                    </div>
                    <ChevronRight className="text-muted-foreground mt-0.5 size-3.5 shrink-0 opacity-40" />
                  </Link>
                </li>
              ))}
            </ol>
          </div>

          <DualityCheatSheet key={persona} defaultOpen={showDualityOpen} />

          {/* Role tools */}
          <div className="grid min-w-0 lg:grid-cols-3">
            {toolkitLanes.map(lane => (
              <ToolkitColumn
                key={lane.id}
                lane={lane}
                highlighted={lane.id === highlightLane}
              />
            ))}
          </div>

          {/* SRD + footer */}
          <div className="bg-muted/10 border-t px-3 py-3 sm:px-4">
            <div className="mb-2 flex min-w-0 items-center justify-between gap-2">
              <p className="text-xs font-semibold">SRD reference</p>
              <Link
                to="/references"
                className="text-primary shrink-0 text-[11px] font-medium hover:underline"
              >
                Browse all
              </Link>
            </div>
            <div className="mb-3 flex min-w-0 flex-wrap gap-1.5">
              {referenceCategories.map(cat => (
                <Link
                  key={cat.to}
                  to={cat.to}
                  className="bg-background hover:border-primary/40 inline-flex min-w-0 items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] transition-colors"
                >
                  <span className="truncate">{cat.title}</span>
                  <span className="text-muted-foreground shrink-0">
                    {cat.count}
                  </span>
                </Link>
              ))}
            </div>
            <div className="divide-border flex min-w-0 flex-col gap-2 border-t pt-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
              <div className="flex min-w-0 flex-wrap gap-x-3 gap-y-1">
                {siteFeatures.map(feature => (
                  <Link
                    key={feature.title}
                    to={feature.to}
                    className="text-muted-foreground hover:text-foreground inline-flex min-w-0 items-center gap-1 text-[11px]"
                  >
                    <feature.icon className="size-3 shrink-0" />
                    <span className="truncate">{feature.title}</span>
                  </Link>
                ))}
              </div>
              <div className="flex shrink-0 gap-2">
                <Link
                  to="/rules"
                  className="text-primary text-[11px] font-medium hover:underline"
                >
                  Rules
                </Link>
                <Link
                  to="/login"
                  className="text-primary text-[11px] font-medium hover:underline"
                >
                  Sign in
                </Link>
              </div>
            </div>
          </div>
        </div>
      </HubSection>
    </div>
  );
}
