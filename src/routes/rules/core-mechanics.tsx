import { createFileRoute } from '@tanstack/react-router';

import { RulesPageLayout } from '@/components/rules/rules-page-layout';
import { rulesTopicSearchSchema } from '@/components/rules/rules-search-schema';
import { RULES_PAGES } from '@/lib/data/rules/rules-content';

export const Route = createFileRoute('/rules/core-mechanics')({
  validateSearch: rulesTopicSearchSchema,
  component: CoreMechanicsRulesPage,
});

function CoreMechanicsRulesPage() {
  const searchParams = Route.useSearch();
  return (
    <RulesPageLayout
      page={RULES_PAGES['core-mechanics']}
      searchParams={searchParams}
    />
  );
}
