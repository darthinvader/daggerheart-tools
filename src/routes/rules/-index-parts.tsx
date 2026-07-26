import { Link } from '@tanstack/react-router';
import {
  ArrowRight,
  Check,
  Compass,
  RotateCcw,
  Search,
  Users,
} from 'lucide-react';

import { RulesIndexWelcome } from '@/components/rules/rules-beginner-guide';
import type { useRulesProgress } from '@/components/rules/rules-progress-context';
import { RulesResumeBar } from '@/components/rules/rules-recent-history';
import { RulesSectionIcons } from '@/components/rules/rules-section-icons';
import {
  HubGlossaryStrip,
  HubLearningPathStepper,
  HubQuickLinkChips,
  HubSuggestedSearchChips,
  HubWorkflowTipsCompact,
} from '@/components/shared/hub-onboarding';
import { HubCardGrid, HubSection } from '@/components/shared/hub-page-layout';
import { HubScopedSearchResults } from '@/components/shared/hub-scoped-search-results';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import type { searchRulesHub } from '@/features/global-search/hub-search';
import {
  type HubWorkflowTip,
  RULES_GLOSSARY_CHIPS,
  RULES_QUICK_LINKS,
  RULES_SUGGESTED_SEARCHES,
} from '@/lib/data/hub-onboarding';
import { RULES_INDEX_CARDS, RULES_PAGES } from '@/lib/data/rules/rules-content';
import {
  countSectionsForTrack,
  getPageKeyFromCard,
  matchesAudience,
  RULES_AUDIENCE_LABELS,
  RULES_GM_PATH,
  RULES_PAGE_META,
  RULES_PLAYER_PATH,
  type RulesAudience,
} from '@/lib/data/rules/rules-meta';
import { RULES_BROWSER_TIPS } from '@/lib/data/rules/rules-workflow-tips';
import { progressTrackForCardAudience } from '@/lib/rules-progress/tracks';
import { cn } from '@/lib/utils';

type RulesIndexCard = (typeof RULES_INDEX_CARDS)[number];
type GetPageProgress = ReturnType<typeof useRulesProgress>['getPageProgress'];
type RulesSearchHits = ReturnType<typeof searchRulesHub>['hits'];

const TIP_ICON_BY_ID: Record<string, NonNullable<HubWorkflowTip['icon']>> = {
  'browse-vs-read': 'layout',
  keyboard: 'search',
  references: 'compass',
  sync: 'users',
};

const RULES_HUB_TIPS: HubWorkflowTip[] = RULES_BROWSER_TIPS.filter(
  tip => tip.audience === 'both'
).map(tip => ({
  id: tip.id,
  title: tip.title,
  body: tip.body,
  icon: TIP_ICON_BY_ID[tip.id] ?? 'book',
}));

function topicCardProps(
  card: RulesIndexCard,
  getPageProgress: GetPageProgress
) {
  const pageKey = getPageKeyFromCard(card);
  const meta = RULES_PAGE_META[pageKey];
  const page = RULES_PAGES[pageKey];
  const sectionCount = page?.sections.length ?? 0;
  const track = progressTrackForCardAudience(meta?.audience);
  const progress = getPageProgress(track, pageKey, sectionCount);
  const done = progress.read === progress.total && progress.total > 0;

  return { card, meta, sectionCount, progress, done };
}

function ProgressTrackRow({
  label,
  icon: Icon,
  read,
  total,
  percent,
  onReset,
}: {
  label: string;
  icon: typeof Users;
  read: number;
  total: number;
  percent: number;
  onReset: () => void;
}) {
  if (read === 0) return null;
  return (
    <div className="bg-background/60 rounded-lg border p-3">
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="flex items-center gap-1.5 text-xs font-medium">
          <Icon className="size-3.5" />
          {label}
        </span>
        <div className="flex items-center gap-2">
          <span className="text-muted-foreground text-xs tabular-nums">
            {read} of {total}
          </span>
          <Button
            variant="ghost"
            size="sm"
            className="text-muted-foreground h-6 px-2 text-[10px]"
            onClick={onReset}
          >
            Reset
          </Button>
        </div>
      </div>
      <Progress value={percent} className="h-1.5" />
    </div>
  );
}

