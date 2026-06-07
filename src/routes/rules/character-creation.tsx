import { createFileRoute } from '@tanstack/react-router';

import { RulesPageLayout } from '@/components/rules/rules-page-layout';
import { rulesTopicSearchSchema } from '@/components/rules/rules-search-schema';
import { RULES_PAGES } from '@/lib/data/rules/rules-content';

export const Route = createFileRoute('/rules/character-creation')({
  validateSearch: rulesTopicSearchSchema,
  component: CharacterCreationRulesPage,
});

function CharacterCreationRulesPage() {
  const searchParams = Route.useSearch();
  return (
    <RulesPageLayout
      page={RULES_PAGES['character-creation']}
      searchParams={searchParams}
    />
  );
}
