import { describe, expect, it } from 'vitest';

import {
  createDefaultAdversaryContent,
  getVisibilityLabel,
  HomebrewContentSchema,
  rowToHomebrewContent,
} from '@/lib/schemas/homebrew';
import type { HomebrewContentRow } from '@/lib/schemas/homebrew';

const OWNER_ID = '11111111-1111-4111-8111-111111111111';
const CONTENT_ID = '22222222-2222-4222-8222-222222222222';

function buildRow(
  overrides: Partial<HomebrewContentRow> = {}
): HomebrewContentRow {
  return {
    id: CONTENT_ID,
    owner_id: OWNER_ID,
    content_type: 'adversary',
    visibility: 'draft',
    name: 'Test Beast',
    description: '',
    content: createDefaultAdversaryContent() as unknown as Record<
      string,
      unknown
    >,
    tags: [],
    forked_from: null,
    campaign_links: [],
    fork_count: 0,
    view_count: 0,
    star_count: 0,
    comment_count: 0,
    deleted_at: null,
    created_at: '2026-01-01T00:00:00.000Z',
    updated_at: '2026-01-01T00:00:00.000Z',
    ...overrides,
  };
}

describe('homebrew visibility model', () => {
  it('accepts exactly private, draft, and public', () => {
    for (const visibility of ['private', 'draft', 'public'] as const) {
      const parsed = rowToHomebrewContent(buildRow({ visibility }));
      expect(parsed.visibility).toBe(visibility);
    }
  });

  it('rejects the retired campaign_only visibility', () => {
    const result = HomebrewContentSchema.safeParse({
      id: CONTENT_ID,
      ownerId: OWNER_ID,
      contentType: 'adversary',
      visibility: 'campaign_only',
      name: 'Test Beast',
      content: createDefaultAdversaryContent(),
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z',
    });
    expect(result.success).toBe(false);
  });

  it('defaults visibility to draft when absent', () => {
    const parsed = HomebrewContentSchema.parse({
      id: CONTENT_ID,
      ownerId: OWNER_ID,
      contentType: 'adversary',
      name: 'Test Beast',
      content: createDefaultAdversaryContent(),
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z',
    });
    expect(parsed.visibility).toBe('draft');
  });

  it('labels every visibility state', () => {
    expect(getVisibilityLabel('private')).toBe('Private');
    expect(getVisibilityLabel('draft')).toBe('Draft');
    expect(getVisibilityLabel('public')).toBe('Public');
  });
});

describe('homebrew dashboard tab filters', () => {
  // Mirror of the dashboard predicates: draft is its own tab, private is
  // private-only — drafts must never leak into the private list.
  const items = (['private', 'draft', 'public'] as const).map(visibility =>
    rowToHomebrewContent(buildRow({ visibility }))
  );

  it('keeps drafts out of the private tab', () => {
    const privateItems = items.filter(c => c.visibility === 'private');
    expect(privateItems.map(c => c.visibility)).toEqual(['private']);
  });

  it('collects drafts in their own tab', () => {
    const draftItems = items.filter(c => c.visibility === 'draft');
    expect(draftItems).toHaveLength(1);
  });

  it('released tab is public-only', () => {
    const released = items.filter(c => c.visibility === 'public');
    expect(released).toHaveLength(1);
  });
});
