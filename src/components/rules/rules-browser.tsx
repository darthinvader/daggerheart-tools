import { useNavigate } from '@tanstack/react-router';
import { ArrowLeft } from 'lucide-react';
import * as React from 'react';

import { useBrowserSelection } from '@/components/references/browser/use-browser-selection';
import { RulesTopicHint } from '@/components/rules/rules-beginner-guide';
import {
  RulesBrowserHeader,
  RulesSectionListItem,
} from '@/components/rules/rules-browser-parts';
import {
  RulesDetailPane,
  RulesEmptyDetailState,
} from '@/components/rules/rules-detail-pane';
import { useRulesProgress } from '@/components/rules/rules-progress-context';
import { RulesReadView } from '@/components/rules/rules-read-view';
import { RulesResumeBar } from '@/components/rules/rules-recent-history';
import type { RulesTopicSearch } from '@/components/rules/rules-search-schema';
import { getSectionReadState } from '@/components/rules/rules-section-status';
import { Button } from '@/components/ui/button';
import { useIsMobile } from '@/hooks/use-mobile';
import type { RulesPage } from '@/lib/data/rules/rules-content';
import { RULES_INDEX_CARDS } from '@/lib/data/rules/rules-content';
import { RULES_PAGE_META } from '@/lib/data/rules/rules-meta';
import { primaryProgressTrack } from '@/lib/rules-progress/tracks';
import { cn } from '@/lib/utils';

const TOPIC_HINT_KEY = 'dh-rules-topic-hint-dismissed';

interface RulesBrowserProps {
  page: RulesPage;
  searchParams: RulesTopicSearch;
}

interface RulesViewProps {
  page: RulesPage;
  progressTrack: ReturnType<typeof primaryProgressTrack>;
  filterQuery: string;
  isRead: ReturnType<typeof useRulesProgress>['isRead'];
  isReadOnPage: ReturnType<typeof useRulesProgress>['isReadOnPage'];
  isRecentlyRead: ReturnType<typeof useRulesProgress>['isRecentlyRead'];
  isRecentlyReadOnPage: ReturnType<
    typeof useRulesProgress
  >['isRecentlyReadOnPage'];
  markRead: ReturnType<typeof useRulesProgress>['markRead'];
  onSelectSection: (sectionId: string) => void;
}

function RulesReadPane({
  page,
  searchParams,
  expandedSections,
  filterQuery,
  isReadOnPage,
  isRecentlyReadOnPage,
  markRead,
  onToggleSection,
}: Pick<
  RulesViewProps,
  'page' | 'filterQuery' | 'isReadOnPage' | 'isRecentlyReadOnPage' | 'markRead'
> & {
  searchParams: RulesTopicSearch;
  expandedSections: Set<string>;
  onToggleSection: (sectionId: string, open: boolean) => void;
}) {
  return (
    <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4 lg:px-6">
      <RulesReadView
        page={page}
        activeSectionId={searchParams.section ?? null}
        expandedSections={expandedSections}
        isRead={isReadOnPage}
        isRecentlyRead={isRecentlyReadOnPage}
        onToggleSection={onToggleSection}
        onMarkRead={sectionId => markRead(page.id, sectionId)}
        filterQuery={filterQuery}
      />
    </div>
  );
}

function RulesMobileDetailPane({
  page,
  progressTrack,
  section,
  isRead,
  isRecentlyRead,
  onSelectSection,
  onBack,
}: Pick<
  RulesViewProps,
  'page' | 'progressTrack' | 'isRead' | 'isRecentlyRead' | 'onSelectSection'
> & {
  section: RulesPage['sections'][number];
  onBack: () => void;
}) {
  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
      <div className="shrink-0 border-b px-3 py-2">
        <Button
          variant="ghost"
          size="sm"
          className="gap-1.5 px-2"
          onClick={onBack}
        >
          <ArrowLeft className="size-4" />
          Sections
        </Button>
      </div>
      <RulesDetailPane
        page={page}
        section={section}
        isRead={isRead(progressTrack, page.id, section.id)}
        isRecentlyRead={isRecentlyRead(progressTrack, page.id, section.id)}
        onSelectSection={onSelectSection}
        className="border-0"
      />
    </div>
  );
}

