import { createFileRoute, Link } from '@tanstack/react-router';
import {
  ArrowRight,
  Check,
  Compass,
  RotateCcw,
  Search,
  Users,
} from 'lucide-react';
import * as React from 'react';

import { RulesIndexWelcome } from '@/components/rules/rules-beginner-guide';
import { RulesResumeBar } from '@/components/rules/rules-recent-history';
import { RulesSectionIcons } from '@/components/rules/rules-section-icons';
import { useRulesProgress } from '@/components/rules/use-rules-progress';
import {
  HubGlossaryStrip,
  HubGuideIntro,
  HubLearningPathStepper,
  HubQuickLinkChips,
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
import {
  RULES_GLOSSARY_CHIPS,
  RULES_QUICK_LINKS,
  RULES_SUGGESTED_SEARCHES,
} from '@/lib/data/hub-onboarding';
import { RULES_INDEX_CARDS, RULES_PAGES } from '@/lib/data/rules/rules-content';
import {
  countSectionsForTrack,
  getPageKeyFromCard,
  isGmRulesTopic,
  isPlayerRulesTopic,
  RULES_AUDIENCE_LABELS,
  RULES_GM_PATH,
  RULES_PAGE_META,
  RULES_PLAYER_PATH,
  type RulesAudience,
  searchRules,
} from '@/lib/data/rules/rules-meta';
import { RULES_BROWSER_TIPS } from '@/lib/data/rules/rules-workflow-tips';
import { Scroll } from '@/lib/icons';
import { progressTrackForCardAudience } from '@/lib/rules-progress/tracks';
import { cn } from '@/lib/utils';

export const Route = createFileRoute('/rules/')({
  component: RulesIndexPage,
});

function RulesIndexPage() {
  const [search, setSearch] = React.useState('');
  const [audience, setAudience] = React.useState<RulesAudience | 'all'>('all');
  const { getTotalProgress, getPageProgress, resetProgress, isSyncing } =
    useRulesProgress();

  const playerProgress = getTotalProgress('player');
  const gmProgress = getTotalProgress('gm');
  const playerPercent =
    playerProgress.total > 0
      ? Math.round((playerProgress.read / playerProgress.total) * 100)
      : 0;
  const gmPercent =
    gmProgress.total > 0
      ? Math.round((gmProgress.read / gmProgress.total) * 100)
      : 0;
  const hasAnyProgress = playerProgress.read > 0 || gmProgress.read > 0;

  const {
    cards: filteredCards,
    sections: sectionHits,
    approximate,
    queryTokens,
  } = React.useMemo(() => searchRules(search, audience), [search, audience]);

  const playerTopicCards = React.useMemo(
    () =>
      filteredCards.filter(card =>
        isPlayerRulesTopic(getPageKeyFromCard(card))
      ),
    [filteredCards]
  );
  const gmTopicCards = React.useMemo(
    () =>
      filteredCards.filter(card => isGmRulesTopic(getPageKeyFromCard(card))),
    [filteredCards]
  );
  const showTopicSplit = audience === 'all' && !search.trim();

  return (
    <HubPage>
      <HubHero
        compact
        icon={Scroll}
        title="Daggerheart Rules Guide"
        description="Learning paths, search, and reading progress."
      >
        {hasAnyProgress && (
          <Badge variant="outline" className="gap-1">
            {isSyncing ? 'Syncing…' : 'Progress saved'}
          </Badge>
        )}
      </HubHero>

      <HubSection dense className="bg-muted/10 border-b">
        <HubGuideIntro variant="rules" />
      </HubSection>

      {hasAnyProgress && (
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
      )}

      <HubSection
        dense
        className="bg-muted/10 border-t pb-16"
        title="Explore the rules"
        description="Search topics, pick a learning path, or browse everything."
        action={
          <Badge variant="secondary">
            {filteredCards.length} topic{filteredCards.length !== 1 ? 's' : ''}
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
                  onChange={e => setSearch(e.target.value)}
                  className="h-10 pl-9"
                />
              </div>
              {!search.trim() && (
                <HubSuggestedSearchChips
                  terms={RULES_SUGGESTED_SEARCHES}
                  onSelect={setSearch}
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
                  setAudience(value);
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
              Choose{' '}
              <span className="text-foreground font-medium">Players</span> or{' '}
              <span className="text-foreground font-medium">GMs</span> above to
              see a curated first-time learning path.
            </p>
          )}

          {!search.trim() && (
            <div className="space-y-4 border-t pt-5">
              <HubQuickLinkChips links={RULES_QUICK_LINKS} />
              <HubGlossaryStrip chips={RULES_GLOSSARY_CHIPS} />
            </div>
          )}

          {search.trim() && queryTokens.length > 0 && (
            <p className="text-muted-foreground border-t pt-4 text-xs">
              Searching for:{' '}
              <span className="text-foreground font-medium">
                {queryTokens.join(', ')}
              </span>
              {approximate && (
                <span>
                  {' '}
                  — closest matches; try shorter keywords if these look off.
                </span>
              )}
            </p>
          )}

          {sectionHits.length > 0 && (
            <div className="space-y-3 border-t pt-5">
              <h3 className="text-xs font-semibold tracking-wide uppercase">
                {approximate ? 'Related sections' : 'Matching sections'}
              </h3>
              <HubCardGrid columns="dense">
                {sectionHits.map(hit => (
                  <Link
                    key={`${hit.pageId}-${hit.sectionId}`}
                    to={hit.to}
                    search={{ section: hit.sectionId }}
                    className="group"
                  >
                    <Card className="hover:border-primary/40 h-full transition-colors">
                      <CardHeader className="p-4">
                        <p className="text-muted-foreground text-xs">
                          {hit.pageTitle}
                        </p>
                        <CardTitle className="group-hover:text-primary text-sm transition-colors">
                          {hit.sectionTitle}
                        </CardTitle>
                        <CardDescription className="line-clamp-2 text-xs">
                          {hit.snippet}
                        </CardDescription>
                      </CardHeader>
                    </Card>
                  </Link>
                ))}
              </HubCardGrid>
            </div>
          )}

          <div className="space-y-4 border-t pt-5">
            <h3 className="text-xs font-semibold tracking-wide uppercase">
              {search.trim()
                ? approximate
                  ? 'Related topics'
                  : 'Matching topics'
                : 'All topics'}
            </h3>

            {filteredCards.length === 0 ? (
              <p className="text-muted-foreground py-8 text-center text-sm">
                No rules matched &quot;{search}&quot;. Try another keyword or
                audience.
              </p>
            ) : showTopicSplit ? (
              <>
                {playerTopicCards.length > 0 && (
                  <div className="space-y-3">
                    <h4 className="text-muted-foreground text-[11px] font-semibold tracking-wide uppercase">
                      Player essentials
                    </h4>
                    <HubCardGrid columns="wide">
                      {playerTopicCards.map(card => (
                        <TopicCard
                          key={card.to}
                          {...topicCardProps(card, getPageProgress)}
                        />
                      ))}
                    </HubCardGrid>
                  </div>
                )}
                {gmTopicCards.length > 0 && (
                  <div className="space-y-3">
                    <h4 className="text-muted-foreground text-[11px] font-semibold tracking-wide uppercase">
                      GM toolkit
                    </h4>
                    <HubCardGrid columns="dense">
                      {gmTopicCards.map(card => (
                        <TopicCard
                          key={card.to}
                          {...topicCardProps(card, getPageProgress)}
                        />
                      ))}
                    </HubCardGrid>
                  </div>
                )}
              </>
            ) : (
              <HubCardGrid columns="wide">
                {filteredCards.map(card => (
                  <TopicCard
                    key={card.to}
                    {...topicCardProps(card, getPageProgress)}
                  />
                ))}
              </HubCardGrid>
            )}
          </div>

          <HubWorkflowTipsCompact
            className="border-t bg-transparent pt-4"
            tips={RULES_BROWSER_TIPS.filter(tip => tip.audience === 'both').map(
              tip => ({
                id: tip.id,
                title: tip.title,
                body: tip.body,
                icon:
                  tip.id === 'browse-vs-read'
                    ? 'layout'
                    : tip.id === 'keyboard'
                      ? 'search'
                      : tip.id === 'references'
                        ? 'compass'
                        : tip.id === 'sync'
                          ? 'users'
                          : 'book',
              })
            )}
          />
        </div>
      </HubSection>
    </HubPage>
  );
}

function topicCardProps(
  card: (typeof RULES_INDEX_CARDS)[number],
  getPageProgress: ReturnType<typeof useRulesProgress>['getPageProgress']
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
  card: (typeof RULES_INDEX_CARDS)[number];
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
