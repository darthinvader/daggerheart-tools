import { describe, expect, it, vi } from 'vitest';

import { mapCharacterToDbRow } from '@/lib/api/characters';
import { createDefaultCharacter } from '@/lib/api/defaults';

vi.mock('@/lib/supabase', () => ({
  supabase: {
    from: vi.fn(),
    auth: { getUser: vi.fn() },
  },
}));

vi.mock('@/lib/local-characters/storage', () => ({
  cacheSyncedCharacter: vi.fn(),
  deleteLocalCharacter: vi.fn(),
  emptyLocalRecyclingBin: vi.fn(),
  getLocalEntry: vi.fn(() => ({
    baseRevision: 0,
    record: createDefaultCharacter('char-1'),
    status: 'synced',
  })),
  listLocalEntries: vi.fn(() => []),
  markLocalConflict: vi.fn(),
  patchLocalCharacter: vi.fn(),
  putLocalCharacter: vi.fn(),
  removeLocalEntry: vi.fn(),
  restoreLocalCharacter: vi.fn(),
  stageLocalConflict: vi.fn(),
}));

import { updateCharacterWithRevision } from '@/lib/api/characters';
import { supabase } from '@/lib/supabase';

describe('character write fallback for optional DB columns', () => {
  it('retries update without sync_metadata when remote schema lacks the column', async () => {
    const character = createDefaultCharacter('char-1');
    const row = {
      ...mapCharacterToDbRow(character),
      user_id: 'user-1',
      client_revision: 1,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      sync_metadata: { deviceLabel: 'Test' },
    };

    const update = vi
      .fn()
      .mockReturnValueOnce({
        eq: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            select: vi.fn().mockReturnValue({
              maybeSingle: vi.fn().mockResolvedValue({
                data: null,
                error: {
                  message:
                    "Could not find the 'sync_metadata' column of 'characters' in the schema cache",
                },
              }),
            }),
          }),
        }),
      })
      .mockReturnValue({
        eq: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            select: vi.fn().mockReturnValue({
              maybeSingle: vi.fn().mockResolvedValue({
                data: row,
                error: null,
              }),
            }),
          }),
        }),
      });

    vi.mocked(supabase.from).mockReturnValue({ update } as never);

    const result = await updateCharacterWithRevision(
      'char-1',
      { identity: character.identity },
      0
    );

    expect(update).toHaveBeenCalledTimes(2);
    expect(update.mock.calls[0][0]).toHaveProperty('sync_metadata');
    expect(update.mock.calls[1][0]).not.toHaveProperty('sync_metadata');
    expect(result.id).toBe('char-1');
  });
});
