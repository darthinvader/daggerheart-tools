import type { BackgroundQAPair } from '@/lib/schemas/character-state';

/** Join Q&A the way legacy hydrate used to stringify background. */
export function joinBackgroundAnswers(answers: BackgroundQAPair[]): string {
  return answers
    .map(qa => `${qa.question}: ${qa.answer ?? ''}`.trimEnd())
    .join('\n')
    .trim();
}

/** True when freeform background is just legacy stringified class Q&A. */
export function isBackgroundDuplicateOfAnswers(
  background: string,
  answers: BackgroundQAPair[]
): boolean {
  const trimmed = background.trim();
  if (!trimmed || answers.length === 0) return false;

  const joined = joinBackgroundAnswers(answers);
  if (trimmed === joined) return true;

  const lines = trimmed
    .split('\n')
    .map(line => line.trim())
    .filter(Boolean);
  if (lines.length !== answers.length) return false;

  return answers.every((qa, index) => {
    const line = lines[index] ?? '';
    const prefix = `${qa.question}:`;
    return line.startsWith(prefix);
  });
}

/** Split legacy API background from structured class Q&A. */
export function normalizeIdentityBackground(
  background: unknown,
  backgroundAnswers?: BackgroundQAPair[] | null
): { background: string; backgroundAnswers: BackgroundQAPair[] } {
  const storedAnswers = backgroundAnswers ?? [];
  let answers = [...storedAnswers];
  let story = '';

  if (Array.isArray(background)) {
    if (answers.length === 0) {
      answers = background.filter(
        (item): item is BackgroundQAPair =>
          Boolean(item) &&
          typeof item === 'object' &&
          typeof (item as BackgroundQAPair).question === 'string'
      );
    }
    story = '';
  } else if (typeof background === 'string') {
    story = background;
  }

  if (answers.length > 0 && isBackgroundDuplicateOfAnswers(story, answers)) {
    story = '';
  }

  return { background: story, backgroundAnswers: answers };
}

/** Only Q&A rows with a non-empty answer belong in read UI / persisted highlights. */
export function getFilledBackgroundAnswers(
  answers: BackgroundQAPair[] | undefined
): BackgroundQAPair[] {
  return (answers ?? []).filter(qa => qa.question?.trim() && qa.answer?.trim());
}

export function normalizeIdentityFormValues(
  values: import('@/lib/schemas/character-state').IdentityFormValues
): import('@/lib/schemas/character-state').IdentityFormValues {
  const { background, backgroundAnswers } = normalizeIdentityBackground(
    values.background,
    values.backgroundAnswers
  );
  return { ...values, background, backgroundAnswers };
}
