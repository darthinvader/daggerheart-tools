/**
 * Official content browser — list cards (minified, reference-styled).
 */
import {
  AlertTriangle,
  GitFork,
  Heart,
  Layers,
  Shield,
  Skull,
  Sparkles,
  Target,
  TreePine,
  Zap,
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import type { Adversary } from '@/lib/schemas/adversaries';
import type { DomainCard } from '@/lib/schemas/domains';
import type { Environment } from '@/lib/schemas/environments';
import { getCardCosts } from '@/lib/utils/card-costs';

import { formatThresholds, levelColors } from './content-detail-views';
import { roleColors, tierColors } from './homebrew-list-config';
import { TYPE_CONFIG, TYPE_GRADIENTS } from './official-content-browser-config';
import type {
  OfficialContentType,
  OfficialItem,
} from './use-official-content-filter';

function ForkButton({ onFork }: { onFork: () => void }) {
  return (
    <Button
      size="icon"
      variant="ghost"
      className="size-6"
      onClick={e => {
        e.stopPropagation();
        onFork();
      }}
      title="Fork"
    >
      <GitFork className="size-3" />
    </Button>
  );
}

interface CardProps {
  item: OfficialItem;
  onView: () => void;
  onFork: () => void;
}

function AdversaryCard({ item, onView, onFork }: CardProps) {
  const adv = item.rawData as Adversary;
  const tierBadge = tierColors[adv.tier] ?? '';
  const roleBadge = roleColors[adv.role] ?? '';

  return (
    <Card
      className="hover:border-primary/50 group h-full cursor-pointer overflow-hidden transition-all hover:shadow-lg"
      onClick={onView}
    >
      <div className={`h-1 bg-gradient-to-r ${TYPE_GRADIENTS.adversary}`} />
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="flex items-center gap-2 text-base">
            <Skull className="text-muted-foreground size-4" />
            {item.name}
          </CardTitle>
          <ForkButton onFork={onFork} />
        </div>
        <div className="mt-1 flex flex-wrap gap-1">
          <Badge variant="outline" className={`py-0 text-xs ${tierBadge}`}>
            T{adv.tier}
          </Badge>
          <Badge variant="outline" className={`py-0 text-xs ${roleBadge}`}>
            {adv.role}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="bg-muted/40 text-muted-foreground grid grid-cols-2 gap-1 rounded border p-2 text-xs">
          <div>
            <Target className="mr-1 inline size-3" />
            {adv.difficulty}
          </div>
          <div>
            <Layers className="mr-1 inline size-3" />
            {formatThresholds(adv.thresholds)}
          </div>
          <div>
            <Heart className="mr-1 inline size-3" />
            {adv.hp} HP
          </div>
          <div>
            <AlertTriangle className="mr-1 inline size-3" />
            {adv.stress} Stress
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function EnvironmentCard({ item, onView, onFork }: CardProps) {
  const env = item.rawData as Environment;
  const tierBadge = tierColors[env.tier] ?? '';

  return (
    <Card
      className="hover:border-primary/50 group h-full cursor-pointer overflow-hidden transition-all hover:shadow-lg"
      onClick={onView}
    >
      <div className={`h-1 bg-gradient-to-r ${TYPE_GRADIENTS.environment}`} />
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="flex items-center gap-2 text-base">
            <TreePine className="text-muted-foreground size-4" />
            {item.name}
          </CardTitle>
          <ForkButton onFork={onFork} />
        </div>
        <div className="mt-1 flex flex-wrap gap-1">
          <Badge variant="outline" className={`py-0 text-xs ${tierBadge}`}>
            T{env.tier}
          </Badge>
          <Badge variant="outline" className="py-0 text-xs">
            {env.type}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <CardDescription className="line-clamp-2 text-xs">
          {env.description}
        </CardDescription>
        <div className="text-muted-foreground mt-2 flex gap-3 text-xs">
          <span>
            <Target className="mr-1 inline size-3" />
            {env.difficulty}
          </span>
          <span>
            <Sparkles className="mr-1 inline size-3" />
            {env.features.length} features
          </span>
        </div>
      </CardContent>
    </Card>
  );
}

function DomainCardCard({ item, onView, onFork }: CardProps) {
  const card = item.rawData as DomainCard;
  const lvlColor = levelColors[card.level] ?? '';
  const costs = getCardCosts(card);
  const hopeCosts = costs.activationCosts.filter(c => c.type === 'Hope');
  const stressCosts = costs.activationCosts.filter(c => c.type === 'Stress');

  return (
    <Card
      className="hover:border-primary/50 group h-full cursor-pointer overflow-hidden transition-all hover:shadow-lg"
      onClick={onView}
    >
      <div className={`h-1 bg-gradient-to-r ${TYPE_GRADIENTS.domain_card}`} />
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="flex items-center gap-2 text-base leading-tight">
            <Sparkles className="text-muted-foreground size-4" />
            <span className="line-clamp-1">{item.name}</span>
          </CardTitle>
          <ForkButton onFork={onFork} />
        </div>
        <div className="mt-1 flex flex-wrap gap-1">
          <Badge className={`py-0 text-xs ${lvlColor}`}>Lvl {card.level}</Badge>
          <Badge
            variant="outline"
            className="border-purple-500/30 bg-purple-500/10 py-0 text-xs text-purple-700 dark:text-purple-300"
          >
            {card.domain}
          </Badge>
          <Badge
            variant="outline"
            className="border-cyan-500/30 bg-cyan-500/10 py-0 text-xs text-cyan-700 dark:text-cyan-300"
          >
            {card.type}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <CardDescription className="line-clamp-3 text-xs">
          {card.description}
        </CardDescription>
        <div className="bg-muted/40 mt-2 flex flex-wrap items-center gap-2 rounded border p-2 text-xs">
          <div className="flex items-center gap-1">
            <Zap className="size-3 text-sky-600" />
            <span className="font-medium">{costs.recallCost} Recall</span>
          </div>
          {hopeCosts.length > 0 && (
            <div className="flex items-center gap-1">
              <Heart className="size-3 text-amber-600" />
              <span className="font-medium">
                {hopeCosts
                  .map(c => (c.amount === 'any' ? 'X' : c.amount))
                  .join('+')}{' '}
                Hope
              </span>
            </div>
          )}
          {stressCosts.length > 0 && (
            <div className="flex items-center gap-1">
              <AlertTriangle className="size-3 text-red-600" />
              <span className="font-medium">
                {stressCosts.reduce(
                  (sum, c) => sum + (c.amount === 'any' ? 0 : c.amount),
                  0
                )}{' '}
                Stress
              </span>
            </div>
          )}
        </div>
        {card.tags && card.tags.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1">
            {card.tags.slice(0, 3).map((tag, i) => (
              <Badge key={i} variant="secondary" className="py-0 text-[10px]">
                {tag}
              </Badge>
            ))}
            {card.tags.length > 3 && (
              <Badge variant="secondary" className="py-0 text-[10px]">
                +{card.tags.length - 3}
              </Badge>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function ClassCard({ item, onView, onFork }: CardProps) {
  const cls = item.rawData as {
    name: string;
    description: string;
    domains?: string[];
    startingHitPoints?: number;
    startingEvasion?: number;
    subclasses?: unknown[];
  };

  return (
    <Card
      className="hover:border-primary/50 group h-full cursor-pointer overflow-hidden transition-all hover:shadow-lg"
      onClick={onView}
    >
      <div className={`h-1 bg-gradient-to-r ${TYPE_GRADIENTS.class}`} />
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="flex items-center gap-2 text-base">
            <Shield className="text-muted-foreground size-4" />
            {item.name}
          </CardTitle>
          <ForkButton onFork={onFork} />
        </div>
        {cls.domains && (
          <div className="mt-1 flex flex-wrap gap-1">
            {cls.domains.slice(0, 2).map(d => (
              <Badge key={d} variant="outline" className="py-0 text-xs">
                {d}
              </Badge>
            ))}
          </div>
        )}
      </CardHeader>
      <CardContent className="pt-0">
        <CardDescription className="line-clamp-2 text-xs">
          {cls.description}
        </CardDescription>
        <div className="bg-muted/40 text-muted-foreground mt-2 grid grid-cols-3 gap-1 rounded border p-2 text-xs">
          <div>
            <span className="font-semibold">
              {cls.startingHitPoints ?? '?'}
            </span>{' '}
            HP
          </div>
          <div>
            <span className="font-semibold">{cls.startingEvasion ?? '?'}</span>{' '}
            Eva
          </div>
          <div>
            <span className="font-semibold">{cls.subclasses?.length ?? 0}</span>{' '}
            Sub
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

interface GenericCardProps extends CardProps {
  config: (typeof TYPE_CONFIG)[OfficialContentType];
}

function GenericCard({ item, config, onView, onFork }: GenericCardProps) {
  const Icon = config.icon;

  return (
    <Card
      className="hover:border-primary/50 group h-full cursor-pointer overflow-hidden transition-all hover:shadow-lg"
      onClick={onView}
    >
      <div className={`h-1 bg-gradient-to-r ${TYPE_GRADIENTS[item.type]}`} />
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="flex items-center gap-2 text-base">
            <Icon className="text-muted-foreground size-4" />
            <span className="line-clamp-1">{item.name}</span>
          </CardTitle>
          <ForkButton onFork={onFork} />
        </div>
        <div className="mt-1 flex flex-wrap gap-1">
          {item.tier && (
            <Badge
              variant="outline"
              className={`py-0 text-xs ${tierColors[item.tier] ?? ''}`}
            >
              T{item.tier}
            </Badge>
          )}
          {item.level != null && (
            <Badge className={`py-0 text-xs ${levelColors[item.level] ?? ''}`}>
              Lvl {item.level}
            </Badge>
          )}
          {item.domain && (
            <Badge variant="outline" className="py-0 text-xs">
              {item.domain}
            </Badge>
          )}
          {item.category && (
            <Badge variant="outline" className="py-0 text-xs">
              {item.category}
            </Badge>
          )}
        </div>
      </CardHeader>
      {item.description && (
        <CardContent className="pt-0">
          <CardDescription className="line-clamp-2 text-xs">
            {item.description}
          </CardDescription>
        </CardContent>
      )}
    </Card>
  );
}

interface OfficialItemCardProps extends CardProps {
  config: (typeof TYPE_CONFIG)[OfficialContentType];
}

export function OfficialItemCard({
  item,
  config,
  onView,
  onFork,
}: OfficialItemCardProps) {
  switch (item.type) {
    case 'adversary':
      return <AdversaryCard item={item} onView={onView} onFork={onFork} />;
    case 'environment':
      return <EnvironmentCard item={item} onView={onView} onFork={onFork} />;
    case 'domain_card':
      return <DomainCardCard item={item} onView={onView} onFork={onFork} />;
    case 'class':
      return <ClassCard item={item} onView={onView} onFork={onFork} />;
    default:
      return (
        <GenericCard
          item={item}
          config={config}
          onView={onView}
          onFork={onFork}
        />
      );
  }
}
