import { Link } from '@tanstack/react-router';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  ExternalLink,
  LayoutGrid,
  Search,
} from 'lucide-react';

import { RulesSectionIcons } from '@/components/rules/rules-section-icons';
import { RulesSectionStatus } from '@/components/rules/rules-section-status';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { SmartTooltip } from '@/components/ui/smart-tooltip';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import type { RulesPage } from '@/lib/data/rules/rules-content';
import type { RULES_INDEX_CARDS } from '@/lib/data/rules/rules-content';
import type { RULES_PAGE_META } from '@/lib/data/rules/rules-meta';
import { cn } from '@/lib/utils';

type RulesIndexCard = (typeof RULES_INDEX_CARDS)[number];
type RulesPageMeta = (typeof RULES_PAGE_META)[keyof typeof RULES_PAGE_META];

const CLEAR_TOPIC_SEARCH = {
  section: undefined,
  view: undefined,
  q: undefined,
};

export function RulesSectionListItem({
  section,
  index,
  isSelected,
  readState,
  onClick,
}: {
  section: RulesPage['sections'][number];
  index: number;
  isSelected: boolean;
  readState: 'unread' | 'read' | 'recent';
  onClick: () => void;
}) {
  const SectionIcon = RulesSectionIcons[section.iconKey];
  const isRead = readState !== 'unread';

  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'hover:bg-muted/60 flex w-full items-start gap-3 border-b px-3 py-3 text-left transition-colors',
        isSelected && 'bg-primary/5 border-l-primary border-l-2',
        readState === 'recent' &&
          !isSelected &&
          'border-l-2 border-l-emerald-400/60',
        readState === 'read' &&
          !isSelected &&
          'border-l-2 border-l-emerald-500/30'
      )}
    >
      <RulesSectionStatus
        state={readState}
        index={index}
        showTrailingTick={false}
      />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          {SectionIcon && (
            <SectionIcon className="text-primary size-4 shrink-0" />
          )}
          <span
            className={cn(
              'line-clamp-2 text-sm leading-snug font-medium',
              isSelected && 'text-primary',
              isRead && !isSelected && 'text-foreground/90'
            )}
          >
            {section.title}
          </span>
        </div>
        <p className="text-muted-foreground mt-1 line-clamp-2 text-xs leading-relaxed">
          {section.summary}
        </p>
      </div>
      {isRead && (
        <Check
          className={cn(
            'mt-1 shrink-0',
            readState === 'recent'
              ? 'size-4 text-emerald-400 drop-shadow-[0_0_6px_rgba(52,211,153,0.55)]'
              : 'size-3.5 text-emerald-600/70 dark:text-emerald-500/70'
          )}
          aria-label={readState === 'recent' ? 'Recently read' : 'Read'}
        />
      )}
    </button>
  );
}

interface RulesBrowserHeaderProps {
  page: RulesPage;
  meta: RulesPageMeta;
  viewMode: 'browse' | 'read';
  onViewChange: (view: 'browse' | 'read') => void;
  filterQuery: string;
  onFilterQueryChange: (value: string) => void;
  progressPercent: number;
  progressRead: number;
  progressTotal: number;
  isSyncing: boolean;
  prevCard: RulesIndexCard | null;
  nextCard: RulesIndexCard | null;
  filteredCount: number;
  suggestedSection: RulesPage['sections'][number] | null;
  onOpenSection: (sectionId: string) => void;
}

