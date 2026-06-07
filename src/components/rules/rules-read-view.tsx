import { Check, ChevronDown } from 'lucide-react';
import * as React from 'react';

import { RulesSectionContent } from '@/components/rules/rules-section-content';
import { RulesSectionIcons } from '@/components/rules/rules-section-icons';
import {
  getSectionReadState,
  RulesSectionStatus,
} from '@/components/rules/rules-section-status';
import { tagToneClasses } from '@/components/rules/rules-utils';
import { Badge } from '@/components/ui/badge';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { SmartTooltip } from '@/components/ui/smart-tooltip';
import type { RulesPage } from '@/lib/data/rules/rules-content';
import { cn } from '@/lib/utils';

interface RulesReadViewProps {
  page: RulesPage;
  activeSectionId: string | null;
  expandedSections: Set<string>;
  isRead: (pageId: string, sectionId: string) => boolean;
  isRecentlyRead: (pageId: string, sectionId: string) => boolean;
  onToggleSection: (sectionId: string, open: boolean) => void;
  onMarkRead: (sectionId: string) => void;
  filterQuery: string;
}

export function RulesReadView({
  page,
  activeSectionId,
  expandedSections,
  isRead,
  isRecentlyRead,
  onToggleSection,
  onMarkRead,
  filterQuery,
}: RulesReadViewProps) {
  const sectionRefs = React.useRef<Record<string, HTMLDivElement | null>>({});

  React.useEffect(() => {
    if (!activeSectionId) return;
    const el = sectionRefs.current[activeSectionId];
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [activeSectionId]);

  const filteredSections = React.useMemo(() => {
    const query = filterQuery.trim().toLowerCase();
    if (!query) return page.sections;
    return page.sections.filter(section => {
      const blob = [
        section.title,
        section.summary,
        ...section.bullets,
        ...(section.tags?.map(t => t.label) ?? []),
      ]
        .join(' ')
        .toLowerCase();
      return blob.includes(query);
    });
  }, [filterQuery, page.sections]);

  if (filteredSections.length === 0) {
    return (
      <p className="text-muted-foreground py-12 text-center text-sm">
        No sections match &quot;{filterQuery}&quot;.
      </p>
    );
  }

  return (
    <div className="space-y-3">
      {filteredSections.map((section, index) => {
        const SectionIcon = RulesSectionIcons[section.iconKey];
        const isOpen = expandedSections.has(section.id);
        const readState = getSectionReadState(
          isRead(page.id, section.id),
          isRecentlyRead(page.id, section.id)
        );

        return (
          <Collapsible
            key={section.id}
            open={isOpen}
            onOpenChange={open => {
              onToggleSection(section.id, open);
              if (open) onMarkRead(section.id);
            }}
          >
            <div
              ref={el => {
                sectionRefs.current[section.id] = el;
              }}
              className={cn(
                'scroll-mt-24 overflow-hidden rounded-xl border transition-shadow',
                isOpen && 'shadow-md',
                activeSectionId === section.id && 'ring-primary/30 ring-2',
                readState === 'recent' && 'border-emerald-400/30'
              )}
            >
              <div className={cn('h-1 bg-gradient-to-r', page.gradient)} />
              <CollapsibleTrigger className="hover:bg-muted/40 flex w-full items-start gap-3 p-4 text-left transition-colors">
                <RulesSectionStatus
                  state={readState}
                  index={index}
                  size="sm"
                  showTrailingTick={false}
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-start gap-2">
                    {SectionIcon && (
                      <SectionIcon className="text-primary mt-0.5 size-5 shrink-0" />
                    )}
                    <h2 className="text-lg font-semibold">{section.title}</h2>
                  </div>
                  <p className="text-muted-foreground mt-1 text-sm leading-relaxed">
                    {section.summary}
                  </p>
                  {section.tags && section.tags.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {section.tags.map(tag => (
                        <SmartTooltip key={tag.label} content={tag.description}>
                          <Badge
                            variant="outline"
                            className={cn('text-xs', tagToneClasses(tag.tone))}
                          >
                            {tag.label}
                          </Badge>
                        </SmartTooltip>
                      ))}
                    </div>
                  )}
                </div>
                <div className="mt-1 flex shrink-0 items-center gap-1.5">
                  {readState !== 'unread' && (
                    <Check
                      className={cn(
                        readState === 'recent'
                          ? 'size-4 text-emerald-400 drop-shadow-[0_0_6px_rgba(52,211,153,0.55)]'
                          : 'size-3.5 text-emerald-600/70 dark:text-emerald-500/70'
                      )}
                      aria-hidden
                    />
                  )}
                  <ChevronDown
                    className={cn(
                      'text-muted-foreground size-5 transition-transform',
                      isOpen && 'rotate-180'
                    )}
                  />
                </div>
              </CollapsibleTrigger>
              <CollapsibleContent>
                <div className="border-t px-4 pt-4 pb-6">
                  <RulesSectionContent section={section} />
                </div>
              </CollapsibleContent>
            </div>
          </Collapsible>
        );
      })}
    </div>
  );
}
