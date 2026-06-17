import type { AnyFieldApi } from '@tanstack/react-form';
import { GraduationCap, Package, ScrollText } from 'lucide-react';

import {
  IdentityEditRow,
  IdentityPanelBlock,
} from '@/components/identity/identity-studio-parts';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { getClassByName } from '@/lib/data/classes/lookup';
import type { BackgroundQAPair } from '@/lib/schemas/character-state';

interface BackgroundIdentitySectionProps {
  form: {
    Field: React.ComponentType<{
      name: string;
      children: (field: AnyFieldApi) => React.ReactNode;
    }>;
  };
  backgroundAnswers: BackgroundQAPair[];
  onBackgroundAnswersChange: (answers: BackgroundQAPair[]) => void;
  classStartingItem: string;
  onStartingItemChange: (value: string) => void;
  classSelectionName?: string;
}

/** Background editor — same shell as {@link backgroundIdentityRead}. */
export function BackgroundIdentitySection({
  form,
  backgroundAnswers,
  onBackgroundAnswersChange,
  classStartingItem,
  onStartingItemChange,
  classSelectionName,
}: BackgroundIdentitySectionProps) {
  const gameClass = classSelectionName
    ? getClassByName(classSelectionName)
    : undefined;
  const itemOptions = gameClass?.classItems ?? [];

  const updateAnswer = (index: number, answer: string) => {
    onBackgroundAnswersChange(
      backgroundAnswers.map((item, i) =>
        i === index ? { ...item, answer } : item
      )
    );
  };

  return (
    <article className="identity-read-panel identity-read-panel-background">
      <IdentityPanelBlock
        tone="story"
        Icon={ScrollText}
        label="Background story"
        size="lg"
      >
        <form.Field name="background">
          {(field: AnyFieldApi) => (
            <textarea
              id="background"
              className="identity-edit-field-input identity-read-text identity-read-text-story identity-read-text-multiline"
              placeholder="Where they came from, what shaped them, what they want…"
              value={field.state.value as string}
              onChange={e => field.handleChange(e.target.value)}
              onBlur={field.handleBlur}
              rows={3}
              aria-label="Background story"
            />
          )}
        </form.Field>
      </IdentityPanelBlock>

      {backgroundAnswers.length > 0 ? (
        <IdentityPanelBlock
          tone="class"
          Icon={GraduationCap}
          label="Class background"
          size="md"
        >
          <div className="identity-edit-detail-rows">
            {backgroundAnswers.map((item, index) => (
              <IdentityEditRow key={index} tone="class" index={index + 1}>
                <label className="identity-edit-field-stack">
                  <span className="identity-edit-field-label text-pretty">
                    {item.question}
                  </span>
                  <textarea
                    value={item.answer}
                    rows={2}
                    className="identity-edit-field-input identity-edit-field-body"
                    placeholder="Your answer…"
                    onChange={e => updateAnswer(index, e.target.value)}
                  />
                </label>
              </IdentityEditRow>
            ))}
          </div>
        </IdentityPanelBlock>
      ) : null}

      {itemOptions.length > 0 ? (
        <IdentityPanelBlock
          tone="item"
          Icon={Package}
          label="Starting item"
          size="sm"
        >
          <Select
            value={classStartingItem || undefined}
            onValueChange={onStartingItemChange}
          >
            <SelectTrigger
              id="class-starting-item"
              className="identity-edit-select-trigger"
            >
              <SelectValue placeholder="Choose your narrative starting item…" />
            </SelectTrigger>
            <SelectContent>
              {itemOptions.map(option => (
                <SelectItem key={option} value={option}>
                  {option}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {classSelectionName ? (
            <span className="identity-read-item-meta">
              From {classSelectionName}
            </span>
          ) : null}
        </IdentityPanelBlock>
      ) : null}
    </article>
  );
}
