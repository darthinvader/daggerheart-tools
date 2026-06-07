import { createFileRoute, Link } from '@tanstack/react-router';
import type { LucideIcon } from 'lucide-react';
import { Search } from 'lucide-react';
import * as React from 'react';

import { ReferenceTooltip } from '@/components/references/browser';
import {
  HubGlossaryStrip,
  HubGuideIntro,
  HubQuickLinkChips,
  HubReferenceSearchChips,
  HubSuggestedSearchChips,
  HubWorkflowTipsCompact,
} from '@/components/shared/hub-onboarding';
import {
  HubCardGrid,
  HubHero,
  HubPage,
  HubSection,
} from '@/components/shared/hub-page-layout';
import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import {
  REFERENCE_BROWSER_TIPS,
  REFERENCE_GLOSSARY_CHIPS,
  REFERENCE_HUB_SEARCH_TERMS,
  REFERENCE_QUICK_LINKS,
  REFERENCE_SUGGESTED_SEARCHES,
} from '@/lib/data/hub-onboarding';
import {
  ArrowRight,
  Backpack,
  Compass,
  Home,
  Library,
  Shield,
  Skull,
  Sparkles,
  Swords,
  TreePine,
  Users,
} from '@/lib/icons';
import { cn } from '@/lib/utils';
import {
  buildSearchIndex,
  searchIndexed,
} from '@/lib/utils/search/inverted-index';

export const Route = createFileRoute('/references/')({
  loader: () =>
    import('@/lib/data/reference-counts').then(m => m.loadReferenceCounts()),
  component: ReferencesIndexPage,
});

type ReferenceAudience = 'all' | 'player' | 'gm';

interface ReferenceCategory {
  to: string;
  countKey: string;
  title: string;
  description: string;
  tooltip: string;
  icon: LucideIcon;
  gradient: string;
  tint: string;
  audience?: 'gm';
}

const referenceCategories: ReferenceCategory[] = [
  {
    to: '/references/equipment',
    countKey: 'equipment',
    title: 'Equipment',
    description: 'Weapons, armor, and wheelchairs by tier.',
    tooltip:
      'Equipment your character wields in combat — weapons for attacks, armor for protection.',
    icon: Swords,
    gradient: 'from-amber-500 to-orange-600',
    tint: 'bg-amber-500/10',
  },
  {
    to: '/references/classes',
    countKey: 'classes',
    title: 'Classes & Subclasses',
    description: 'Classes, subclasses, domains, and progression.',
    tooltip:
      'Your class sets HP, Evasion, Hope Feature, and which domain cards you can learn.',
    icon: Shield,
    gradient: 'from-purple-500 to-indigo-600',
    tint: 'bg-purple-500/10',
  },
  {
    to: '/references/ancestries',
    countKey: 'ancestries',
    title: 'Ancestries',
    description: 'Species, heritage traits, and features.',
    tooltip: 'Ancestry is your character species or heritage.',
    icon: Users,
    gradient: 'from-teal-500 to-cyan-600',
    tint: 'bg-teal-500/10',
  },
  {
    to: '/references/communities',
    countKey: 'communities',
    title: 'Communities',
    description: 'Backgrounds, bonds, and community features.',
    tooltip: 'Community is where your character grew up.',
    icon: Home,
    gradient: 'from-green-500 to-emerald-600',
    tint: 'bg-green-500/10',
  },
  {
    to: '/references/domain-cards',
    countKey: 'domain-cards',
    title: 'Domain Cards',
    description: 'Spells, abilities, and grimoires by domain.',
    tooltip: 'Domain cards are powers from class domains.',
    icon: Sparkles,
    gradient: 'from-violet-500 to-purple-600',
    tint: 'bg-violet-500/10',
  },
  {
    to: '/references/inventory',
    countKey: 'inventory',
    title: 'Inventory Items',
    description: 'Consumables, relics, mods, and recipes.',
    tooltip: 'Non-weapon gear — tools, potions, relics, and recipes.',
    icon: Backpack,
    gradient: 'from-cyan-500 to-blue-600',
    tint: 'bg-cyan-500/10',
  },
  {
    to: '/references/adversaries',
    countKey: 'adversaries',
    title: 'Adversaries',
    description: 'Enemy stat blocks, roles, and tiers.',
    tooltip: 'Enemies and monsters for GMs.',
    icon: Skull,
    gradient: 'from-red-500 to-rose-600',
    tint: 'bg-red-500/10',
    audience: 'gm',
  },
  {
    to: '/references/environments',
    countKey: 'environments',
    title: 'Environments',
    description: 'Scene hazards, impulses, and tags.',
    tooltip: 'Locations and situations for GMs.',
    icon: TreePine,
    gradient: 'from-emerald-500 to-green-600',
    tint: 'bg-emerald-500/10',
    audience: 'gm',
  },
  {
    to: '/references/gm-moves',
    countKey: 'gm-moves',
    title: 'GM Moves',
    description: 'Soft, medium, and hard GM reactions.',
    tooltip: 'How the GM responds to players.',
    icon: Compass,
    gradient: 'from-blue-500 to-cyan-600',
    tint: 'bg-blue-500/10',
    audience: 'gm',
  },
];

