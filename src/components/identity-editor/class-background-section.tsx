import { BookOpen } from 'lucide-react';

import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import type { BackgroundQAPair } from '@/lib/schemas/character-state';

interface ClassBackgroundSectionProps {
  answers: BackgroundQAPair[];
  onChange?: (answers: BackgroundQAPair[]) => void;
  readOnly?: boolean;
}

export function ClassBackgroundSection({
  answers,
  onChange,
  readOnly = false,
}: ClassBackgroundSectionProps) {
  if (answers.length === 0) return null;

  const updateAnswer = (index: number, answer: string) => {
    if (!onChange) return;
    onChange(
      answers.map((item, i) => (i === index ? { ...item, answer } : item))
    );
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <BookOpen className="text-muted-foreground size-4" aria-hidden />
        <h4 className="text-sm font-medium">Class Background Questions</h4>
      </div>
      {answers.map((item, index) => (
        <div key={index} className="space-y-1.5">
          <Label className="text-muted-foreground text-xs leading-snug">
            {item.question}
          </Label>
          {readOnly ? (
            <p className="text-sm whitespace-pre-wrap">{item.answer || '—'}</p>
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
  );
}
