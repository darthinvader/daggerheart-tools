import { BookOpen } from 'lucide-react';

import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import type { BackgroundQAPair } from '@/lib/schemas/character-state';

interface ClassBackgroundSectionProps {
  answers: BackgroundQAPair[];
  onChange?: (answers: BackgroundQAPair[]) => void;
  readOnly?: boolean;
  embedded?: boolean;
}

export function ClassBackgroundSection({
  answers,
  onChange,
  readOnly = false,
  embedded = false,
}: ClassBackgroundSectionProps) {
  if (answers.length === 0) return null;

  const updateAnswer = (index: number, answer: string) => {
    if (!onChange) return;
    onChange(
      answers.map((item, i) => (i === index ? { ...item, answer } : item))
    );
  };

  return (
    <div
      className={embedded ? 'identity-form-block' : 'space-y-3'}
      aria-label={embedded ? 'Class background questions' : undefined}
    >
      {!embedded ? (
        <div className="flex items-center gap-2">
          <BookOpen className="text-muted-foreground size-4" aria-hidden />
          <h4 className="text-sm font-medium">Class Background Questions</h4>
        </div>
      ) : null}
      <div className="identity-edit-qa-list">
        {answers.map((item, index) => (
          <div key={index} className="identity-edit-qa-row">
            <Label className="identity-combat-label block text-pretty">
              {item.question}
            </Label>
            {readOnly ? (
              <p className="text-sm whitespace-pre-wrap">
                {item.answer || '—'}
              </p>
            ) : (
              <Textarea
                value={item.answer}
                rows={2}
                placeholder="Your answer…"
                onChange={e => updateAnswer(index, e.target.value)}
              />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
