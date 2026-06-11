import { PanelLeftClose, PanelLeftOpen } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  CHARACTER_SECTION_GROUPS,
  type CharacterSectionDef,
  type CharacterSectionGroup,
  type CharacterSectionId,
  getDesktopSectionsByGroup,
  sectionIconNode,
  type SectionVisibilityOptions,
} from '@/lib/character-sheet/sections';
import { cn } from '@/lib/utils';

interface CharacterSheetSidebarProps {
  activeSection: CharacterSectionId;
  onSectionChange: (value: CharacterSectionId) => void;
  visibility?: SectionVisibilityOptions;
  collapsed?: boolean;
  onCollapse?: () => void;
  onExpand?: () => void;
  className?: string;
}

function SectionNavItem({
  section,
  isActive,
  onSelect,
  compact = false,
}: {
  section: CharacterSectionDef;
  isActive: boolean;
  onSelect: () => void;
  /** Larger touch targets for mobile drawer */
  compact?: boolean;
}) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={isActive}
      onClick={onSelect}
      className={cn(
        'hover:bg-muted/60 flex w-full touch-manipulation items-center gap-2.5 border-b text-left transition-colors',
        compact ? 'min-h-12 px-4 py-3' : 'px-4 py-2.5',
        isActive && 'bg-primary/5 border-l-primary border-l-2'
      )}
    >
      <div
        className={cn(
          'flex size-7 shrink-0 items-center justify-center rounded-md ring-1 ring-inset',
          isActive
            ? 'bg-primary/10 text-primary ring-primary/20'
            : 'bg-background text-muted-foreground ring-border/50'
        )}
      >
        {sectionIconNode(section)}
      </div>
      <div className="min-w-0 flex-1">
        <span
          className={cn(
            'block text-sm leading-snug font-medium',
            isActive && 'text-primary'
          )}
        >
          {section.label}
        </span>
        <span className="text-muted-foreground mt-0.5 line-clamp-2 block text-[11px] leading-snug">
          {section.summary}
        </span>
      </div>
    </button>
  );
}

function SectionGroup({
  label,
  sections,
  activeSection,
  onSectionChange,
}: {
  label: string;
  sections: CharacterSectionDef[];
  activeSection: CharacterSectionId;
  onSectionChange: (id: CharacterSectionId) => void;
}) {
  if (sections.length === 0) return null;

  return (
    <div>
      <p className="text-muted-foreground border-border/60 border-b px-4 py-2 text-[10px] font-semibold tracking-wider uppercase">
        {label}
      </p>
      {sections.map(section => (
        <SectionNavItem
          key={section.id}
          section={section}
          isActive={activeSection === section.id}
          onSelect={() => onSectionChange(section.id)}
        />
      ))}
    </div>
  );
}

export function CharacterSheetSidebar({
  activeSection,
  onSectionChange,
  visibility,
  collapsed = false,
  onCollapse,
  onExpand,
  className,
}: CharacterSheetSidebarProps) {
  const sectionsByGroup = CHARACTER_SECTION_GROUPS.reduce(
    (acc, group) => {
      acc[group.id] = getDesktopSectionsByGroup(group.id, visibility);
      return acc;
    },
    {} as Record<CharacterSectionGroup, CharacterSectionDef[]>
  );

  if (collapsed) {
    return (
      <aside
        className={cn(
          'character-sheet-sidebar character-sheet-sidebar--collapsed border-border/60 bg-muted/20 hidden h-full min-h-0 min-w-0 flex-col items-center overflow-hidden border-r lg:flex',
          className
        )}
        aria-label="Sheet sections"
        aria-hidden={false}
      >
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          className="mt-3 shrink-0"
          aria-label="Show sheet sections"
          title="Show sheet sections"
          onClick={onExpand}
        >
          <PanelLeftOpen className="size-4" aria-hidden />
        </Button>
      </aside>
    );
  }

  return (
    <aside
      className={cn(
        'character-sheet-sidebar border-border/60 bg-muted/20 hidden h-full min-h-0 min-w-0 flex-col overflow-hidden border-r lg:flex',
        className
      )}
      aria-label="Sheet sections"
    >
      <div className="border-border/60 flex items-center justify-between gap-2 border-b px-3 py-2.5 pl-4">
        <p className="text-muted-foreground text-[11px] font-semibold tracking-wider uppercase">
          Sheet sections
        </p>
        {onCollapse ? (
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            className="text-muted-foreground shrink-0"
            aria-label="Hide sheet sections"
            title="Hide sheet sections"
            onClick={onCollapse}
          >
            <PanelLeftClose className="size-4" aria-hidden />
          </Button>
        ) : null}
      </div>
      <nav
        role="tablist"
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain"
      >
        {CHARACTER_SECTION_GROUPS.map(group => (
          <SectionGroup
            key={group.id}
            label={group.label}
            sections={sectionsByGroup[group.id]}
            activeSection={activeSection}
            onSectionChange={onSectionChange}
          />
        ))}
      </nav>
    </aside>
  );
}

/** Flat list for mobile drawer */
export function CharacterSectionList({
  sections,
  activeSection,
  onSectionChange,
  className,
  compact = true,
}: {
  sections: CharacterSectionDef[];
  activeSection: CharacterSectionId;
  onSectionChange: (id: CharacterSectionId) => void;
  className?: string;
  compact?: boolean;
}) {
  return (
    <div className={cn('divide-border/60 divide-y', className)} role="tablist">
      {sections.map(section => (
        <SectionNavItem
          key={section.id}
          section={section}
          isActive={activeSection === section.id}
          onSelect={() => onSectionChange(section.id)}
          compact={compact}
        />
      ))}
    </div>
  );
}

export type { CharacterSectionId };