function TopicCard({
  card,
  meta,
  sectionCount,
  progress,
  done,
}: {
  card: RulesIndexCard;
  meta: (typeof RULES_PAGE_META)[string] | undefined;
  sectionCount: number;
  progress: { read: number; total: number };
  done: boolean;
}) {
  const IconComp = RulesSectionIcons[card.iconKey];

  return (
    <Link to={card.to} className="group h-full">
      <Card
        className={cn(
          'group-hover:border-primary/40 relative h-full overflow-hidden transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl',
          done && 'border-emerald-500/30'
        )}
      >
        <div className={`h-1.5 bg-gradient-to-r ${card.gradient}`} />
        <CardHeader className="relative p-4">
          <div className="flex items-start gap-3">
            <div
              className={cn(
                'ring-border/50 shrink-0 rounded-xl p-2.5 shadow-sm ring-1 transition-transform group-hover:scale-105',
                card.tint,
                done && 'from-emerald-500/15 ring-emerald-500/20'
              )}
            >
              {done ? (
                <Check className="size-5 text-emerald-600 dark:text-emerald-400" />
              ) : IconComp ? (
                <IconComp className={cn('size-5', card.accent)} />
              ) : null}
            </div>
            <div className="min-w-0 flex-1">
              <CardTitle className="group-hover:text-primary text-base transition-colors">
                {card.title}
              </CardTitle>
              <CardDescription className="mt-1 line-clamp-2 text-xs leading-relaxed">
                {card.description}
              </CardDescription>
              <div className="mt-3 flex flex-wrap items-center gap-1.5">
                <Badge variant="secondary" className="text-[10px]">
                  {sectionCount} sections
                </Badge>
                {meta && (
                  <Badge variant="outline" className="text-[10px]">
                    ~{meta.readingMinutes} min
                  </Badge>
                )}
                {meta && meta.audience !== 'both' && (
                  <Badge variant="outline" className="gap-1 text-[10px]">
                    {meta.audience === 'gm' ? (
                      <Compass className="size-3" />
                    ) : (
                      <Users className="size-3" />
                    )}
                    {RULES_AUDIENCE_LABELS[meta.audience].label}
                  </Badge>
                )}
                {progress.read > 0 && (
                  <Badge
                    variant="outline"
                    className="border-emerald-500/30 text-[10px] text-emerald-600 dark:text-emerald-400"
                  >
                    {progress.read}/{progress.total}
                  </Badge>
                )}
              </div>
            </div>
            <ArrowRight className="text-primary/40 size-4 shrink-0 opacity-0 transition-opacity group-hover:opacity-100" />
          </div>
        </CardHeader>
      </Card>
    </Link>
  );
}

interface RulesReadingProgressProps {
  playerProgress: { read: number; total: number };
  gmProgress: { read: number; total: number };
  playerPercent: number;
  gmPercent: number;
  resetProgress: (track?: 'player' | 'gm') => void;
}

export function RulesReadingProgress({
  playerProgress,
  gmProgress,
  playerPercent,
  gmPercent,
  resetProgress,
}: RulesReadingProgressProps) {
  return (
    <HubSection className="bg-muted/15 border-b py-6">
      <div className="bg-card rounded-xl border p-4 shadow-sm md:p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <span className="text-sm font-semibold">Reading progress</span>
          <Button
            variant="ghost"
            size="sm"
            className="text-muted-foreground h-7 gap-1 px-2 text-xs"
            onClick={() => resetProgress()}
          >
            <RotateCcw className="size-3" />
            Reset all
          </Button>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <ProgressTrackRow
            label="Player"
            icon={Users}
            read={playerProgress.read}
            total={countSectionsForTrack('player')}
            percent={playerPercent}
            onReset={() => resetProgress('player')}
          />
          <ProgressTrackRow
            label="GM"
            icon={Compass}
            read={gmProgress.read}
            total={countSectionsForTrack('gm')}
            percent={gmPercent}
            onReset={() => resetProgress('gm')}
          />
        </div>
        {(playerProgress.read > 0 || gmProgress.read > 0) && (
          <div className="mt-4 overflow-hidden rounded-lg border">
            {playerProgress.read > 0 && (
              <RulesResumeBar track="player" className="border-0" />
            )}
            {gmProgress.read > 0 && (
              <RulesResumeBar
                track="gm"
                className={cn(
                  'border-0',
                  playerProgress.read > 0 && 'border-t'
                )}
              />
            )}
          </div>
        )}
      </div>
    </HubSection>
  );
}

function TopicCardGrid({
  cards,
  columns,
  getPageProgress,
}: {
  cards: RulesIndexCard[];
  columns: 'wide' | 'dense';
  getPageProgress: GetPageProgress;
}) {
  return (
    <HubCardGrid columns={columns}>
      {cards.map(card => (
        <TopicCard key={card.to} {...topicCardProps(card, getPageProgress)} />
      ))}
    </HubCardGrid>
  );
}

interface RulesExploreSectionProps {
  search: string;
  onSearchChange: (value: string) => void;
  audience: RulesAudience | 'all';
  onAudienceChange: (value: RulesAudience | 'all') => void;
  isSearching: boolean;
  searchHits: RulesSearchHits;
  approximate: boolean;
  queryTokens: string[];
  showTopicSplit: boolean;
  playerTopicCards: RulesIndexCard[];
  gmTopicCards: RulesIndexCard[];
  getPageProgress: GetPageProgress;
}

