import { Link, useRouterState } from '@tanstack/react-router';
import { ChevronRight } from 'lucide-react';

import { RULES_INDEX_CARDS } from '@/lib/data/rules/rules-content';
import { getPageKeyFromCard } from '@/lib/data/rules/rules-meta';

const RULES_LABELS = Object.fromEntries(
  RULES_INDEX_CARDS.map(card => [getPageKeyFromCard(card), card.title])
);

export function RulesBreadcrumb() {
  const pathname = useRouterState({ select: s => s.location.pathname });
  const segment = pathname.replace(/^\/rules\/?/, '').split('/')[0];
  const label = segment ? RULES_LABELS[segment] : null;

  if (!label) return null;

  return (
    <nav
      aria-label="Breadcrumb"
      className="border-border/60 bg-background/80 shrink-0 border-b px-3 py-2 text-xs backdrop-blur-sm lg:px-6"
    >
      <ol className="text-muted-foreground flex items-center gap-1.5">
        <li>
          <Link
            to="/rules"
            className="hover:text-foreground font-medium transition-colors"
          >
            Rules
          </Link>
        </li>
        <li aria-hidden="true">
          <ChevronRight className="size-3.5 opacity-50" />
        </li>
        <li>
          <span className="text-foreground font-medium">{label}</span>
        </li>
      </ol>
    </nav>
  );
}
