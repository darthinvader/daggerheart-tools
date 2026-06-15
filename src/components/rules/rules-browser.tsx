import { Link, useNavigate } from '@tanstack/react-router';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  ExternalLink,
  LayoutGrid,
  Search,
} from 'lucide-react';
import * as React from 'react';

import { useBrowserSelection } from '@/components/references/browser/use-browser-selection';
import { RulesTopicHint } from '@/components/rules/rules-beginner-guide';
import {
  RulesDetailPane,
  RulesEmptyDetailState,
} from '@/components/rules/rules-detail-pane';
import { useRulesProgress } from '@/components/rules/rules-progress-context';
import { RulesReadView } from '@/components/rules/rules-read-view';
import { RulesResumeBar } from '@/components/rules/rules-recent-history';
import type { RulesTopicSearch } from '@/components/rules/rules-search-schema';
import { RulesSectionIcons } from '@/components/rules/rules-section-icons';
import {
  getSectionReadState,
  RulesSectionStatus,
} from '@/components/rules/rules-section-status';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { SmartTooltip } from '@/components/ui/smart-tooltip';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { useIsMobile } from '@/hooks/use-mobile';
import type { RulesPage } from '@/lib/data/rules/rules-content';
import { RULES_INDEX_CARDS } from '@/lib/data/rules/rules-content';
import { RULES_PAGE_META } from '@/lib/data/rules/rules-meta';
import { primaryProgressTrack } from '@/lib/rules-progress/tracks';
import { cn } from '@/lib/utils';

const CLEAR_TOPIC_SEARCH: RulesTopicSearch = {
  section: undefined,
  view: undefined,
  q: undefined,
};

const TOPIC_HINT_KEY = 'dh-rules-topic-hint-dismissed';

interface RulesBrowserProps {
  page: RulesPage;
  searchParams: RulesTopicSearch;
}