export function RulesExploreSection({
  search,
  onSearchChange,
  audience,
  onAudienceChange,
  isSearching,
  searchHits,
  approximate,
  queryTokens,
  showTopicSplit,
  playerTopicCards,
  gmTopicCards,
  getPageProgress,
}: RulesExploreSectionProps) {
  return (
    <HubSection
      dense
      className="bg-muted/10 border-t pb-16"
      title="Explore the rules"
      description="Search topics, pick a learning path, or browse everything."
      action={
        <Badge variant="secondary">
          {isSearching
            ? `${searchHits.length} result${searchHits.length !== 1 ? 's' : ''}`
            : `${RULES_INDEX_CARDS.length} topics`}
        </Badge>
      }
    >
      <div className="bg-card space-y-6 rounded-xl border p-4 shadow-sm md:p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-start">
          <div className="relative min-w-0 flex-1 space-y-2">
            <div className="relative">
              <Search className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" />
              <Input
                placeholder="Search rules… (hope, death, armor)"
                value={search}
                onChange={e => onSearchChange(e.target.value)}
                className="h-10 pl-9"
              />
            </div>
            {!search.trim() && (
              <HubSuggestedSearchChips
                terms={RULES_SUGGESTED_SEARCHES}
                onSelect={onSearchChange}
              />
            )}
          </div>
          <ToggleGroup
            type="single"
            value={audience}
            onValueChange={value => {
              if (
                value === 'all' ||
                value === 'player' ||
                value === 'gm' ||
                value === 'both'
              ) {
                onAudienceChange(value);
              }
            }}
            variant="outline"
            size="sm"
            className="shrink-0"
          >
            {(['all', 'player', 'gm'] as const).map(key => (
              <ToggleGroupItem key={key} value={key}>
                {RULES_AUDIENCE_LABELS[key].label}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>

        {audience === 'player' && (
          <div className="space-y-4 border-t pt-5">
            <RulesIndexWelcome track="player" />
            <HubLearningPathStepper steps={RULES_PLAYER_PATH} />
          </div>
        )}
        {audience === 'gm' && (
          <div className="space-y-4 border-t pt-5">
            <RulesIndexWelcome track="gm" />
            <HubLearningPathStepper steps={RULES_GM_PATH} />
          </div>
        )}
        {audience === 'all' && !search.trim() && (
          <p className="text-muted-foreground border-t pt-4 text-sm">
            Choose <span className="text-foreground font-medium">Players</span>{' '}
            or <span className="text-foreground font-medium">GMs</span> above to
            see a curated first-time learning path.
          </p>
        )}

        {!search.trim() && (
          <div className="space-y-4 border-t pt-5">
            <HubQuickLinkChips links={RULES_QUICK_LINKS} />
            <HubGlossaryStrip chips={RULES_GLOSSARY_CHIPS} />
          </div>
        )}

        {isSearching ? (
          <HubScopedSearchResults
            hits={searchHits}
            scope="rules"
            approximate={approximate}
            queryTokens={queryTokens}
            emptyQueryHint={`No rules matched "${search}". Try another keyword or audience.`}
          />
        ) : (
          <div className="space-y-4 border-t pt-5">
            <h3 className="text-xs font-semibold tracking-wide uppercase">
              All topics
            </h3>

            {showTopicSplit ? (
              <>
                {playerTopicCards.length > 0 && (
                  <div className="space-y-3">
                    <h4 className="text-muted-foreground text-[11px] font-semibold tracking-wide uppercase">
                      Player essentials
                    </h4>
                    <TopicCardGrid
                      cards={playerTopicCards}
                      columns="wide"
                      getPageProgress={getPageProgress}
                    />
                  </div>
                )}
                {gmTopicCards.length > 0 && (
                  <div className="space-y-3">
                    <h4 className="text-muted-foreground text-[11px] font-semibold tracking-wide uppercase">
                      GM toolkit
                    </h4>
                    <TopicCardGrid
                      cards={gmTopicCards}
                      columns="dense"
                      getPageProgress={getPageProgress}
                    />
                  </div>
                )}
              </>
            ) : (
              <TopicCardGrid
                cards={RULES_INDEX_CARDS.filter(card =>
                  matchesAudience(getPageKeyFromCard(card), audience)
                )}
                columns="wide"
                getPageProgress={getPageProgress}
              />
            )}
          </div>
        )}

        <HubWorkflowTipsCompact
          className="border-t bg-transparent pt-4"
          tips={RULES_HUB_TIPS}
        />
      </div>
    </HubSection>
  );
}
