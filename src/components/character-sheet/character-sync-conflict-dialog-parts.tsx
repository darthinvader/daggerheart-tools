import { Cloud, Laptop } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { DialogFooter } from '@/components/ui/dialog';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import type { CharacterDiffSection } from '@/lib/local-characters/conflict-diff';
import { cn } from '@/lib/utils';

const choiceButtonClass = cn(
  'border-border/60 hover:bg-muted/40 rounded-lg border p-3 text-left transition-colors',
  'focus-visible:ring-ring focus-visible:ring-2 focus-visible:outline-none'
);

const toggleItemClass =
  'h-auto min-h-10 w-full justify-start px-3 py-2 text-left whitespace-normal';

interface CopyChoiceButtonProps {
  busy: boolean;
  icon: 'local' | 'cloud';
  title: string;
  label: string;
  edited: string | null;
  onSelect: () => void;
}

function CopyChoiceButton({
  busy,
  icon,
  title,
  label,
  edited,
  onSelect,
}: CopyChoiceButtonProps) {
  const Icon = icon === 'local' ? Laptop : Cloud;
  return (
    <button
      type="button"
      disabled={busy}
      className={choiceButtonClass}
      onClick={onSelect}
    >
      <div className="mb-1 flex items-center gap-1.5 font-medium">
        <Icon className="size-4" />
        {title}
      </div>
      <p className="text-muted-foreground text-xs">{label}</p>
      {edited ? (
        <p className="text-muted-foreground mt-1 text-[10px]">
          Edited {edited}
        </p>
      ) : null}
    </button>
  );
}

interface ConflictChooseViewProps {
  busy: boolean;
  localLabel: string;
  cloudLabel: string;
  localEdited: string | null;
  cloudEdited: string | null;
  onKeepLocal: () => void;
  onUseCloud: () => void;
}

export function ConflictChooseView({
  busy,
  localLabel,
  cloudLabel,
  localEdited,
  cloudEdited,
  onKeepLocal,
  onUseCloud,
}: ConflictChooseViewProps) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <CopyChoiceButton
        busy={busy}
        icon="local"
        title="Keep this device"
        label={localLabel}
        edited={localEdited}
        onSelect={onKeepLocal}
      />
      <CopyChoiceButton
        busy={busy}
        icon="cloud"
        title="Use cloud"
        label={cloudLabel}
        edited={cloudEdited}
        onSelect={onUseCloud}
      />
    </div>
  );
}

interface ConflictSectionPickRowProps {
  section: CharacterDiffSection;
  value: 'local' | 'cloud' | undefined;
  localLabel: string;
  cloudLabel: string;
  onPick: (sectionId: string, pick: 'local' | 'cloud') => void;
}

function ConflictSectionPickRow({
  section,
  value,
  localLabel,
  cloudLabel,
  onPick,
}: ConflictSectionPickRowProps) {
  return (
    <div className="border-border/60 rounded-lg border p-3">
      <p className="mb-2 text-sm font-medium">{section.label}</p>
      <ToggleGroup
        type="single"
        value={value}
        onValueChange={next => {
          if (next !== 'local' && next !== 'cloud') return;
          onPick(section.id, next);
        }}
        className="flex w-full flex-col gap-2"
      >
        <ToggleGroupItem value="local" className={toggleItemClass}>
          <div>
            <span className="text-xs font-medium">{localLabel}</span>
            <span className="text-muted-foreground mt-0.5 block text-[10px] font-normal break-all">
              {section.localSummary}
            </span>
          </div>
        </ToggleGroupItem>
        <ToggleGroupItem value="cloud" className={toggleItemClass}>
          <div>
            <span className="text-xs font-medium">{cloudLabel}</span>
            <span className="text-muted-foreground mt-0.5 block text-[10px] font-normal break-all">
              {section.cloudSummary}
            </span>
          </div>
        </ToggleGroupItem>
      </ToggleGroup>
    </div>
  );
}

interface ConflictReviewViewProps {
  sections: CharacterDiffSection[];
  isCloudLoading: boolean;
  resolvedSectionPicks: Record<string, 'local' | 'cloud'>;
  localLabel: string;
  cloudLabel: string;
  onPick: (sectionId: string, pick: 'local' | 'cloud') => void;
}

export function ConflictReviewView({
  sections,
  isCloudLoading,
  resolvedSectionPicks,
  localLabel,
  cloudLabel,
  onPick,
}: ConflictReviewViewProps) {
  return (
    <div className="space-y-3">
      {sections.length === 0 ? (
        <p className="text-muted-foreground text-sm">
          {isCloudLoading
            ? 'Loading cloud copy…'
            : 'No section differences detected — copies may differ only in metadata.'}
        </p>
      ) : (
        sections.map(section => (
          <ConflictSectionPickRow
            key={section.id}
            section={section}
            value={resolvedSectionPicks[section.id]}
            localLabel={localLabel}
            cloudLabel={cloudLabel}
            onPick={onPick}
          />
        ))
      )}
    </div>
  );
}

interface ConflictDialogFooterProps {
  mode: 'choose' | 'review';
  busy: boolean;
  hasSections: boolean;
  onReview: () => void;
  onDecideLater: () => void;
  onBack: () => void;
  onMerge: () => void;
}

export function ConflictDialogFooter({
  mode,
  busy,
  hasSections,
  onReview,
  onDecideLater,
  onBack,
  onMerge,
}: ConflictDialogFooterProps) {
  return (
    <DialogFooter className="flex-col gap-2 sm:flex-row sm:justify-between">
      {mode === 'choose' ? (
        <>
          <Button
            type="button"
            variant="outline"
            disabled={busy || !hasSections}
            onClick={onReview}
          >
            Review differences
          </Button>
          <Button
            type="button"
            variant="ghost"
            disabled={busy}
            onClick={onDecideLater}
          >
            Decide later
          </Button>
        </>
      ) : (
        <>
          <Button
            type="button"
            variant="outline"
            disabled={busy}
            onClick={onBack}
          >
            Back
          </Button>
          <Button
            type="button"
            disabled={busy || !hasSections}
            onClick={onMerge}
          >
            Save merged copy
          </Button>
        </>
      )}
    </DialogFooter>
  );
}