export function RulesBrowserHeader({
  page,
  meta,
  viewMode,
  onViewChange,
  filterQuery,
  onFilterQueryChange,
  progressPercent,
  progressRead,
  progressTotal,
  isSyncing,
  prevCard,
  nextCard,
  filteredCount,
  suggestedSection,
  onOpenSection,
}: RulesBrowserHeaderProps) {
  const PageIcon = RulesSectionIcons[page.iconKey];

  return (
    <div className="shrink-0 border-b">
      <div className="flex flex-wrap items-center gap-3 px-3 py-3 lg:px-6">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          {PageIcon && <PageIcon className="text-primary size-5 shrink-0" />}
          <div className="min-w-0">
            <h1 className="truncate text-base font-semibold">{page.title}</h1>
            <p className="text-muted-foreground line-clamp-1 text-xs">
              {page.description}
            </p>
          </div>
        </div>
        <ToggleGroup
          type="single"
          value={viewMode}
          onValueChange={value => {
            if (value === 'browse' || value === 'read') {
              onViewChange(value);
            }
          }}
          variant="outline"
          size="sm"
        >
          <ToggleGroupItem value="browse" aria-label="Browse sections">
            <LayoutGrid className="size-3.5" />
            <span className="hidden sm:inline">Browse</span>
          </ToggleGroupItem>
          <ToggleGroupItem value="read" aria-label="Read inline">
            <BookOpen className="size-3.5" />
            <span className="hidden sm:inline">Read</span>
          </ToggleGroupItem>
        </ToggleGroup>
      </div>

      <div className="flex flex-wrap items-center gap-2 border-t px-3 py-2 lg:px-6">
        {meta && (
          <Badge variant="secondary" className="text-[10px]">
            ~{meta.readingMinutes} min
          </Badge>
        )}
        {page.quickFacts?.map(fact => (
          <SmartTooltip key={fact.label} content={fact.tooltip ?? fact.value}>
            <Badge variant="outline" className="text-[10px]">
              {fact.label}: {fact.value}
            </Badge>
          </SmartTooltip>
        ))}
        {meta?.referenceLinks?.map(link => (
          <Link key={link.to} to={link.to}>
            <Badge
              variant="outline"
              className="hover:border-primary/40 gap-1 text-[10px] transition-colors"
            >
              <ExternalLink className="size-3" />
              {link.label}
            </Badge>
          </Link>
        ))}
      </div>

      <div className="flex items-center gap-2 border-t px-3 py-2.5 lg:px-6">
        <div className="relative flex-1">
          <Search className="text-muted-foreground/60 absolute top-1/2 left-2.5 size-4 -translate-y-1/2" />
          <Input
            placeholder="Filter sections..."
            value={filterQuery}
            onChange={e => onFilterQueryChange(e.target.value)}
            className="h-9 pl-9 text-sm"
          />
        </div>
        <div className="hidden w-36 items-center gap-2 sm:flex">
          <Progress value={progressPercent} className="h-1.5 flex-1" />
          <span className="text-muted-foreground shrink-0 text-[10px] tabular-nums">
            {progressRead}/{progressTotal}
            {isSyncing ? ' …' : ''}
          </span>
        </div>
      </div>

      <div className="text-muted-foreground/70 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3 border-t px-3 py-2 text-[11px] lg:px-6">
        <div className="flex min-w-0 justify-start">
          {prevCard ? (
            <Link
              to={prevCard.to}
              search={CLEAR_TOPIC_SEARCH}
              className="hover:text-foreground inline-flex max-w-full min-w-0 items-center gap-1 transition-colors"
            >
              <ArrowLeft className="size-3 shrink-0" />
              <span className="hidden truncate sm:inline">
                {prevCard.title}
              </span>
              <span className="sm:hidden">Previous</span>
            </Link>
          ) : (
            <span aria-hidden="true" />
          )}
        </div>

        <div className="flex max-w-full min-w-0 flex-col items-center gap-0.5 text-center sm:flex-row sm:gap-2">
          <span className="text-muted-foreground/80 shrink-0 whitespace-nowrap">
            {filteredCount} section
            {filteredCount !== 1 ? 's' : ''}
            {filterQuery ? ` matching "${filterQuery}"` : ''}
          </span>
          {suggestedSection && viewMode === 'browse' && (
            <>
              <span
                className="text-muted-foreground/40 hidden sm:inline"
                aria-hidden="true"
              >
                ·
              </span>
              <button
                type="button"
                onClick={() => onOpenSection(suggestedSection.id)}
                className="text-primary hover:text-primary/80 max-w-56 truncate font-medium transition-colors sm:max-w-xs"
              >
                Continue → {suggestedSection.title}
              </button>
            </>
          )}
        </div>

        <div className="flex min-w-0 justify-end">
          {nextCard ? (
            <Link
              to={nextCard.to}
              search={CLEAR_TOPIC_SEARCH}
              className="hover:text-foreground inline-flex max-w-full min-w-0 items-center gap-1 transition-colors"
            >
              <span className="hidden truncate sm:inline">
                {nextCard.title}
              </span>
              <span className="sm:hidden">Next</span>
              <ArrowRight className="size-3 shrink-0" />
            </Link>
          ) : (
            <span aria-hidden="true" />
          )}
        </div>
      </div>
    </div>
  );
}
