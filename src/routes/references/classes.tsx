// Classes reference page — Browser pattern
// Homogenous design: list panel + detail panel, matching all other references.

import { createFileRoute } from '@tanstack/react-router';
import { ChevronDown, Shield } from 'lucide-react';
import * as React from 'react';
import { z } from 'zod';

import {
  CompactListItem,
  ReferencePage,
  type ReferencePageConfig,
} from '@/components/references/browser';
import type { ComparisonItem } from '@/components/references/compare-context';
import { Badge } from '@/components/ui/badge';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import {
  ALL_CLASSES,
  type GameClass,
  type GameSubclass,
} from '@/lib/data/classes';
import {
  Backpack,
  HelpCircle,
  Layers,
  Link2,
  Sparkles,
  Star,
  Target,
} from '@/lib/icons';
import { cn } from '@/lib/utils';

export const Route = createFileRoute('/references/classes')({
  component: ClassesReferencePage,
  validateSearch: search =>
    z
      .object({
        q: z.string().optional().catch(undefined),
        sort: z.enum(['name', 'domain']).optional().catch(undefined),
        dir: z.enum(['asc', 'desc']).optional().catch(undefined),
      })
      .parse(search),
});

// Domain color mappings
const domainColors: Record<string, string> = {
  Arcana:
    'bg-violet-500/10 text-violet-700 dark:text-violet-400 border-violet-500/30',
  Blade: 'bg-red-500/10 text-red-700 dark:text-red-400 border-red-500/30',
  Bone: 'bg-stone-500/10 text-stone-700 dark:text-stone-400 border-stone-500/30',
  Codex:
    'bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/30',
  Grace: 'bg-pink-500/10 text-pink-700 dark:text-pink-400 border-pink-500/30',
  Midnight:
    'bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 border-indigo-500/30',
  Sage: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/30',
  Splendor:
    'bg-yellow-500/10 text-yellow-700 dark:text-yellow-400 border-yellow-500/30',
  Valor:
    'bg-orange-500/10 text-orange-700 dark:text-orange-400 border-orange-500/30',
};

// Class-specific gradient colors
const classGradients: Record<string, string> = {
  Bard: 'from-pink-500 to-rose-600',
  Druid: 'from-green-500 to-emerald-600',
  Guardian: 'from-slate-500 to-zinc-600',
  Ranger: 'from-lime-500 to-green-600',
  Rogue: 'from-purple-500 to-violet-600',
  Seraph: 'from-yellow-400 to-amber-500',
  Sorcerer: 'from-red-500 to-orange-600',
  Warrior: 'from-red-600 to-rose-700',
  Wizard: 'from-blue-500 to-indigo-600',
};

const featureTypeColors: Record<string, string> = {
  foundation:
    'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/30',
  specialization:
    'bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/30',
  mastery:
    'bg-purple-500/10 text-purple-700 dark:text-purple-400 border-purple-500/30',
  active:
    'bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/30',
};

// ─── Helpers ───

type SectionLabelProps = {
  label: string;
  tooltip: string;
  icon: React.ComponentType<{ className?: string }>;
  className?: string;
};

function SectionLabel({
  label,
  tooltip,
  icon: Icon,
  className,
}: SectionLabelProps) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <div
          className={cn(
            'inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold tracking-wide uppercase',
            className
          )}
        >
          <Icon className="size-3" />
          {label}
        </div>
      </TooltipTrigger>
      <TooltipContent sideOffset={6}>{tooltip}</TooltipContent>
    </Tooltip>
  );
}

// ─── Subclass Card ───

