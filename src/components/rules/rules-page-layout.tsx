import { RulesBrowser } from '@/components/rules/rules-browser';
import type { RulesTopicSearch } from '@/components/rules/rules-search-schema';
import type { RulesPage } from '@/lib/data/rules/rules-content';

export function RulesPageLayout({
  page,
  searchParams,
}: {
  page: RulesPage;
  searchParams: RulesTopicSearch;
}) {
  return <RulesBrowser page={page} searchParams={searchParams} />;
}
