/**
 * Homebrew storage — CRUD operations.
 *
 * Create, get, update, soft/permanent delete, restore, and recycle-bin
 * helpers backed by the `homebrew_content` table.
 */
import { getAuthenticatedUser } from '@/lib/auth';
import {
  type HomebrewContent,
  type HomebrewContentRow,
  HomebrewContentSchema,
  rowToHomebrewContent,
} from '@/lib/schemas/homebrew';
import { supabase } from '@/lib/supabase';

import type {
  CreateHomebrewContentInput,
  HomebrewListResult,
  ListHomebrewOptions,
} from './homebrew-storage-types';

/**
 * Create a new homebrew content item
 */
export async function createHomebrewContent(
  content: CreateHomebrewContentInput
): Promise<HomebrewContent> {
  const user = await getAuthenticatedUser();

  // Validate content shape before persisting
  const validation = HomebrewContentSchema.safeParse({
    id: '00000000-0000-0000-0000-000000000000',
    ownerId: user.id,
    contentType: content.contentType,
    visibility: content.visibility ?? 'private',
    name: content.name ?? 'Untitled',
    description: content.description ?? '',
    tags: content.tags ?? [],
    forkedFrom: content.forkedFrom ?? null,
    campaignLinks: content.campaignLinks ?? [],
    forkCount: 0,
    viewCount: 0,
    starCount: 0,
    commentCount: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    content: content.content ?? {},
  });

  if (!validation.success) {
    console.error(
      'Homebrew content validation failed:',
      validation.error.message
    );
    throw new Error(
      `Invalid homebrew content: ${validation.error.issues[0]?.message ?? 'unknown error'}`
    );
  }

  const row: Partial<HomebrewContentRow> = {
    content_type: content.contentType,
    owner_id: user.id,
    visibility: content.visibility ?? 'private',
    name: content.name ?? 'Untitled',
    description: content.description ?? '',
    content: (content.content ?? {}) as Record<string, unknown>,
    tags: content.tags ?? [],
    forked_from: content.forkedFrom ?? null,
    campaign_links: content.campaignLinks ?? [],
  };

  const { data, error } = await supabase
    .from('homebrew_content')
    .insert(row)
    .select()
    .single();

  if (error) {
    console.error('Error creating homebrew content:', error.message ?? error);
    throw error;
  }

  return rowToHomebrewContent(data as HomebrewContentRow);
}

/**
 * Get a single homebrew content item by ID
 */
export async function getHomebrewContent(
  id: string
): Promise<HomebrewContent | undefined> {
  const { data, error } = await supabase
    .from('homebrew_content')
    .select('*')
    .eq('id', id)
    .is('deleted_at', null)
    .single();

  if (error) {
    if (error.code === 'PGRST116') return undefined;
    console.error('Error getting homebrew content:', error.message ?? error);
    throw error;
  }

  // Increment view count for public content
  if (data && data.visibility === 'public') {
    await supabase.rpc('increment_homebrew_view', { homebrew_id: id });
  }

  return rowToHomebrewContent(data as HomebrewContentRow);
}

/**
 * Update an existing homebrew content item
 */
export async function updateHomebrewContent(
  id: string,
  updates: Partial<
    Omit<
      HomebrewContent,
      'id' | 'ownerId' | 'createdAt' | 'updatedAt' | 'deletedAt'
    >
  >
): Promise<HomebrewContent | undefined> {
  // Validate updated content if present
  if (updates.content) {
    const validation = HomebrewContentSchema.safeParse({
      id: '00000000-0000-0000-0000-000000000000',
      ownerId: '00000000-0000-0000-0000-000000000000',
      contentType: updates.contentType ?? 'adversary',
      visibility: updates.visibility ?? 'private',
      name: updates.name ?? 'Untitled',
      description: updates.description ?? '',
      tags: updates.tags ?? [],
      forkCount: 0,
      viewCount: 0,
      starCount: 0,
      commentCount: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      content: updates.content,
    });
    if (!validation.success) {
      console.error(
        'Homebrew update validation failed:',
        validation.error.message
      );
      throw new Error(
        `Invalid homebrew update: ${validation.error.issues[0]?.message ?? 'unknown error'}`
      );
    }
  }

  const row: Partial<HomebrewContentRow> = {};

  if (updates.contentType) row.content_type = updates.contentType;
  if (updates.visibility) row.visibility = updates.visibility;
  if (updates.name) row.name = updates.name;
  if (updates.description !== undefined) row.description = updates.description;
  if (updates.content) row.content = updates.content as Record<string, unknown>;
  if (updates.tags) row.tags = updates.tags;
  if (updates.campaignLinks) row.campaign_links = updates.campaignLinks;

  const { data, error } = await supabase
    .from('homebrew_content')
    .update(row)
    .eq('id', id)
    .is('deleted_at', null)
    .select()
    .single();

  if (error) {
    if (error.code === 'PGRST116') return undefined;
    console.error('Error updating homebrew content:', error.message ?? error);
    throw error;
  }

  return rowToHomebrewContent(data as HomebrewContentRow);
}

/**
 * Soft delete a homebrew content item
 */
export async function deleteHomebrewContent(id: string): Promise<boolean> {
  const { error } = await supabase.rpc('soft_delete_homebrew', {
    target_id: id,
  });

  if (error) {
    console.error('Error deleting homebrew content:', error.message ?? error);
    throw error;
  }

  return true;
}

/**
 * Permanently delete a homebrew content item
 */
export async function permanentlyDeleteHomebrewContent(
  id: string
): Promise<boolean> {
  const { error } = await supabase
    .from('homebrew_content')
    .delete()
    .eq('id', id);

  if (error) {
    console.error(
      'Error permanently deleting homebrew content:',
      error.message ?? error
    );
    throw error;
  }

  return true;
}

/**
 * Permanently delete all soft-deleted homebrew content for the current user
 */
export async function emptyRecycleBin(): Promise<boolean> {
  const user = await getAuthenticatedUser();

  const { error } = await supabase
    .from('homebrew_content')
    .delete()
    .eq('owner_id', user.id)
    .not('deleted_at', 'is', null);

  if (error) {
    console.error('Error emptying recycle bin:', error.message ?? error);
    throw error;
  }

  return true;
}

/**
 * Restore a soft-deleted homebrew content item
 */
export async function restoreHomebrewContent(id: string): Promise<boolean> {
  const { error } = await supabase
    .from('homebrew_content')
    .update({ deleted_at: null })
    .eq('id', id);

  if (error) {
    console.error('Error restoring homebrew content:', error.message ?? error);
    throw error;
  }

  return true;
}

/**
 * List deleted homebrew content for the current user (recycle bin)
 */
export async function listDeletedHomebrewContent(
  options: ListHomebrewOptions = {}
): Promise<HomebrewListResult> {
  const {
    sortBy = 'updated_at',
    sortOrder = 'desc',
    limit = 50,
    offset = 0,
  } = options;

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return { items: [], total: 0, hasMore: false };
  }

  const { data, error, count } = await supabase
    .from('homebrew_content')
    .select('*', { count: 'exact' })
    .eq('owner_id', user.id)
    .not('deleted_at', 'is', null)
    .order(sortBy, { ascending: sortOrder === 'asc' })
    .range(offset, offset + limit - 1);

  if (error) {
    console.error(
      'Error listing deleted homebrew content:',
      error.message ?? error
    );
    throw error;
  }

  const items = (data ?? []).map(row =>
    rowToHomebrewContent(row as HomebrewContentRow)
  );

  return {
    items,
    total: count ?? 0,
    hasMore: (count ?? 0) > offset + (data?.length ?? 0),
  };
}