function RulesSectionListItem({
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

export function RulesBrowser({ page, searchParams }: RulesBrowserProps) {
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  const {
    isRead,
    isReadOnPage,
    isRecentlyRead,
    isRecentlyReadOnPage,
    markRead,
    getPageProgress,
    getSuggestedNextSectionId,
    getTotalProgress,
    isSyncing,
  } = useRulesProgress();
  const PageIcon = RulesSectionIcons[page.iconKey];
  const meta = RULES_PAGE_META[page.id];
  const progressTrack = primaryProgressTrack(page.id);
  const viewMode = searchParams.view ?? 'browse';
  const filterQuery = searchParams.q ?? '';
  const [mobileDetailOpen, setMobileDetailOpen] = React.useState(false);
  const [mobileSectionId, setMobileSectionId] = React.useState<string | null>(
    null
  );
  const [expandedSections, setExpandedSections] = React.useState<Set<string>>(
    () => new Set()
  );
  const [showTopicHint, setShowTopicHint] = React.useState(() => {
    if (typeof window === 'undefined') return false;
    return localStorage.getItem(`${TOPIC_HINT_KEY}:${page.id}`) !== '1';
  });

  const pageProgress = getPageProgress(
    progressTrack,
    page.id,
    page.sections.length
  );
  const totalProgress = getTotalProgress(progressTrack);
  const progressPercent =
    pageProgress.total > 0
      ? Math.round((pageProgress.read / pageProgress.total) * 100)
      : 0;

  const suggestedSectionId = getSuggestedNextSectionId(page.id, progressTrack);
  const suggestedSection = suggestedSectionId
    ? page.sections.find(s => s.id === suggestedSectionId)
    : null;

  const currentIndex = RULES_INDEX_CARDS.findIndex(
    c => c.to === `/rules/${page.id}`
  );
  const prevCard =
    currentIndex > 0 ? RULES_INDEX_CARDS[currentIndex - 1] : null;
  const nextCard =
    currentIndex < RULES_INDEX_CARDS.length - 1
      ? RULES_INDEX_CARDS[currentIndex + 1]
      : null;

  const filteredSections = React.useMemo(() => {
    const query = filterQuery.trim().toLowerCase();
    if (!query) return page.sections;
    return page.sections.filter(section => {
      const blob = [section.title, section.summary, ...section.bullets]
        .join(' ')
        .toLowerCase();
      return blob.includes(query);
    });
  }, [filterQuery, page.sections]);

  const updateSearch = React.useCallback(
    (patch: Partial<RulesTopicSearch>) => {
      void navigate({
        to: `/rules/${page.id}`,
        search: (prev: RulesTopicSearch): RulesTopicSearch => ({
          ...prev,
          ...patch,
        }),
        replace: true,
      });
    },
    [navigate, page.id]
  );

  const openSection = React.useCallback(
    (sectionId: string) => {
      if (isMobile && viewMode === 'browse') {
        setMobileSectionId(sectionId);
        setMobileDetailOpen(true);
      }
      markRead(page.id, sectionId);
      if (searchParams.section !== sectionId) {
        React.startTransition(() => {
          updateSearch({ section: sectionId });
        });
      }
    },
    [
      isMobile,
      markRead,
      page.id,
      searchParams.section,
      setMobileDetailOpen,
      setMobileSectionId,
      updateSearch,
      viewMode,
    ]
  );

  const { selectedId, selectedItem, selectById } = useBrowserSelection({
    items: filteredSections,
    getItemId: s => s.id,
    initialId: searchParams.section ?? null,
    autoSelectFirst: !isMobile && viewMode === 'browse',
  });

  const focusSection = React.useCallback(
    (sectionId: string) => {
      selectById(sectionId);
      openSection(sectionId);
    },
    [openSection, selectById]
  );

  const jumpToSection = React.useCallback(
    (targetPageId: string, sectionId: string) => {
      if (targetPageId === page.id) {
        focusSection(sectionId);
        return;
      }
      void navigate({
        to: `/rules/${targetPageId}`,
        search: { section: sectionId },
      });
    },
    [focusSection, navigate, page.id]
  );

  const handleSelectSection = focusSection;

  const effectiveExpandedSections = React.useMemo(() => {
    const next = new Set(expandedSections);
    if (searchParams.section) next.add(searchParams.section);
    return next;
  }, [expandedSections, searchParams.section]);

  const handleViewChange = (view: 'browse' | 'read') => {
    if (view === 'read') {
      const initial =
        searchParams.section ?? suggestedSectionId ?? page.sections[0]?.id;
      if (initial) {
        setExpandedSections(new Set([initial]));
        markRead(page.id, initial);
        updateSearch({ view: 'read', section: initial });
        setMobileDetailOpen(false);
        setMobileSectionId(null);
        return;
      }
    }
    updateSearch({ view: view === 'browse' ? undefined : view });
    setMobileDetailOpen(false);
    setMobileSectionId(null);
  };

  const dismissTopicHint = React.useCallback(() => {
    setShowTopicHint(false);
    try {
      localStorage.setItem(`${TOPIC_HINT_KEY}:${page.id}`, '1');
    } catch {
      // ignore
    }
  }, [page.id, setShowTopicHint]);

  const activeSection =
    selectedItem ??
    (searchParams.section
      ? (page.sections.find(s => s.id === searchParams.section) ?? null)
      : null);

  const mobileDrawerSection = React.useMemo(() => {
    const id = mobileSectionId ?? searchParams.section ?? selectedId;
    if (!id) return null;
    return page.sections.find(s => s.id === id) ?? null;
  }, [mobileSectionId, page.sections, searchParams.section, selectedId]);

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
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
                handleViewChange(value);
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
              onChange={e => updateSearch({ q: e.target.value || undefined })}
              className="h-9 pl-9 text-sm"
            />
          </div>
          <div className="hidden w-36 items-center gap-2 sm:flex">
            <Progress value={progressPercent} className="h-1.5 flex-1" />
            <span className="text-muted-foreground shrink-0 text-[10px] tabular-nums">
              {pageProgress.read}/{pageProgress.total}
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
              {filteredSections.length} section
              {filteredSections.length !== 1 ? 's' : ''}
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
                  onClick={() => openSection(suggestedSection.id)}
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

      {showTopicHint && totalProgress.read < 4 && (
        <RulesTopicHint track={progressTrack} onDismiss={dismissTopicHint} />
      )}

      {pageProgress.read > 0 && (
        <RulesResumeBar
          track={progressTrack}
          pageId={page.id}
          onJump={jumpToSection}
        />
      )}

      {viewMode === 'read' ? (
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4 lg:px-6">
          <RulesReadView
            page={page}
            activeSectionId={searchParams.section ?? null}
            expandedSections={effectiveExpandedSections}
            isRead={isReadOnPage}
            isRecentlyRead={isRecentlyReadOnPage}
            onToggleSection={(sectionId, open) => {
              setExpandedSections(prev => {
                const next = new Set(prev);
                if (open) next.add(sectionId);
                else next.delete(sectionId);
                return next;
              });
              if (open) {
                markRead(page.id, sectionId);
                updateSearch({ section: sectionId });
              }
            }}
            onMarkRead={sectionId => markRead(page.id, sectionId)}
            filterQuery={filterQuery}
          />
        </div>
      ) : isMobile && mobileDetailOpen && mobileDrawerSection ? (
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
          <div className="shrink-0 border-b px-3 py-2">
            <Button
              variant="ghost"
              size="sm"
              className="gap-1.5 px-2"
              onClick={() => {
                setMobileDetailOpen(false);
                setMobileSectionId(null);
              }}
            >
              <ArrowLeft className="size-4" />
              Sections
            </Button>
          </div>
          <RulesDetailPane
            page={page}
            section={mobileDrawerSection}
            isRead={isRead(progressTrack, page.id, mobileDrawerSection.id)}
            isRecentlyRead={isRecentlyRead(
              progressTrack,
              page.id,
              mobileDrawerSection.id
            )}
            onSelectSection={handleSelectSection}
            className="border-0"
          />
        </div>
      ) : (
        <div className="flex min-h-0 flex-1">
          <div
            className={cn(
              'flex min-h-0 flex-col overflow-hidden',
              isMobile ? 'w-full' : 'w-[360px] shrink-0 border-r xl:w-[400px]'
            )}
          >
            <div
              role="listbox"
              className="min-h-0 flex-1 overflow-y-auto overscroll-contain"
            >
              {filteredSections.length === 0 ? (
                <p className="text-muted-foreground px-4 py-12 text-center text-sm">
                  No sections match &quot;{filterQuery}&quot;.
                </p>
              ) : (
                filteredSections.map((section, index) => {
                  const read = isReadOnPage(page.id, section.id);
                  const recent = isRecentlyReadOnPage(page.id, section.id);
                  return (
                    <RulesSectionListItem
                      key={section.id}
                      section={section}
                      index={index}
                      isSelected={selectedId === section.id}
                      readState={getSectionReadState(read, recent)}
                      onClick={() => focusSection(section.id)}
                    />
                  );
                })
              )}
            </div>
          </div>

          {!isMobile && (
            <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
              {activeSection ? (
                <RulesDetailPane
                  page={page}
                  section={activeSection}
                  isRead={isRead(progressTrack, page.id, activeSection.id)}
                  isRecentlyRead={isRecentlyRead(
                    progressTrack,
                    page.id,
                    activeSection.id
                  )}
                  onSelectSection={handleSelectSection}
                />
              ) : (
                <RulesEmptyDetailState pageTitle={page.title} />
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
