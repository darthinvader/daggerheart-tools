import { X } from 'lucide-react';
import * as React from 'react';

import { BrowserDetailPanel } from '@/components/references/browser';
import { Button } from '@/components/ui/button';
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
} from '@/components/ui/drawer';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useIsMobile } from '@/hooks/use-mobile';
import type { RulesPage } from '@/lib/data/rules/rules-content';
import { cn } from '@/lib/utils';

import { RulesSectionIcons } from './rules-section-icons';

interface RulesBrowserProps {
  page: RulesPage;
  renderDetail: (section: RulesPage['sections'][number]) => React.ReactNode;
}

export function RulesBrowser({ page, renderDetail }: RulesBrowserProps) {
  const isMobile = useIsMobile();
  const [selectedId, setSelectedId] = React.useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = React.useState(false);

  const sections = page.sections;

  const resolvedSelectedId = React.useMemo(() => {
    if (selectedId && sections.some(s => s.id === selectedId)) {
      return selectedId;
    }
    if (!isMobile && sections.length > 0) {
      return sections[0].id;
    }
    return null;
  }, [selectedId, isMobile, sections]);

  const selectedSection =
    sections.find(s => s.id === resolvedSelectedId) ?? null;

  const handleSelect = (sectionId: string) => {
    setSelectedId(sectionId);
    if (isMobile) setMobileOpen(true);
  };

  const handleClose = () => {
    setSelectedId(null);
    setMobileOpen(false);
  };

  return (
    <div className="flex min-h-0 flex-1 overflow-hidden">
      {/* List panel */}
      <div
        className={cn(
          'flex min-h-0 flex-col overflow-hidden',
          isMobile ? 'w-full' : 'w-[320px] shrink-0 border-r xl:w-[360px]'
        )}
      >
        <div className="border-b px-3 py-2">
          <p className="text-muted-foreground/70 text-[11px]">
            {sections.length} section{sections.length !== 1 ? 's' : ''}
          </p>
        </div>
        <ScrollArea className="flex-1">
          <div role="listbox" className="divide-border/40 divide-y">
            {sections.map(section => {
              const isSelected = resolvedSelectedId === section.id;
              const Icon = RulesSectionIcons[section.iconKey];
              return (
                <button
                  key={section.id}
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => handleSelect(section.id)}
                  className={cn(
                    'flex w-full cursor-pointer items-stretch text-left transition-colors',
                    isSelected ? 'bg-primary/[0.06]' : 'hover:bg-muted/[0.45]'
                  )}
                >
                  {/* Selection accent */}
                  <div
                    className={cn(
                      'w-[3px] shrink-0 self-stretch transition-colors',
                      isSelected ? 'bg-primary' : 'bg-transparent'
                    )}
                  />
                  {/* Content */}
                  <div className="flex min-w-0 flex-1 items-start gap-3 px-3 py-3.5">
                    {Icon && (
                      <div className="text-muted-foreground/70 flex size-8 shrink-0 items-center justify-center">
                        <Icon className="size-4" />
                      </div>
                    )}
                    <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <span
                        className={cn(
                          'truncate text-sm',
                          isSelected
                            ? 'text-foreground font-semibold'
                            : 'text-foreground/90 font-medium'
                        )}
                      >
                        {section.title}
                      </span>
                      <span className="text-muted-foreground truncate text-xs leading-relaxed">
                        {section.summary}
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </ScrollArea>
      </div>

      {/* Detail panel (desktop) */}
      {!isMobile && (
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
          {selectedSection ? (
            <BrowserDetailPanel
              title={
                <span className="flex items-center gap-2">
                  {(() => {
                    const Icon = RulesSectionIcons[selectedSection.iconKey];
                    return Icon ? (
                      <Icon className="text-primary size-5" />
                    ) : null;
                  })()}
                  {selectedSection.title}
                </span>
              }
              onClose={handleClose}
              showClose={false}
            >
              {renderDetail(selectedSection)}
            </BrowserDetailPanel>
          ) : (
            <EmptyDetailState />
          )}
        </div>
      )}

      {/* Mobile detail drawer */}
      {isMobile && selectedSection && (
        <Drawer open={mobileOpen} onOpenChange={setMobileOpen}>
          <DrawerContent className="max-h-[92vh]">
            <DrawerHeader className="flex flex-row items-start justify-between gap-3 border-b pb-3">
              <div className="min-w-0 flex-1">
                <DrawerTitle className="flex items-center gap-2 text-left text-base">
                  {(() => {
                    const Icon = RulesSectionIcons[selectedSection.iconKey];
                    return Icon ? (
                      <Icon className="text-primary size-5" />
                    ) : null;
                  })()}
                  {selectedSection.title}
                </DrawerTitle>
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="size-7"
                onClick={() => setMobileOpen(false)}
                aria-label="Close detail"
              >
                <X className="size-4" />
              </Button>
            </DrawerHeader>
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4">
              {renderDetail(selectedSection)}
            </div>
          </DrawerContent>
        </Drawer>
      )}
    </div>
  );
}

function EmptyDetailState() {
  return (
    <div className="text-muted-foreground/60 flex flex-1 flex-col items-center justify-center gap-3 p-8">
      <p className="text-sm">Select a section to view details</p>
    </div>
  );
}
