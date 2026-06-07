import { Link, useRouterState } from '@tanstack/react-router';
import { ChevronRight } from 'lucide-react';

const REFERENCE_LABELS: Record<string, string> = {
  equipment: 'Equipment',
  classes: 'Classes & Subclasses',
  ancestries: 'Ancestries',
  communities: 'Communities',
  'domain-cards': 'Domain Cards',
  inventory: 'Inventory Items',
  adversaries: 'Adversaries',
  environments: 'Environments',
  'gm-moves': 'GM Moves',
};

export function ReferenceBreadcrumb() {
  const pathname = useRouterState({ select: s => s.location.pathname });
  const segment = pathname.replace(/^\/references\/?/, '').split('/')[0];
  const label = segment ? REFERENCE_LABELS[segment] : null;

  if (!label) return null;

  return (
    <nav
      aria-label="Breadcrumb"
      className="border-border/60 bg-background/80 shrink-0 border-b px-3 py-2 text-xs backdrop-blur-sm"
    >
      <ol className="text-muted-foreground flex items-center gap-1.5">
        <li>
          <Link
            to="/references"
            className="hover:text-foreground font-medium transition-colors"
          >
            References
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