const REFERENCE_CATEGORY_INDEX = buildSearchIndex(
  referenceCategories.map(category => ({
    id: category.countKey,
    item: category,
    text: [category.title, category.description, category.tooltip].join(' '),
  }))
);

function categorySearchText(category: ReferenceCategory): string {
  return [category.title, category.description, category.tooltip].join(' ');
}

function ReferenceCategoryCard({
  category,
  itemCount,
  compact = false,
}: {
  category: ReferenceCategory;
  itemCount?: number;
  compact?: boolean;
}) {
  return (
    <Link to={category.to} className="group h-full">
      <Card
        className={cn(
          'group-hover:border-primary/40 relative h-full overflow-hidden transition-all hover:-translate-y-0.5 hover:shadow-md',
          compact && 'shadow-none'
        )}
      >
        <div
          className={cn(
            'bg-gradient-to-r',
            category.gradient,
            compact ? 'h-1' : 'h-1.5'
          )}
        />
        <CardHeader
          className={cn(
            'relative',
            compact ? 'p-3' : 'flex h-full flex-col p-4'
          )}
        >
          <div className="flex items-start gap-2.5">
            <div
              className={cn(
                'ring-border/50 shrink-0 rounded-lg shadow-sm ring-1',
                category.tint,
                compact ? 'p-2' : 'rounded-xl p-2.5'
              )}
            >
              <category.icon className={compact ? 'size-4' : 'size-5'} />
            </div>
            <div className="min-w-0 flex-1">
              <ReferenceTooltip content={category.tooltip} side="top">
                <CardTitle
                  className={cn(
                    'group-hover:text-primary cursor-help transition-colors',
                    compact ? 'text-sm' : 'text-base'
                  )}
                >
                  {category.title}
                </CardTitle>
              </ReferenceTooltip>
              <CardDescription
                className={cn(
                  'mt-0.5 line-clamp-1 leading-snug',
                  compact ? 'text-[11px]' : 'line-clamp-2 text-xs'
                )}
              >
                {category.description}
              </CardDescription>
              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                {itemCount != null && (
                  <Badge variant="secondary" className="text-[10px]">
                    {itemCount}
                  </Badge>
                )}
                {category.audience === 'gm' && (
                  <Badge variant="outline" className="text-[10px]">
                    GM
                  </Badge>
                )}
                <ArrowRight className="text-primary/50 ml-auto size-3 opacity-0 transition-opacity group-hover:opacity-100" />
              </div>
            </div>
          </div>
        </CardHeader>
      </Card>
    </Link>
  );
}

function filterCategories(
  categories: ReferenceCategory[],
  search: string,
  audience: ReferenceAudience
): {
  categories: ReferenceCategory[];
  approximate: boolean;
  queryTokens: string[];
} {
  const audiencePool = categories.filter(category => {
    if (audience === 'player' && category.audience === 'gm') return false;
    if (audience === 'gm' && category.audience !== 'gm') return false;
    return true;
  });

  const result = searchIndexed(
    REFERENCE_CATEGORY_INDEX,
    audiencePool,
    search,
    categorySearchText,
    category => category.countKey,
    6
  );

  return {
    categories: result.items,
    approximate: result.approximate,
    queryTokens: result.queryTokens,
  };
}

