import { createFileRoute } from '@tanstack/react-router';
import { Scroll } from 'lucide-react';
import * as React from 'react';

import { useRulesProgress } from '@/components/rules/rules-progress-context';
import { HubGuideIntro } from '@/components/shared/hub-onboarding';
import {
  HubHero,
  HubPage,
  HubSection,
} from '@/components/shared/hub-page-layout';
import { Badge } from '@/components/ui/badge';
import { searchRulesHub } from '@/features/global-search/hub-search';
import { RULES_INDEX_CARDS } from '@/lib/data/rules/rules-content';
import {
  getPageKeyFromCard,
  isGmRulesTopic,
  isPlayerRulesTopic,
  matchesAudience,
  type RulesAudience,
} from '@/lib/data/rules/rules-meta';

import { RulesExploreSection, RulesReadingProgress } from './-index-parts';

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
    hits: searchHits,
    approximate,
    queryTokens,
  } = React.useMemo(
    () => searchRulesHub(search, audience, matchesAudience),
    [search, audience]
  );

  const playerTopicCards = React.useMemo(
    () =>
      RULES_INDEX_CARDS.filter(card =>
        isPlayerRulesTopic(getPageKeyFromCard(card))
      ),
    []
  );
  const gmTopicCards = React.useMemo(
    () =>
      RULES_INDEX_CARDS.filter(card =>
        isGmRulesTopic(getPageKeyFromCard(card))
      ),
    []
  );
  const showTopicSplit = audience === 'all' && !search.trim();
  const isSearching = search.trim().length > 0;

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
        <RulesReadingProgress
          playerProgress={playerProgress}
          gmProgress={gmProgress}
          playerPercent={playerPercent}
          gmPercent={gmPercent}
          resetProgress={resetProgress}
        />
      )}

      <RulesExploreSection
        search={search}
        onSearchChange={setSearch}
        audience={audience}
        onAudienceChange={setAudience}
        isSearching={isSearching}
        searchHits={searchHits}
        approximate={approximate}
        queryTokens={queryTokens}
        showTopicSplit={showTopicSplit}
        playerTopicCards={playerTopicCards}
        gmTopicCards={gmTopicCards}
        getPageProgress={getPageProgress}
      />
    </HubPage>
  );
}