function RulesBrowsePane({
  page,
  progressTrack,
  filterQuery,
  filteredSections,
  isMobile,
  selectedId,
  activeSection,
  isRead,
  isReadOnPage,
  isRecentlyRead,
  isRecentlyReadOnPage,
  onSelectSection,
  onFocusSection,
}: RulesViewProps & {
  filteredSections: RulesPage['sections'];
  isMobile: boolean;
  selectedId: string | null;
  activeSection: RulesPage['sections'][number] | null;
  onFocusSection: (sectionId: string) => void;
}) {
  return (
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
                  onClick={() => onFocusSection(section.id)}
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
              onSelectSection={onSelectSection}
            />
          ) : (
            <RulesEmptyDetailState pageTitle={page.title} />
          )}
        </div>
      )}
    </div>
  );
}

function useRulesUpdateSearch(pageId: string) {
  const navigate = useNavigate();
  return React.useCallback(
    (patch: Partial<RulesTopicSearch>) => {
      void navigate({
        to: `/rules/${pageId}`,
        search: (prev: RulesTopicSearch): RulesTopicSearch => ({
          ...prev,
          ...patch,
        }),
        replace: true,
      });
    },
    [navigate, pageId]
  );
}

function useRulesTopicHint(pageId: string) {
  const [showTopicHint, setShowTopicHint] = React.useState(() => {
    if (typeof window === 'undefined') return false;
    return localStorage.getItem(`${TOPIC_HINT_KEY}:${pageId}`) !== '1';
  });

  const dismissTopicHint = React.useCallback(() => {
    setShowTopicHint(false);
    try {
      localStorage.setItem(`${TOPIC_HINT_KEY}:${pageId}`, '1');
    } catch {
      // ignore
    }
  }, [pageId, setShowTopicHint]);

  return { showTopicHint, dismissTopicHint };
}

function useFilteredSections(page: RulesPage, filterQuery: string) {
  return React.useMemo(() => {
    const query = filterQuery.trim().toLowerCase();
    if (!query) return page.sections;
    return page.sections.filter(section => {
      const blob = [section.title, section.summary, ...section.bullets]
        .join(' ')
        .toLowerCase();
      return blob.includes(query);
    });
  }, [filterQuery, page.sections]);
}

type UpdateSearch = (patch: Partial<RulesTopicSearch>) => void;
type MarkRead = (pageId: string, sectionId: string) => void;

function useRulesSectionNavigation({
  page,
  searchParams,
  isMobile,
  viewMode,
  filteredSections,
  markRead,
  updateSearch,
}: {
  page: RulesPage;
  searchParams: RulesTopicSearch;
  isMobile: boolean;
  viewMode: 'browse' | 'read';
  filteredSections: RulesPage['sections'];
  markRead: MarkRead;
  updateSearch: UpdateSearch;
}) {
  const navigate = useNavigate();
  const [mobileDetailOpen, setMobileDetailOpen] = React.useState(false);
  const [mobileSectionId, setMobileSectionId] = React.useState<string | null>(
    null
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

  const closeMobileDetail = React.useCallback(() => {
    setMobileDetailOpen(false);
    setMobileSectionId(null);
  }, []);

  return {
    mobileDetailOpen,
    openSection,
    selectedId,
    focusSection,
    jumpToSection,
    activeSection,
    mobileDrawerSection,
    closeMobileDetail,
  };
}

function useRulesExpandedSections({
  page,
  searchParams,
  suggestedSectionId,
  markRead,
  updateSearch,
  closeMobileDetail,
}: {
  page: RulesPage;
  searchParams: RulesTopicSearch;
  suggestedSectionId: string | null;
  markRead: MarkRead;
  updateSearch: UpdateSearch;
  closeMobileDetail: () => void;
}) {
  const [expandedSections, setExpandedSections] = React.useState<Set<string>>(
    () => new Set()
  );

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
        closeMobileDetail();
        return;
      }
    }
    updateSearch({ view: view === 'browse' ? undefined : view });
    closeMobileDetail();
  };

  const handleToggleSection = (sectionId: string, open: boolean) => {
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
  };

  return { effectiveExpandedSections, handleViewChange, handleToggleSection };
}