function ReferencesIndexPage() {
  const counts = Route.useLoaderData();
  const [search, setSearch] = React.useState('');
  const [audience, setAudience] = React.useState<ReferenceAudience>('all');

  const totalItems = Object.values(counts).reduce<number>(
    (sum, n) => sum + (typeof n === 'number' ? n : 0),
    0
  );

  const {
    categories: filteredCategories,
    approximate,
    queryTokens,
  } = React.useMemo(
    () => filterCategories(referenceCategories, search, audience),
    [search, audience]
  );

  const playerCategories = filteredCategories.filter(c => c.audience !== 'gm');
  const gmCategories = filteredCategories.filter(c => c.audience === 'gm');
  const showSplit = audience === 'all' && !search.trim();

  return (
    <HubPage>
      <HubHero
        compact
        icon={Library}
        title="Daggerheart Reference Guide"
        description="Searchable SRD stat blocks, cards, and gear."
      >
        <Badge variant="secondary" className="text-xs">
          {totalItems > 0 ? `${totalItems}+ entries` : 'SRD data'}
        </Badge>
      </HubHero>

      <HubSection dense className="bg-muted/10 border-b">
        <HubGuideIntro variant="references" />
      </HubSection>

      <HubSection
        dense
        className="bg-muted/10 border-t pb-16"
        title="Explore the SRD"
        description="Search categories or jump straight into a browser."
        action={
          <Badge variant="secondary" className="text-[10px]">
            {filteredCategories.length} categor
            {filteredCategories.length !== 1 ? 'ies' : 'y'}
          </Badge>
        }
      >
        <div className="bg-card space-y-5 rounded-xl border p-4 shadow-sm md:p-5">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-start">
            <div className="relative min-w-0 flex-1 space-y-2">
              <div className="relative">
                <Search className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" />
                <Input
                  placeholder="Search categories… (ranger, armor, goblin)"
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  className="h-10 pl-9"
                />
              </div>
              {!search.trim() && (
                <HubSuggestedSearchChips
                  terms={REFERENCE_HUB_SEARCH_TERMS}
                  onSelect={setSearch}
                />
              )}
              {search.trim() && queryTokens.length > 0 && (
                <p className="text-muted-foreground text-xs">
                  Searching for:{' '}
                  <span className="text-foreground font-medium">
                    {queryTokens.join(', ')}
                  </span>
                  {approximate && <span> — closest category matches</span>}
                </p>
              )}
            </div>
            <ToggleGroup
              type="single"
              value={audience}
              onValueChange={value => {
                if (value === 'all' || value === 'player' || value === 'gm') {
                  setAudience(value);
                }
              }}
              variant="outline"
              size="sm"
              className="shrink-0"
            >
              <ToggleGroupItem value="all">Everyone</ToggleGroupItem>
              <ToggleGroupItem value="player">Players</ToggleGroupItem>
              <ToggleGroupItem value="gm">GMs</ToggleGroupItem>
            </ToggleGroup>
          </div>

          {!search.trim() && (
            <div className="space-y-3 border-t pt-4">
              <HubReferenceSearchChips items={REFERENCE_SUGGESTED_SEARCHES} />
              <HubQuickLinkChips links={REFERENCE_QUICK_LINKS} />
              <HubGlossaryStrip chips={REFERENCE_GLOSSARY_CHIPS} />
            </div>
          )}

          <div className="space-y-4 border-t pt-4">
            {filteredCategories.length === 0 ? (
              <p className="text-muted-foreground py-8 text-center text-sm">
                No categories match &quot;{search}&quot;. Try another keyword or
                audience.
              </p>
            ) : showSplit ? (
              <>
                {playerCategories.length > 0 && (
                  <div className="space-y-3">
                    <h3 className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                      Player essentials
                    </h3>
                    <HubCardGrid columns="wide">
                      {playerCategories.map(category => (
                        <ReferenceCategoryCard
                          key={category.to}
                          category={category}
                          itemCount={counts[category.countKey]}
                          compact
                        />
                      ))}
                    </HubCardGrid>
                  </div>
                )}
                {gmCategories.length > 0 && (
                  <div className="space-y-3">
                    <h3 className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                      GM toolkit
                    </h3>
                    <HubCardGrid columns="dense">
                      {gmCategories.map(category => (
                        <ReferenceCategoryCard
                          key={category.to}
                          category={category}
                          itemCount={counts[category.countKey]}
                          compact
                        />
                      ))}
                    </HubCardGrid>
                  </div>
                )}
              </>
            ) : (
              <HubCardGrid columns="wide">
                {filteredCategories.map(category => (
                  <ReferenceCategoryCard
                    key={category.to}
                    category={category}
                    itemCount={counts[category.countKey]}
                    compact
                  />
                ))}
              </HubCardGrid>
            )}
          </div>

          <HubWorkflowTipsCompact
            className="border-t bg-transparent pt-4"
            label="Browser quick tips"
            tips={REFERENCE_BROWSER_TIPS}
          />
        </div>
      </HubSection>
    </HubPage>
  );
}
