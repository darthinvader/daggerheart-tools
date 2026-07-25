/**
 * Homebrew Environment Form
 *
 * Form for creating and editing homebrew environments.
 */
import { useCallback, useMemo, useState } from 'react';

import { Button } from '@/components/ui/button';
import { lintEnvironmentBalance } from '@/lib/homebrew/balance-lint';
import { parseTierNumber } from '@/lib/homebrew/guidance';
import { lintKeyTermFields } from '@/lib/homebrew/key-terms-lint';
import type { HomebrewEnvironment } from '@/lib/schemas/homebrew';
import { createDefaultEnvironmentContent } from '@/lib/schemas/homebrew';

import {
  EnvironmentAdversariesSection,
  EnvironmentBasicInfoSection,
  EnvironmentFeaturesSection,
  EnvironmentImpulsesSection,
  type FeatureState,
} from './environment-form-sections';
import { GuidancePanel } from './guidance-panel';
import { EnvironmentTierBaseline } from './tier-baseline-card';

interface EnvironmentFormProps {
  initialData?: HomebrewEnvironment['content'];
  onSubmit: (data: HomebrewEnvironment['content']) => void;
  onCancel: () => void;
  isSubmitting?: boolean;
  /** False when the host renders its own footer actions (inline panel). */
  showActions?: boolean;
}

/**
 * Parse a string-format feature into name, type, and description.
 * Handles formats like:
 * - "Feature Name - Type: Description text"
 * - "Feature Name - Description text"
 * - "Feature Name (param) - Type: Description text"
 */
function parseStringFeature(str: string): {
  name: string;
  type: string;
  description: string;
} {
  // Try to match "Name - Type: Description" pattern
  const typeMatch = str.match(
    /^([^-]+)\s*-\s*(Passive|Action|Reaction|Feature):\s*(.*)$/i
  );
  if (typeMatch) {
    return {
      name: typeMatch[1].trim(),
      type:
        typeMatch[2].charAt(0).toUpperCase() +
        typeMatch[2].slice(1).toLowerCase(),
      description: typeMatch[3].trim(),
    };
  }

  // Try to match "Name - Description" pattern (no type)
  const simpleMatch = str.match(/^([^-]+)\s*-\s*(.+)$/s);
  if (simpleMatch) {
    return {
      name: simpleMatch[1].trim(),
      type: 'Feature',
      description: simpleMatch[2].trim(),
    };
  }

  // Fallback: entire string is the name
  return { name: str.trim(), type: 'Feature', description: '' };
}

/** Split a newline-separated questions textarea into a clean string list. */
function splitQuestions(text: string): string[] {
  return text
    .split('\n')
    .map(q => q.trim())
    .filter(Boolean);
}

/**
 * Creates add/remove/update handlers for a string[] state.
 */
function createStringListHandlers(
  setState: React.Dispatch<React.SetStateAction<string[]>>
) {
  return {
    add: () => setState(prev => [...prev, '']),
    remove: (index: number) =>
      setState(prev => prev.filter((_, i) => i !== index)),
    update: (index: number, value: string) =>
      setState(prev => prev.map((item, i) => (i === index ? value : item))),
  };
}

export function EnvironmentForm({
  initialData,
  onSubmit,
  onCancel,
  isSubmitting = false,
  showActions = true,
}: EnvironmentFormProps) {
  const [formData, setFormData] = useState(
    initialData ?? createDefaultEnvironmentContent()
  );
  const [features, setFeatures] = useState<FeatureState[]>(
    (initialData?.features ?? []).map((f, i) => {
      if (typeof f === 'string') {
        const parsed = parseStringFeature(f);
        return { id: `feature-${i}`, ...parsed, questions: '' };
      }
      return {
        id: `feature-${i}`,
        name: f.name,
        type: f.type ?? 'Feature',
        description: f.description,
        questions: (f.questions ?? []).join('\n'),
      };
    })
  );
  const [impulses, setImpulses] = useState<string[]>(
    initialData?.impulses ?? []
  );
  const [adversaries, setAdversaries] = useState<string[]>(
    initialData?.potentialAdversaries ?? []
  );

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();

      const content: HomebrewEnvironment['content'] = {
        ...formData,
        features: features.map(f => {
          const questions = splitQuestions(f.questions);
          return {
            name: f.name,
            type: f.type,
            description: f.description,
            ...(questions.length > 0 ? { questions } : {}),
          };
        }),
        impulses: impulses.filter(i => i.trim()),
        potentialAdversaries: adversaries.filter(a => a.trim()),
      };

      onSubmit(content);
    },
    [formData, features, impulses, adversaries, onSubmit]
  );

  const addFeature = useCallback(() => {
    setFeatures(prev => [
      ...prev,
      {
        id: `feature-${Date.now()}`,
        name: '',
        type: 'Feature',
        description: '',
        questions: '',
      },
    ]);
  }, []);

  const removeFeature = useCallback((id: string) => {
    setFeatures(prev => prev.filter(f => f.id !== id));
  }, []);

  const updateFeature = useCallback(
    (id: string, updates: Partial<FeatureState>) => {
      setFeatures(prev =>
        prev.map(f => (f.id === id ? { ...f, ...updates } : f))
      );
    },
    []
  );

  const {
    add: addImpulse,
    remove: removeImpulse,
    update: updateImpulse,
  } = createStringListHandlers(setImpulses);

  const {
    add: addAdversary,
    remove: removeAdversary,
    update: updateAdversary,
  } = createStringListHandlers(setAdversaries);

  const balanceIssues = useMemo(
    () =>
      lintEnvironmentBalance({
        tier: formData.tier,
        difficulty:
          typeof formData.difficulty === 'number' ? formData.difficulty : null,
        impulses,
        features: features.map(f => ({
          name: f.name,
          text: f.description,
          questions: splitQuestions(f.questions),
        })),
      }),
    [formData.tier, formData.difficulty, impulses, features]
  );

  const termIssues = useMemo(
    () =>
      lintKeyTermFields({
        name: formData.name,
        description: formData.description,
        impulses: impulses.join('\n'),
        features: features
          .map(f => `${f.name} ${f.description} ${f.questions}`)
          .join('\n'),
      }),
    [formData.name, formData.description, impulses, features]
  );

  // Stamp the SRD tier baseline difficulty; everything else stays authored.
  const applyBaseline = useCallback((stats: { difficulty: number }) => {
    setFormData(prev => ({ ...prev, difficulty: stats.difficulty }));
  }, []);

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="pr-1">
        <div className="space-y-4">
          <GuidancePanel
            contentType="environment"
            issues={balanceIssues}
            termIssues={termIssues}
            baselineSlot={
              <EnvironmentTierBaseline
                tier={parseTierNumber(formData.tier)}
                onApply={applyBaseline}
              />
            }
          />

          <EnvironmentBasicInfoSection
            formData={formData}
            onFormDataChange={setFormData}
          />

          <EnvironmentImpulsesSection
            impulses={impulses}
            onAdd={addImpulse}
            onRemove={removeImpulse}
            onUpdate={updateImpulse}
          />

          <EnvironmentFeaturesSection
            features={features}
            onAdd={addFeature}
            onRemove={removeFeature}
            onUpdate={updateFeature}
          />

          <EnvironmentAdversariesSection
            adversaries={adversaries}
            onAdd={addAdversary}
            onRemove={removeAdversary}
            onUpdate={updateAdversary}
          />
        </div>
      </div>

      {showActions && (
        <div className="flex justify-end gap-2 pt-4">
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Saving...' : 'Save Environment'}
          </Button>
        </div>
      )}
    </form>
  );
}
