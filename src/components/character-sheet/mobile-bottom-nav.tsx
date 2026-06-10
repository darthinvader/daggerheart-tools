import { LayoutGrid } from 'lucide-react';
import { useState } from 'react';

import {
  type CharacterSectionDef,
  type CharacterSectionId,
  getMobilePrimarySections,
  sectionIconNode,
  type SectionVisibilityOptions,
} from '@/lib/character-sheet/sections';
import { cn } from '@/lib/utils';

import { MobileSectionsDrawer } from './mobile-sections-drawer';

interface MobileBottomNavProps {
  activeSection: CharacterSectionId;
  onSectionChange: (value: CharacterSectionId) => void;
  visibility?: SectionVisibilityOptions;
}

export function MobileBottomNav({
  activeSection,
  onSectionChange,
  visibility,
}: MobileBottomNavProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const primarySections = getMobilePrimarySections(visibility);
  const isMoreActive = !primarySections.some(s => s.id === activeSection);

  return (
    <>
      <nav
        className="character-bottom-nav lg:hidden"
        aria-label="Character sheet navigation"
      >
        <div
          className="character-bottom-nav-grid"
          role="tablist"
          style={{
            gridTemplateColumns: `repeat(${primarySections.length + 1}, 1fr)`,
          }}
        >
          {primarySections.map(section => (
            <NavButton
              key={section.id}
              section={section}
              isActive={activeSection === section.id}
              onClick={() => onSectionChange(section.id)}
            />
          ))}
          <button
            type="button"
            role="tab"
            aria-selected={isMoreActive}
            onClick={() => setDrawerOpen(true)}
            className={cn(
              'character-bottom-nav-item touch-manipulation',
              isMoreActive
                ? 'bottom-nav-item-active text-primary'
                : 'text-muted-foreground'
            )}
          >
            <span className="bottom-nav-indicator" aria-hidden />
            <div
              className={cn(
                'character-bottom-nav-icon',
                isMoreActive && 'bg-primary/10'
              )}
            >
              <LayoutGrid className="size-[1.125rem]" />
            </div>
            <span
              className={cn('truncate px-0.5', isMoreActive && 'font-semibold')}
            >
              More
            </span>
          </button>
        </div>
      </nav>

      <MobileSectionsDrawer
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
        activeSection={activeSection}
        onSectionChange={onSectionChange}
        visibility={visibility}
      />
    </>
  );
}

function NavButton({
  section,
  isActive,
  onClick,
}: {
  section: CharacterSectionDef;
  isActive: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={isActive}
      onClick={onClick}
      className={cn(
        'character-bottom-nav-item touch-manipulation',
        isActive
          ? 'bottom-nav-item-active text-primary'
          : 'text-muted-foreground'
      )}
    >
      <span className="bottom-nav-indicator" aria-hidden />
      <div
        className={cn('character-bottom-nav-icon', isActive && 'bg-primary/10')}
      >
        {sectionIconNode(section)}
      </div>
      <span className={cn('truncate px-0.5', isActive && 'font-semibold')}>
        {section.label}
      </span>
    </button>
  );
}
