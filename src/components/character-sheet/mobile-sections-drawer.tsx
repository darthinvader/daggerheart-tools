import { LayoutGrid } from 'lucide-react';

import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from '@/components/ui/drawer';
import {
  CHARACTER_SECTION_GROUPS,
  type CharacterSectionId,
  getMobileDrawerSections,
  type SectionVisibilityOptions,
} from '@/lib/character-sheet/sections';

import { CharacterSectionList } from './character-sheet-sidebar';

interface MobileSectionsDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  activeSection: CharacterSectionId;
  onSectionChange: (id: CharacterSectionId) => void;
  visibility?: SectionVisibilityOptions;
}

export function MobileSectionsDrawer({
  open,
  onOpenChange,
  activeSection,
  onSectionChange,
  visibility,
}: MobileSectionsDrawerProps) {
  const handleSelect = (id: CharacterSectionId) => {
    onSectionChange(id);
    onOpenChange(false);
  };

  const allSections = getMobileDrawerSections(visibility);

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent className="max-h-[90vh] pb-[env(safe-area-inset-bottom,0px)]">
        <DrawerHeader className="text-left">
          <DrawerTitle className="flex items-center gap-2">
            <LayoutGrid className="size-5" />
            All sheet sections
          </DrawerTitle>
          <DrawerDescription>
            Build, rest, and session sections. Combat and Quick stay in the
            bottom bar.
          </DrawerDescription>
        </DrawerHeader>
        <div className="overflow-y-auto overscroll-contain pb-[calc(1.5rem+env(safe-area-inset-bottom,0px))]">
          {CHARACTER_SECTION_GROUPS.map(group => {
            const sections = allSections.filter(
              section => section.group === group.id
            );
            if (sections.length === 0) return null;

            return (
              <div key={group.id}>
                <p className="text-muted-foreground border-border/60 border-b px-4 py-2 text-[10px] font-semibold tracking-wider uppercase">
                  {group.label}
                </p>
                <CharacterSectionList
                  sections={sections}
                  activeSection={activeSection}
                  onSectionChange={handleSelect}
                />
              </div>
            );
          })}
        </div>
      </DrawerContent>
    </Drawer>
  );
}
