import { createFileRoute } from '@tanstack/react-router';

import { RulesPageLayout } from '@/components/rules/rules-page-layout';
import { rulesTopicSearchSchema } from '@/components/rules/rules-search-schema';
import { RULES_PAGES } from '@/lib/data/rules/rules-content';

export const Route = createFileRoute('/rules/downtime-advancement')({
  validateSearch: rulesTopicSearchSchema,
  component: DowntimeAdvancementRulesPage,
});

function DowntimeAdvancementRulesPage() {
  const searchParams = Route.useSearch();
  return (
    <RulesPageLayout
      page={RULES_PAGES['downtime-advancement']}
      searchParams={searchParams}
    />
  );
}
