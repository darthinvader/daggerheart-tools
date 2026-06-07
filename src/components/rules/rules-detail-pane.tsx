import { ArrowLeft, ArrowRight, Check, Sparkles } from 'lucide-react';
import * as React from 'react';

import { BrowserDetailPanel } from '@/components/references/browser/browser-detail-panel';
import {
  RulesSectionContent,
  RulesSectionPanelTitle,
} from '@/components/rules/rules-section-content';
import { RulesSectionIcons } from '@/components/rules/rules-section-icons';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type { RulesPage } from '@/lib/data/rules/rules-content';

interface RulesDetailPaneProps {
  page: RulesPage;
  section: RulesPage['sections'][number];
  isRead: boolean;
  isRecentlyRead?: boolean;
  onSelectSection: (sectionId: string) => void;
  className?: string;
}

export function RulesDetailPane({
  page,
  section,
  isRead,
  isRecentlyRead = false,
  onSelectSection,
  className,
}: RulesDetailPaneProps) {
  const activeIndex = page.sections.findIndex(s => s.id === section.id);
  const prevSection = activeIndex > 0 ? page.sections[activeIndex - 1] : null;
  const nextSection =
    activeIndex >= 0 && activeIndex < page.sections.length - 1
      ? page.sections[activeIndex + 1]
      : null;

  const SectionIcon = RulesSectionIcons[section.iconKey];
  const copyUrl = React.useMemo(() => {
    const url = new URL(window.location.href);
    url.searchParams.set('section', section.id);
    return url.toString();
  }, [section.id]);

  React.useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (
        event.target instanceof HTMLInputElement ||
        event.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      if (event.key === 'ArrowLeft' && prevSection) {
        event.preventDefault();
        onSelectSection(prevSection.id);
      }
      if (event.key === 'ArrowRight' && nextSection) {
        event.preventDefault();
        onSelectSection(nextSection.id);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [nextSection, onSelectSection, prevSection]);

  return (
    <BrowserDetailPanel
      className={className}
      title={<RulesSectionPanelTitle section={section} />}
      subtitle={section.summary}
      copyText={copyUrl}
      copyLabel="Copy section link"
      meta={
        <div className="flex flex-wrap items-center gap-1.5">
          {SectionIcon && (
            <Badge variant="outline" className="gap-1 text-[10px]">
              <SectionIcon className="size-3" />
              Section {activeIndex + 1} of {page.sections.length}
            </Badge>
          )}
          {isRecentlyRead && (
            <Badge
              variant="outline"
              className="gap-1 border-emerald-400/50 text-[10px] text-emerald-400 shadow-sm"
            >
              <Sparkles className="size-3" />
              Recently read
            </Badge>
          )}
          {isRead && !isRecentlyRead && (
            <Badge
              variant="outline"
              className="gap-1 border-emerald-500/30 text-[10px] text-emerald-600 dark:text-emerald-400"
            >
              <Check className="size-3" />
              Read
            </Badge>
          )}
        </div>
      }
    >
      <RulesSectionContent section={section} />
      <div className="border-border/60 mt-6 flex items-center justify-between gap-2 border-t pt-4">
        <Button
          variant="ghost"
          size="sm"
          disabled={!prevSection}
          onClick={() => prevSection && onSelectSection(prevSection.id)}
          className="gap-1"
        >
          <ArrowLeft className="size-3.5" />
          <span className="max-w-[10rem] truncate">
            {prevSection?.title ?? 'Previous'}
          </span>
        </Button>
        <Button
          variant="ghost"
          size="sm"
          disabled={!nextSection}
          onClick={() => nextSection && onSelectSection(nextSection.id)}
          className="gap-1"
        >
          <span className="max-w-[10rem] truncate">
            {nextSection?.title ?? 'Next'}
          </span>
          <ArrowRight className="size-3.5" />
        </Button>
      </div>
    </BrowserDetailPanel>
  );
}

export function RulesEmptyDetailState({ pageTitle }: { pageTitle: string }) {
  return (
    <div className="text-muted-foreground/60 flex min-h-0 flex-1 flex-col items-center justify-center gap-3 p-8">
      <p className="text-sm">Select a section to read {pageTitle}</p>
      <p className="max-w-xs text-center text-xs opacity-70">
        Green ticks track progress. Brighter ticks are your five most recent
        reads.
      </p>
    </div>
  );
}
