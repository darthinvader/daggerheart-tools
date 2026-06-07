import { createFileRoute, Link } from '@tanstack/react-router';
import type { LucideIcon } from 'lucide-react';

import { ReferenceTooltip } from '@/components/references/browser';
import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  ArrowRight,
  Backpack,
  Compass,
  Home,
  Shield,
  Skull,
  Sparkles,
  Swords,
  TreePine,
  Users,
} from '@/lib/icons';
import { cn } from '@/lib/utils';

export const Route = createFileRoute('/references/')({
  loader: () =>
    import('@/lib/data/reference-counts').then(m => m.loadReferenceCounts()),
  component: ReferencesIndexPage,
});

interface ReferenceCategory {
  to: string;
  countKey: string;
  title: string;
  description: string;
  tooltip: string;
  icon: LucideIcon;
  gradient: string;
  tint: string;
}

const referenceCategories: ReferenceCategory[] = [
  {
    to: '/references/equipment',
    countKey: 'equipment',
    title: 'Equipment',
    description:
      'Browse all weapons, armor, and combat wheelchairs organized by tier and category.',
    tooltip:
      'Equipment your character wields in combat — weapons for attacks, armor for protection. Tier 1 gear is for new characters; higher tiers unlock as you level.',
    icon: Swords,
    gradient: 'from-amber-500 to-orange-600',
    tint: 'bg-amber-500/10',
  },
  {
    to: '/references/classes',
    countKey: 'classes',
    title: 'Classes & Subclasses',
    description:
      'Explore all classes with their subclasses, features, domains, and progression.',
    tooltip:
      'Your class is the core of your character — it sets HP, Evasion, Hope Feature, and which domain cards you can learn. Pick class + subclass at level 1.',
    icon: Shield,
    gradient: 'from-purple-500 to-indigo-600',
    tint: 'bg-purple-500/10',
  },
  {
    to: '/references/ancestries',
    countKey: 'ancestries',
    title: 'Ancestries',
    description:
      'Discover ancestries with their unique physical characteristics and special features.',
    tooltip:
      'Ancestry is your character species or heritage (e.g., Human, Drakona). You get two mechanical features — primary and secondary — at creation.',
    icon: Users,
    gradient: 'from-teal-500 to-cyan-600',
    tint: 'bg-teal-500/10',
  },
  {
    to: '/references/communities',
    countKey: 'communities',
    title: 'Communities',
    description:
      'Learn about community backgrounds, traits, and unique community features.',
    tooltip:
      'Community is where your character grew up (e.g., Seaborne, Highborne). It grants a unique Community Feature alongside your ancestry.',
    icon: Home,
    gradient: 'from-green-500 to-emerald-600',
    tint: 'bg-green-500/10',
  },
  {
    to: '/references/domain-cards',
    countKey: 'domain-cards',
    title: 'Domain Cards',
    description:
      'Search through all spells, abilities, and grimoires organized by domain.',
    tooltip:
      'Domain cards are your character powers — spells, abilities, and grimoires from your class domains. You add them as you level up; they cost Hope or Stress to use.',
    icon: Sparkles,
    gradient: 'from-violet-500 to-purple-600',
    tint: 'bg-violet-500/10',
  },
  {
    to: '/references/inventory',
    countKey: 'inventory',
    title: 'Inventory Items',
    description:
      'Find utility items, consumables, potions, relics, modifications, and recipes.',
    tooltip:
      'Non-weapon gear — tools, potions, magic relics, equipment mods, and crafting recipes. Useful for loot, shopping, and downtime.',
    icon: Backpack,
    gradient: 'from-cyan-500 to-blue-600',
    tint: 'bg-cyan-500/10',
  },
  {
    to: '/references/adversaries',
    countKey: 'adversaries',
    title: 'Adversaries',
    description:
      'Review adversary roles, tiers, and traits for encounter planning.',
    tooltip:
      'Enemies and monsters for GMs. Each has a role (Bruiser, Skulk, etc.), tier (difficulty), and stat block with HP, Stress, and attacks.',
    icon: Skull,
    gradient: 'from-red-500 to-rose-600',
    tint: 'bg-red-500/10',
  },
  {
    to: '/references/environments',
    countKey: 'environments',
    title: 'Environments',
    description: 'Reference scene environments, hazards, and encounter tags.',
    tooltip:
      'Locations and situations for GMs — dungeons, social scenes, traversal challenges. Includes difficulty, impulses, and features.',
    icon: TreePine,
    gradient: 'from-emerald-500 to-green-600',
    tint: 'bg-emerald-500/10',
  },
  {
    to: '/references/gm-moves',
    countKey: 'gm-moves',
    title: 'GM Moves',
    description:
      'Quick reference for GM moves organized by category: soft, medium, and hard.',
    tooltip:
      'GM moves are how the Game Master reacts to players. Soft = warnings; Medium = consequences; Hard = immediate scene changes. Essential for new GMs.',
    icon: Compass,
    gradient: 'from-blue-500 to-cyan-600',
    tint: 'bg-blue-500/10',
  },
];

function ReferencesIndexPage() {
  const counts = Route.useLoaderData();

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-10 text-center">
        <h1 className="bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 bg-clip-text text-4xl font-bold text-transparent">
          Daggerheart Reference Guide
        </h1>
        <p className="text-muted-foreground mx-auto mt-3 max-w-2xl text-lg">
          Your comprehensive resource for all Daggerheart game data. Browse
          equipment, classes, ancestries, and more.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
        {referenceCategories.map(category => {
          const itemCount = counts[category.countKey];
          return (
            <Link key={category.to} to={category.to} className="group">
              <Card className="group-hover:border-primary/40 relative h-full overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl">
                <div className={`h-2 bg-gradient-to-r ${category.gradient}`} />
                <div
                  className={cn(
                    'pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100',
                    'from-primary/5 bg-gradient-to-br via-transparent to-transparent'
                  )}
                />
                <CardHeader className="relative flex h-full flex-col py-4">
                  <div className="flex flex-1 items-start gap-4">
                    <div
                      className={cn(
                        'ring-border/50 shrink-0 rounded-xl p-3 shadow-sm ring-1 transition-all duration-300 group-hover:scale-110',
                        category.tint
                      )}
                    >
                      <category.icon className="size-5" />
                    </div>
                    <div className="flex min-w-0 flex-1 flex-col">
                      <ReferenceTooltip content={category.tooltip} side="top">
                        <CardTitle className="group-hover:text-primary cursor-help text-base transition-colors">
                          {category.title}
                        </CardTitle>
                      </ReferenceTooltip>
                      <CardDescription className="mt-1 line-clamp-3 text-xs leading-relaxed">
                        {category.description}
                      </CardDescription>
                      <div className="mt-auto flex items-center gap-2 pt-3">
                        {itemCount != null && (
                          <Badge
                            variant="secondary"
                            className="text-xs font-medium"
                          >
                            {itemCount} items
                          </Badge>
                        )}
                        <span className="text-primary/60 flex items-center gap-1 text-xs font-medium">
                          Browse
                          <ArrowRight className="size-3.5" />
                        </span>
                      </div>
                    </div>
                  </div>
                </CardHeader>
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
