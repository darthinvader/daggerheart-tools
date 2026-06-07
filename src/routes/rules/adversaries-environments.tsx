import { createFileRoute } from '@tanstack/react-router';

import { RulesPageLayout } from '@/components/rules/rules-page-layout';
import { rulesTopicSearchSchema } from '@/components/rules/rules-search-schema';
import { RULES_PAGES } from '@/lib/data/rules/rules-content';

export const Route = createFileRoute('/rules/adversaries-environments')({
  validateSearch: rulesTopicSearchSchema,
  component: AdversariesEnvironmentsRulesPage,
});

function AdversariesEnvironmentsRulesPage() {
  const searchParams = Route.useSearch();
  return (
    <RulesPageLayout
      page={RULES_PAGES['adversaries-environments']}
      searchParams={searchParams}
    />
  );
}
