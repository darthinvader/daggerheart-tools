import { BookOpen, Plus } from 'lucide-react';
import { useCallback, useState } from 'react';

import { BuildExperiencesEditor } from '@/components/character-sheet/sections/build-combat-editors';
import { EditableSection } from '@/components/shared/editable-section';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export interface ExperienceItem {
  id: string;
  name: string;
  value: number;
}

export interface ExperiencesState {
  items: ExperienceItem[];
}

interface ExperiencesDisplayProps {
  experiences: ExperiencesState;
  onChange?: (experiences: ExperiencesState) => void;
  className?: string;
  readOnly?: boolean;
  bonusByExperience?: Record<string, number>;
}

function ExperiencesDetailedDisplay({
  experiences,
  onEdit,
  bonusByExperience,
}: {
  experiences: ExperiencesState;
  onEdit?: () => void;
  bonusByExperience?: Record<string, number>;
}) {
  const items = experiences?.items ?? [];
  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-8 text-center">
        <BookOpen className="size-10 opacity-50" />
        <p className="text-muted-foreground mt-2">No experiences</p>
        <p className="text-muted-foreground mb-4 text-sm">
          Track your character's knowledge and skills
        </p>
        {onEdit && (
          <Button variant="outline" onClick={onEdit}>
            <Plus className="mr-1 size-4" />
            Add Experience
          </Button>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {items.map(exp => {
        const bonus = bonusByExperience?.[exp.name] ?? 0;
        const total = exp.value + bonus;
        return (
          <div
            key={exp.id}
            className="flex items-center justify-between rounded-lg border p-3"
          >
            <span className="font-medium">{exp.name}</span>
            <span className="flex items-center gap-2">
              <span className="text-muted-foreground bg-primary/10 rounded-md px-2 py-1 text-sm font-semibold">
                +{total}
              </span>
              {bonus > 0 && (
                <span className="text-muted-foreground text-xs">
                  (+{bonus} bonus)
                </span>
              )}
            </span>
          </div>
        );
      })}
    </div>
  );
}

interface ExperiencesEditorProps {
  experiences: ExperiencesState;
  onChange: (experiences: ExperiencesState) => void;
}

export function ExperiencesEditor({
  experiences,
  onChange,
}: ExperiencesEditorProps) {
  return (
    <BuildExperiencesEditor experiences={experiences} onChange={onChange} />
  );
}

export function ExperiencesDisplay({
  experiences,
  onChange,
  className,
  readOnly = false,
  bonusByExperience,
}: ExperiencesDisplayProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState<ExperiencesState>(experiences);

  const handleEditToggle = useCallback(() => {
    setIsEditing(prev => !prev);
  }, []);

  const handleSave = useCallback(() => {
    onChange?.(draft);
  }, [draft, onChange]);

  const handleCancel = useCallback(() => {
    setDraft(experiences);
  }, [experiences]);

  const handleOpen = useCallback(() => {
    setDraft(experiences);
    setIsEditing(true);
  }, [experiences]);

  return (
    <EditableSection
      title="Experiences"
      icon={BookOpen}
      isEditing={isEditing}
      onEditToggle={isEditing ? handleEditToggle : handleOpen}
      showEditButton={!readOnly}
      modalSize="lg"
      className={cn(className)}
      editTitle="Manage Experiences"
      editDescription="Add and track your character's experiences with their bonuses."
      onSave={handleSave}
      onCancel={handleCancel}
      editContent={
        <ExperiencesEditor experiences={draft} onChange={setDraft} />
      }
    >
      <ExperiencesDetailedDisplay
        experiences={experiences}
        onEdit={!readOnly ? handleOpen : undefined}
        bonusByExperience={bonusByExperience}
      />
    </EditableSection>
  );
}
