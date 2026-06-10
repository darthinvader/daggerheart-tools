import type { LucideIcon } from 'lucide-react';
import { ChevronRight, LayoutGrid, Sparkles, TrendingUp } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from '@/components/ui/drawer';
import { SmartTooltip } from '@/components/ui/smart-tooltip';
import { useCompactSheet } from '@/hooks/use-compact-sheet';
import {
  EDIT_DESTINATION_GROUPS,
  type EditDestination,
  ensureEditDestinationVisible,
  getEditDestinationsByGroup,
} from '@/lib/character-sheet/edit-destinations';
import type { CharacterSectionId } from '@/lib/character-sheet/sections';
import {
  DEFAULT_QUICK_VIEW_PREFERENCES,
  normalizeQuickViewPreferences,
  type QuickViewPreferences,
} from '@/lib/schemas/quick-view';
import { cn } from '@/lib/utils';

export interface EditAllHubProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  quickView: QuickViewPreferences;
  onQuickViewChange: (next: QuickViewPreferences) => void;
  onNavigate: (section: CharacterSectionId, zone: string) => void;
  onLevelUp?: () => void;
  readOnly?: boolean;
}

export function EditAllHubTrigger({
  onClick,
  className,
}: {
  onClick: () => void;
  className?: string;
}) {
  return (
    <SmartTooltip content="Edit all — full sheet access">
      <Button
        type="button"
        variant="ghost"
        size="sm"
        className={cn(
          'h-9 min-w-9 touch-manipulation gap-1.5 px-2 lg:h-8',
          className
        )}
        onClick={onClick}
        aria-label="Edit all character fields"
      >
        <LayoutGrid className="size-3.5" />
        <span className="hidden md:inline">Edit all</span>
      </Button>
    </SmartTooltip>
  );
}

export function EditAllHub({
  open,
  onOpenChange,
  quickView,
  onQuickViewChange,
  onNavigate,
  onLevelUp,
  readOnly = false,
}: EditAllHubProps) {
  const isMobile = useCompactSheet();

  const handleSelect = (destination: EditDestination) => {
    if (readOnly) return;
    if (destination.ensureSheetSection || destination.ensureIdentityField) {
      onQuickViewChange(ensureEditDestinationVisible(quickView, destination));
    }
    onNavigate(destination.section, destination.id);
    onOpenChange(false);
  };

  const handleShowAllOptional = () => {
    onQuickViewChange(
      normalizeQuickViewPreferences(DEFAULT_QUICK_VIEW_PREFERENCES)
    );
  };

  const body = (
    <EditAllHubBody
      readOnly={readOnly}
      onSelect={handleSelect}
      onShowAllOptional={handleShowAllOptional}
      onLevelUp={
        onLevelUp
          ? () => {
              onLevelUp();
              onOpenChange(false);
            }
          : undefined
      }
    />
  );

  if (isMobile) {
    return (
      <Drawer open={open} onOpenChange={onOpenChange}>
        <DrawerContent className="flex max-h-[90vh] flex-col overflow-hidden pb-[env(safe-area-inset-bottom,0px)]">
          <DrawerHeader className="shrink-0 text-left">
            <DrawerTitle className="flex items-center gap-2">
              <LayoutGrid className="text-primary size-5" />
              Edit all
            </DrawerTitle>
            <DrawerDescription>
              Jump to any editor — class, gear, traits, notes, and more. Play
              sections stay focused; this hub never removes full edit access.
            </DrawerDescription>
          </DrawerHeader>
          <div className="flex min-h-0 flex-1 flex-col">{body}</div>
        </DrawerContent>
      </Drawer>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[85vh] flex-col gap-0 overflow-hidden p-0 sm:max-w-lg">
        <DialogHeader className="shrink-0 space-y-2 px-5 pt-5 pb-3">
          <DialogTitle className="flex items-center gap-2 text-lg">
            <LayoutGrid className="text-primary size-5" />
            Edit all
          </DialogTitle>
          <DialogDescription>
            Jump to any editor — class, gear, traits, notes, and more. Play
            sections stay focused; this hub never removes full edit access.
          </DialogDescription>
        </DialogHeader>
        <div className="flex min-h-0 flex-1 flex-col">{body}</div>
      </DialogContent>
    </Dialog>
  );
}

function EditAllHubBody({
  readOnly,
  onSelect,
  onShowAllOptional,
  onLevelUp,
}: {
  readOnly: boolean;
  onSelect: (destination: EditDestination) => void;
  onShowAllOptional: () => void;
  onLevelUp?: () => void;
}) {
  return (
    <>
      <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-2 sm:px-5">
        <div className="space-y-4 pb-2">
          {EDIT_DESTINATION_GROUPS.map(group => {
            const destinations = getEditDestinationsByGroup(group.id);
            if (destinations.length === 0) return null;

            return (
              <section key={group.id}>
                <h3 className="text-muted-foreground mb-2 text-[10px] font-semibold tracking-wider uppercase">
                  {group.label}
                </h3>
                <ul className="space-y-1">
                  {destinations.map(dest => (
                    <DestinationRow
                      key={dest.id}
                      destination={dest}
                      disabled={readOnly}
                      onSelect={() => onSelect(dest)}
                    />
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      </div>
      {!readOnly && (
        <div className="flex shrink-0 flex-wrap gap-2 border-t px-4 py-3 sm:px-5">
          {onLevelUp && (
            <Button type="button" size="sm" onClick={onLevelUp}>
              <TrendingUp className="mr-1.5 size-3.5" />
              Level up
            </Button>
          )}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onShowAllOptional}
          >
            <Sparkles className="mr-1.5 size-3.5" />
            Show all optional content
          </Button>
        </div>
      )}
    </>
  );
}

function DestinationRow({
  destination,
  disabled,
  onSelect,
}: {
  destination: EditDestination;
  disabled?: boolean;
  onSelect: () => void;
}) {
  return (
    <li>
      <SmartTooltip content={destination.hint} side="left">
        <button
          type="button"
          disabled={disabled}
          onClick={onSelect}
          className={cn(
            'group flex min-h-11 w-full touch-manipulation items-center gap-3 rounded-lg border border-transparent px-3 py-2.5 text-left transition-colors',
            'hover:border-border/60 hover:bg-muted/50',
            disabled && 'pointer-events-none opacity-50'
          )}
        >
          <div className="min-w-0 flex-1">
            <span className="text-sm font-medium">{destination.label}</span>
            <p className="text-muted-foreground mt-0.5 text-xs leading-snug">
              {destination.hint}
            </p>
          </div>
          <ChevronRight className="text-muted-foreground size-4 shrink-0 opacity-60 group-hover:opacity-100" />
        </button>
      </SmartTooltip>
    </li>
  );
}

/** Inline link for sheet customizer footer */
export function EditAllHubLink({
  onClick,
  icon: Icon = LayoutGrid,
}: {
  onClick: () => void;
  icon?: LucideIcon;
}) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      className="h-8 gap-1.5"
      onClick={onClick}
    >
      <Icon className="size-3.5" />
      Open edit all hub
    </Button>
  );
}
