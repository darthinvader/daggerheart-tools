import { z } from 'zod';

import {
  CHARACTER_SECTION_IDS,
  type CharacterSectionId,
  DEFAULT_DESKTOP_SECTION,
  getDefaultSection,
  normalizeCharacterSection,
} from './sections';

export const characterSectionSearchSchema = z.object({
  tab: z
    .string()
    .catch(DEFAULT_DESKTOP_SECTION)
    .transform(value => normalizeCharacterSection(value))
    .pipe(z.enum(CHARACTER_SECTION_IDS)),
  /** Scroll target inside a section flow (e.g. gear-kit, char-identity). */
  zone: z.string().optional().catch(undefined),
});

export type CharacterSectionSearch = z.infer<
  typeof characterSectionSearchSchema
>;

export { type CharacterSectionId, getDefaultSection };
