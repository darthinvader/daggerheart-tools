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
