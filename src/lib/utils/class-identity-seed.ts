import { getClassByName } from '@/lib/data/classes/lookup';
import type {
  BackgroundQAPair,
  Connection,
  IdentityFormValues,
} from '@/lib/schemas/character-state';

/** Fallback display name when the optional identity step is skipped. */
export function getDefaultCharacterName(className: string): string {
  const trimmed = className.trim();
  return trimmed ? `New ${trimmed}` : 'New Character';
}

/** Seed SRD class background questions and connection prompts when empty. */
export function seedIdentityFromClass(
  className: string,
  current: IdentityFormValues
): Partial<IdentityFormValues> {
  const gameClass = getClassByName(className);
  if (!gameClass) return {};

  const updates: Partial<IdentityFormValues> = {};

  const hasBackgroundAnswers =
    (current.backgroundAnswers?.length ?? 0) > 0 ||
    Boolean(current.background?.trim());

  if (!hasBackgroundAnswers && gameClass.backgroundQuestions.length > 0) {
    updates.backgroundAnswers = gameClass.backgroundQuestions.map(
      (question): BackgroundQAPair => ({ question, answer: '' })
    );
  }

  if (
    (current.connections?.length ?? 0) === 0 &&
    gameClass.connections.length > 0
  ) {
    updates.connections = gameClass.connections.map((prompt): Connection => ({
      prompt,
      answer: '',
    }));
  }

  return updates;
}