function SubclassCard({ subclass }: { subclass: GameSubclass }) {
  const [isOpen, setIsOpen] = React.useState(false);
  const spellcastTrait =
    'spellcastTrait' in subclass ? subclass.spellcastTrait : null;

  return (
    <div className="bg-muted/30 rounded-lg border">
      <button
        type="button"
        onClick={() => setIsOpen(o => !o)}
        className="hover:bg-muted/50 flex w-full items-center justify-between gap-3 p-3 text-left transition-colors"
      >
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="font-semibold">{subclass.name}</span>
            {spellcastTrait && (
              <Badge variant="outline" className="text-[10px]">
                {spellcastTrait}
              </Badge>
            )}
          </div>
          <p className="text-muted-foreground mt-0.5 text-xs">
            {subclass.description}
          </p>
        </div>
        <ChevronDown
          className={cn(
            'text-muted-foreground size-4 shrink-0 transition-transform',
            isOpen && 'rotate-180'
          )}
        />
      </button>
      {isOpen && (
        <div className="border-t p-3">
          <div className="space-y-2">
            {subclass.features.map((feature, idx) => (
              <div key={idx} className="bg-muted/50 rounded-lg p-3">
                <div className="mb-1 flex items-center justify-between gap-2">
                  <span className="font-medium">{feature.name}</span>
                  <div className="flex shrink-0 gap-1">
                    <Badge
                      variant="outline"
                      className={cn(
                        'text-[10px]',
                        featureTypeColors[feature.type] ??
                          featureTypeColors.active
                      )}
                    >
                      {feature.type}
                    </Badge>
                    <Badge variant="outline" className="text-[10px]">
                      Lvl {feature.level}
                    </Badge>
                  </div>
                </div>
                <p className="text-muted-foreground text-sm">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Detail Sections ───

function ClassDetailHeader({ gameClass }: { gameClass: GameClass }) {
  const gradient =
    classGradients[gameClass.name] ?? 'from-gray-500 to-slate-600';

  return (
    <div className={`rounded-xl bg-gradient-to-r p-5 ${gradient}`}>
      <div className="rounded-lg bg-black/30 p-4">
        <h2 className="text-2xl font-semibold text-white drop-shadow">
          <Shield className="mr-2 inline-block size-6" />
          {gameClass.name}
        </h2>
        <p className="mt-2 text-white/85">{gameClass.description}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {gameClass.domains.map(domain => (
            <Badge
              key={domain}
              className="border-slate-900/40 bg-slate-900/80 text-white"
            >
              {domain}
            </Badge>
          ))}
        </div>
      </div>
    </div>
  );
}

function ClassDetailBaseStats({ gameClass }: { gameClass: GameClass }) {
  return (
    <div className="bg-card rounded-lg border p-4">
      <div className="mb-3">
        <SectionLabel
          label="Base Stats"
          tooltip="Starting hit points and evasion for a new character."
          icon={Target}
          className="border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-4">
          <Tooltip>
            <TooltipTrigger asChild>
              <div className="text-muted-foreground text-sm">Hit Points</div>
            </TooltipTrigger>
            <TooltipContent sideOffset={6}>
              Starting HP before level-ups and gear.
            </TooltipContent>
          </Tooltip>
          <div className="text-2xl font-bold text-red-600 dark:text-red-400">
            {gameClass.startingHitPoints}
          </div>
        </div>
        <div className="rounded-lg border border-blue-500/30 bg-blue-500/10 p-4">
          <Tooltip>
            <TooltipTrigger asChild>
              <div className="text-muted-foreground text-sm">Evasion</div>
            </TooltipTrigger>
            <TooltipContent sideOffset={6}>
              Base target number to avoid hits.
            </TooltipContent>
          </Tooltip>
          <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
            {gameClass.startingEvasion}
          </div>
        </div>
      </div>
    </div>
  );
}

function ClassDetailHopeFeature({ gameClass }: { gameClass: GameClass }) {
  return (
    <div className="bg-card rounded-lg border p-4">
      <div className="mb-3">
        <SectionLabel
          label="Hope Feature"
          tooltip="Signature feature powered by spending Hope."
          icon={Sparkles}
          className="border-yellow-500/30 bg-yellow-500/10 text-yellow-700 dark:text-yellow-300"
        />
      </div>
      <div className="bg-muted/50 rounded-lg p-3">
        <div className="mb-1 flex items-center justify-between gap-3">
          <span className="font-semibold text-yellow-700 dark:text-yellow-300">
            {gameClass.hopeFeature.name}
          </span>
          <Badge className="border-yellow-500/30 bg-yellow-500/15 text-yellow-700 dark:text-yellow-300">
            {gameClass.hopeFeature.hopeCost} Hope
          </Badge>
        </div>
        <p className="text-muted-foreground text-sm">
          {gameClass.hopeFeature.description}
        </p>
      </div>
    </div>
  );
}

function ClassDetailFeatures({ gameClass }: { gameClass: GameClass }) {
  return (
    <div className="bg-card rounded-lg border p-4">
      <div className="mb-3">
        <SectionLabel
          label="Class Features"
          tooltip="Foundation, specialization, and mastery features unique to this class."
          icon={Star}
          className="border-violet-500/30 bg-violet-500/10 text-violet-700 dark:text-violet-300"
        />
      </div>
      <div className="space-y-2">
        {gameClass.classFeatures.map((feature, idx) => (
          <div key={idx} className="bg-muted/50 rounded-lg p-3">
            <div className="mb-1 flex items-center gap-2">
              <span className="font-medium">{feature.name}</span>
              <Badge variant="outline" className="text-xs">
                {feature.type}
              </Badge>
            </div>
            <p className="text-muted-foreground text-sm">
              {feature.description}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

function ClassDetailItems({ gameClass }: { gameClass: GameClass }) {
  return (
    <div className="bg-card rounded-lg border p-4">
      <div className="mb-3">
        <SectionLabel
          label="Class Items"
          tooltip="Starting equipment or signature items for this class."
          icon={Backpack}
          className="border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300"
        />
      </div>
      <ul className="text-muted-foreground list-inside list-disc text-sm">
        {gameClass.classItems.map((item, idx) => (
          <li key={idx}>{item}</li>
        ))}
      </ul>
    </div>
  );
}

function ClassDetailSubclasses({ gameClass }: { gameClass: GameClass }) {
  return (
    <div className="bg-card rounded-lg border p-4">
      <div className="mb-4 flex items-center justify-between gap-3">
        <SectionLabel
          label="Subclasses"
          tooltip="Specializations that add features and flavor."
          icon={Layers}
          className="border-indigo-500/30 bg-indigo-500/10 text-indigo-700 dark:text-indigo-300"
        />
        <Badge variant="outline">{gameClass.subclasses.length}</Badge>
      </div>
      <div className="space-y-4">
        {gameClass.subclasses.map(subclass => (
          <SubclassCard key={subclass.name} subclass={subclass} />
        ))}
      </div>
    </div>
  );
}

function ClassDetailBackgroundQuestions({
  gameClass,
}: {
  gameClass: GameClass;
}) {
  return (
    <div className="bg-card rounded-lg border p-4">
      <div className="mb-3">
        <SectionLabel
          label="Background Questions"
          tooltip="Prompts to ground your character's backstory."
          icon={HelpCircle}
          className="border-sky-500/30 bg-sky-500/10 text-sky-700 dark:text-sky-300"
        />
      </div>
      <ul className="text-muted-foreground list-inside list-decimal space-y-1 text-sm">
        {gameClass.backgroundQuestions.map((q, idx) => (
          <li key={idx}>{q}</li>
        ))}
      </ul>
    </div>
  );
}

function ClassDetailConnections({ gameClass }: { gameClass: GameClass }) {
  return (
    <div className="bg-card rounded-lg border p-4">
      <div className="mb-3">
        <SectionLabel
          label="Connections"
          tooltip="Relationship prompts and bonds tied to this class."
          icon={Link2}
          className="border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300"
        />
      </div>
      <ul className="text-muted-foreground list-inside list-disc space-y-1 text-sm">
        {gameClass.connections.map((c, idx) => (
          <li key={idx}>{c}</li>
        ))}
      </ul>
    </div>
  );
}

function ClassDetail({ gameClass }: { gameClass: GameClass }) {
  return (
    <div className="space-y-6">
      <ClassDetailHeader gameClass={gameClass} />
      <ClassDetailBaseStats gameClass={gameClass} />
      <ClassDetailHopeFeature gameClass={gameClass} />
      <ClassDetailFeatures gameClass={gameClass} />
      <ClassDetailItems gameClass={gameClass} />
      <ClassDetailSubclasses gameClass={gameClass} />
      <ClassDetailBackgroundQuestions gameClass={gameClass} />
      <ClassDetailConnections gameClass={gameClass} />
    </div>
  );
}

// ─── Filter / Sort ───

function filterClasses(items: GameClass[], search: string): GameClass[] {
  if (!search) return items;
  const searchLower = search.toLowerCase();
  return items.filter(
    gameClass =>
      gameClass.name.toLowerCase().includes(searchLower) ||
      gameClass.description.toLowerCase().includes(searchLower) ||
      gameClass.domains.some(domain =>
        domain.toLowerCase().includes(searchLower)
      ) ||
      gameClass.subclasses.some(subclass =>
        subclass.name.toLowerCase().includes(searchLower)
      )
  );
}

// ─── Page Config ───

const config: ReferencePageConfig<GameClass> = {
  routePath: '/references/classes',
  routeName: 'classes',
  title: 'classes',
  items: [...ALL_CLASSES],
  getId: item => item.name,
  getName: item => item.name,
  sortOptions: [
    {
      key: 'name',
      label: 'Name',
      sort: (a, b) => a.name.localeCompare(b.name),
    },
    {
      key: 'domain',
      label: 'Domain',
      sort: (a, b) => {
        const c = a.domains[0].localeCompare(b.domains[0]);
        return c === 0 ? a.name.localeCompare(b.name) : c;
      },
    },
  ],
  defaultSortKey: 'name',
  filterConfig: {
    generateChips: () => [],
    apply: (items, search) => filterClasses(items, search),
  },
  groupBy: items => [{ label: 'Classes', items }],
  renderListItem: ({ item, isSelected, onClick, compareButton }) => (
    <CompactListItem
      id={item.name}
      isSelected={isSelected}
      onClick={onClick}
      colorStripe={cn(
        'bg-gradient-to-b',
        classGradients[item.name] ?? 'from-gray-500 to-slate-600'
      )}
      icon={<Shield className="size-4 text-purple-500" />}
      title={item.name}
      subtitle={`${item.startingHitPoints} HP · ${item.startingEvasion} EV · ${item.subclasses.length} subclasses`}
      badges={item.domains.map(domain => (
        <Badge
          key={domain}
          variant="outline"
          className={cn('text-[10px]', domainColors[domain] ?? 'bg-muted')}
        >
          {domain}
        </Badge>
      ))}
      rightContent={compareButton}
    />
  ),
  renderDetail: item => <ClassDetail gameClass={item} />,
  detailTitle: item => item.name,
  detailSubtitle: item => item.domains.join(' · '),
  getCopyText: item =>
    `${item.name}\n${item.domains.join(' · ')}\nHP ${item.startingHitPoints} · EV ${item.startingEvasion}\n\n${item.description}`,
  getCompareItem: item => ({ id: item.name, name: item.name, data: item }),
  renderComparison: (items: ComparisonItem<GameClass>[]) => (
    <div className="grid gap-6 md:grid-cols-2">
      {items.map(ci => (
        <div key={ci.id} className="space-y-6">
          <ClassDetail gameClass={ci.data} />
        </div>
      ))}
    </div>
  ),
  compareTitle: 'Compare Classes',
};

// ─── Main Page ───

function ClassesReferencePage() {
  const searchParams = Route.useSearch();
  return (
    <ReferencePage
      config={config}
      initialSearchQuery={searchParams.q}
      initialSortBy={searchParams.sort}
      initialSortDir={searchParams.dir}
    />
  );
}
