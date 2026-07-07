/**
 * Session Zero panel — small editor parts.
 *
 * CollapsibleSection wrapper + the simpler toggle/chip editors (tone, lines,
 * veils, checklist). The list-style editors (agreements, connections,
 * worldbuilding) live in session-zero-panel-editors.tsx.
 */
import {
  CheckCircle2,
  ChevronDown,
  Clock,
  Eye,
  EyeOff,
  Plus,
  X,
} from 'lucide-react';
import { type ReactNode, useCallback, useState } from 'react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { Input } from '@/components/ui/input';
import {
  generateSessionZeroItemId,
  type SafetyLine,
  type SafetyVeil,
  SESSION_ZERO_CHECKLIST,
  type SessionZero,
  type TonePreference,
} from '@/lib/schemas/session-zero';

// ─────────────────────────────────────────────────────────────────────────────
// Collapsible Section Wrapper
// ─────────────────────────────────────────────────────────────────────────────

export interface CollapsibleSectionProps {
  id: string;
  icon: React.ElementType;
  iconColor: string;
  title: string;
  description?: string;
  badge?: ReactNode;
  afterTitle?: ReactNode;
  isOpen: boolean;
  onToggle: (id: string) => void;
  children: ReactNode;
}

export function CollapsibleSection({
  id,
  icon: Icon,
  iconColor,
  title,
  description,
  badge,
  afterTitle,
  isOpen,
  onToggle,
  children,
}: CollapsibleSectionProps) {
  return (
    <Collapsible open={isOpen} onOpenChange={() => onToggle(id)}>
      <Card>
        <CardHeader className="pb-3">
          <CollapsibleTrigger className="flex w-full items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-base">
              <Icon className={`h-4 w-4 ${iconColor}`} />
              {title}
              {afterTitle}
              {badge}
            </CardTitle>
            <ChevronDown
              className={`h-4 w-4 transition-transform ${isOpen ? 'rotate-180' : ''}`}
            />
          </CollapsibleTrigger>
          {description && <CardDescription>{description}</CardDescription>}
        </CardHeader>
        <CollapsibleContent>{children}</CollapsibleContent>
      </Card>
    </Collapsible>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Tone Selector
// ─────────────────────────────────────────────────────────────────────────────

export function ToneSelector({
  preferences,
  onChange,
}: {
  preferences: TonePreference[];
  onChange: (preferences: TonePreference[]) => void;
}) {
  const updatePreference = useCallback(
    (tone: string, preference: TonePreference['preference']) => {
      const newPreferences = preferences.map(p =>
        p.tone === tone ? { ...p, preference } : p
      );
      onChange(newPreferences);
    },
    [preferences, onChange]
  );

  return (
    <div className="grid gap-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
      {preferences.map(({ tone, preference }) => (
        <div
          key={tone}
          className={`flex items-center justify-between rounded-lg border p-2 transition-colors ${
            preference === 'desired'
              ? 'border-green-500 bg-green-500/10'
              : preference === 'avoided'
                ? 'border-red-500 bg-red-500/10 line-through'
                : 'border-border'
          }`}
        >
          <span className="text-sm font-medium">{tone}</span>
          <div className="flex gap-1">
            <Button
              type="button"
              variant={preference === 'desired' ? 'default' : 'ghost'}
              size="icon"
              className="h-6 w-6"
              onClick={() =>
                updatePreference(
                  tone,
                  preference === 'desired' ? 'neutral' : 'desired'
                )
              }
              title="Circle (desired)"
            >
              <CheckCircle2 className="h-3 w-3" />
            </Button>
            <Button
              type="button"
              variant={preference === 'avoided' ? 'destructive' : 'ghost'}
              size="icon"
              className="h-6 w-6"
              onClick={() =>
                updatePreference(
                  tone,
                  preference === 'avoided' ? 'neutral' : 'avoided'
                )
              }
              title="Cross out (avoid)"
            >
              <X className="h-3 w-3" />
            </Button>
          </div>
        </div>
      ))}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Safety Lines / Veils Editors
// ─────────────────────────────────────────────────────────────────────────────

export function SafetyLinesEditor({
  lines,
  onChange,
}: {
  lines: SafetyLine[];
  onChange: (lines: SafetyLine[]) => void;
}) {
  const [newTopic, setNewTopic] = useState('');

  const addLine = useCallback(() => {
    if (!newTopic.trim()) return;
    const newLine: SafetyLine = {
      id: generateSessionZeroItemId('line'),
      topic: newTopic.trim(),
      isAnonymous: true,
      notes: '',
    };
    onChange([...lines, newLine]);
    setNewTopic('');
  }, [newTopic, lines, onChange]);

  const removeLine = useCallback(
    (id: string) => {
      onChange(lines.filter(l => l.id !== id));
    },
    [lines, onChange]
  );

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <Input
          aria-label="New safety line topic"
          value={newTopic}
          onChange={e => setNewTopic(e.target.value)}
          placeholder="Add a topic that should never appear..."
          onKeyDown={e => e.key === 'Enter' && addLine()}
        />
        <Button type="button" onClick={addLine} disabled={!newTopic.trim()}>
          <Plus className="mr-1 h-4 w-4" />
          Add
        </Button>
      </div>
      <div className="flex flex-wrap gap-2">
        {lines.map(line => (
          <Badge
            key={line.id}
            variant="destructive"
            className="flex items-center gap-1 py-1"
          >
            <EyeOff className="h-3 w-3" />
            {line.topic}
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="ml-1 h-4 w-4 hover:bg-red-600"
              onClick={() => removeLine(line.id)}
            >
              <X className="h-3 w-3" />
            </Button>
          </Badge>
        ))}
        {lines.length === 0 && (
          <p className="text-muted-foreground text-sm italic">
            No lines set. Add topics that should never appear in the game.
          </p>
        )}
      </div>
    </div>
  );
}

export function SafetyVeilsEditor({
  veils,
  onChange,
}: {
  veils: SafetyVeil[];
  onChange: (veils: SafetyVeil[]) => void;
}) {
  const [newTopic, setNewTopic] = useState('');

  const addVeil = useCallback(() => {
    if (!newTopic.trim()) return;
    const newVeil: SafetyVeil = {
      id: generateSessionZeroItemId('veil'),
      topic: newTopic.trim(),
      isAnonymous: true,
      howToHandle: 'Fade to black / happens off-screen',
      notes: '',
    };
    onChange([...veils, newVeil]);
    setNewTopic('');
  }, [newTopic, veils, onChange]);

  const removeVeil = useCallback(
    (id: string) => {
      onChange(veils.filter(v => v.id !== id));
    },
    [veils, onChange]
  );

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <Input
          aria-label="New safety veil topic"
          value={newTopic}
          onChange={e => setNewTopic(e.target.value)}
          placeholder="Add a topic that happens off-screen..."
          onKeyDown={e => e.key === 'Enter' && addVeil()}
        />
        <Button type="button" onClick={addVeil} disabled={!newTopic.trim()}>
          <Plus className="mr-1 h-4 w-4" />
          Add
        </Button>
      </div>
      <div className="flex flex-wrap gap-2">
        {veils.map(veil => (
          <Badge
            key={veil.id}
            variant="secondary"
            className="flex items-center gap-1 py-1"
          >
            <Eye className="h-3 w-3" />
            {veil.topic}
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="ml-1 h-4 w-4"
              onClick={() => removeVeil(veil.id)}
            >
              <X className="h-3 w-3" />
            </Button>
          </Badge>
        ))}
        {veils.length === 0 && (
          <p className="text-muted-foreground text-sm italic">
            No veils set. Add topics that can exist but happen off-screen.
          </p>
        )}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Session Zero Checklist
// ─────────────────────────────────────────────────────────────────────────────

export function SessionZeroChecklist({
  completedSteps,
  onChange,
}: {
  completedSteps: SessionZero['completedSteps'];
  onChange: (steps: SessionZero['completedSteps']) => void;
}) {
  const toggleStep = useCallback(
    (stepId: keyof SessionZero['completedSteps']) => {
      onChange({
        ...completedSteps,
        [stepId]: !completedSteps[stepId],
      });
    },
    [completedSteps, onChange]
  );

  return (
    <div className="space-y-2">
      {SESSION_ZERO_CHECKLIST.map(step => {
        const isCompleted =
          completedSteps[step.id as keyof SessionZero['completedSteps']];
        return (
          <div
            key={step.id}
            className={`flex items-center gap-3 rounded-lg border p-3 transition-colors ${
              isCompleted ? 'border-green-500/50 bg-green-500/10' : ''
            }`}
          >
            <Checkbox
              checked={isCompleted}
              onCheckedChange={() =>
                toggleStep(step.id as keyof SessionZero['completedSteps'])
              }
            />
            <div className="flex-1">
              <p
                className={`text-sm font-medium ${isCompleted ? 'text-muted-foreground line-through' : ''}`}
              >
                {step.label}
              </p>
              <p className="text-muted-foreground text-xs">
                {step.description}
              </p>
            </div>
            <div className="text-muted-foreground flex items-center gap-1 text-xs">
              <Clock className="h-3 w-3" />~{step.estimatedMinutes} min
            </div>
          </div>
        );
      })}
    </div>
  );
}