function useRulesBrowserController({ page, searchParams }: RulesBrowserProps) {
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
  const meta = RULES_PAGE_META[page.id];
  const progressTrack = primaryProgressTrack(page.id);
  const viewMode = searchParams.view ?? 'browse';
  const filterQuery = searchParams.q ?? '';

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

  const filteredSections = useFilteredSections(page, filterQuery);
  const updateSearch = useRulesUpdateSearch(page.id);
  const { showTopicHint, dismissTopicHint } = useRulesTopicHint(page.id);
  const {
    mobileDetailOpen,
    openSection,
    selectedId,
    focusSection,
    jumpToSection,
    activeSection,
    mobileDrawerSection,
    closeMobileDetail,
  } = useRulesSectionNavigation({
    page,
    searchParams,
    isMobile,
    viewMode,
    filteredSections,
    markRead,
    updateSearch,
  });
  const { effectiveExpandedSections, handleViewChange, handleToggleSection } =
    useRulesExpandedSections({
      page,
      searchParams,
      suggestedSectionId,
      markRead,
      updateSearch,
      closeMobileDetail,
    });

  return {
    isMobile,
    isRead,
    isReadOnPage,
    isRecentlyRead,
    isRecentlyReadOnPage,
    markRead,
    isSyncing,
    meta,
    progressTrack,
    viewMode,
    filterQuery,
    mobileDetailOpen,
    pageProgress,
    totalProgress,
    progressPercent,
    suggestedSection,
    prevCard,
    nextCard,
    filteredSections,
    updateSearch,
    openSection,
    selectedId,
    focusSection,
    jumpToSection,
    effectiveExpandedSections,
    handleViewChange,
    dismissTopicHint,
    showTopicHint,
    activeSection,
    mobileDrawerSection,
    handleToggleSection,
    closeMobileDetail,
  };
}

export function RulesBrowser({ page, searchParams }: RulesBrowserProps) {
  const {
    isMobile,
    isRead,
    isReadOnPage,
    isRecentlyRead,
    isRecentlyReadOnPage,
    markRead,
    isSyncing,
    meta,
    progressTrack,
    viewMode,
    filterQuery,
    mobileDetailOpen,
    pageProgress,
    totalProgress,
    progressPercent,
    suggestedSection,
    prevCard,
    nextCard,
    filteredSections,
    updateSearch,
    openSection,
    selectedId,
    focusSection,
    jumpToSection,
    effectiveExpandedSections,
    handleViewChange,
    dismissTopicHint,
    showTopicHint,
    activeSection,
    mobileDrawerSection,
    handleToggleSection,
    closeMobileDetail,
  } = useRulesBrowserController({ page, searchParams });

  const handleSelectSection = focusSection;
  const renderBody = () => {
    if (viewMode === 'read') {
      return (
        <RulesReadPane
          page={page}
          searchParams={searchParams}
          expandedSections={effectiveExpandedSections}
          filterQuery={filterQuery}
          isReadOnPage={isReadOnPage}
          isRecentlyReadOnPage={isRecentlyReadOnPage}
          markRead={markRead}
          onToggleSection={handleToggleSection}
        />
      );
    }
    if (isMobile && mobileDetailOpen && mobileDrawerSection) {
      return (
        <RulesMobileDetailPane
          page={page}
          progressTrack={progressTrack}
          section={mobileDrawerSection}
          isRead={isRead}
          isRecentlyRead={isRecentlyRead}
          onSelectSection={handleSelectSection}
          onBack={closeMobileDetail}
        />
      );
    }
    return (
      <RulesBrowsePane
        page={page}
        progressTrack={progressTrack}
        filterQuery={filterQuery}
        filteredSections={filteredSections}
        isMobile={isMobile}
        selectedId={selectedId}
        activeSection={activeSection}
        isRead={isRead}
        isReadOnPage={isReadOnPage}
        isRecentlyRead={isRecentlyRead}
        isRecentlyReadOnPage={isRecentlyReadOnPage}
        markRead={markRead}
        onSelectSection={handleSelectSection}
        onFocusSection={focusSection}
      />
    );
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
      <RulesBrowserHeader
        page={page}
        meta={meta}
        viewMode={viewMode}
        onViewChange={handleViewChange}
        filterQuery={filterQuery}
        onFilterQueryChange={value => updateSearch({ q: value || undefined })}
        progressPercent={progressPercent}
        progressRead={pageProgress.read}
        progressTotal={pageProgress.total}
        isSyncing={isSyncing}
        prevCard={prevCard}
        nextCard={nextCard}
        filteredCount={filteredSections.length}
        suggestedSection={suggestedSection ?? null}
        onOpenSection={openSection}
      />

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

      {renderBody()}
    </div>
  );
}
