import { z } from 'zod';

const rulesTopicSearchZod = z.object({
  section: z.string().optional().catch(undefined),
  view: z.enum(['browse', 'read']).optional().catch(undefined),
  q: z.string().optional().catch(undefined),
});

export type RulesTopicSearch = z.infer<typeof rulesTopicSearchZod>;

export const rulesTopicSearchSchema = (search: unknown): RulesTopicSearch =>
  rulesTopicSearchZod.parse(search);
