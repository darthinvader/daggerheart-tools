/**
 * Homebrew storage — engagement: stars, collections, and comments.
 *
 * Backed by the `homebrew_stars`, `homebrew_collections`,
 * `homebrew_collection_items`, and `homebrew_comments` tables. Row mappers
 * convert the snake_case DB rows into the camelCase schema types.
 */
import { getAuthenticatedUser } from '@/lib/auth';
import type {
  HomebrewCollection,
  HomebrewCollectionItem,
  HomebrewComment,
} from '@/lib/schemas/homebrew';
import { supabase } from '@/lib/supabase';

interface HomebrewCollectionRow {
  id: string;
  owner_id: string;
  name: string;
  description: string;
  is_quicklist: boolean;
  deleted_at: string | null;
  created_at: string;
  updated_at: string;
}

interface HomebrewCollectionItemRow {
  collection_id: string;
  homebrew_id: string;
  added_by: string;
  created_at: string;
}

interface HomebrewCommentRow {
  id: string;
  homebrew_id: string;
  author_id: string;
  body: string;
  deleted_at: string | null;
  created_at: string;
  updated_at: string;
}

function mapCollectionRow(row: HomebrewCollectionRow): HomebrewCollection {
  return {
    id: row.id,
    ownerId: row.owner_id,
    name: row.name,
    description: row.description,
    isQuicklist: row.is_quicklist,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    deletedAt: row.deleted_at,
  };
}

function mapCollectionItemRow(
  row: HomebrewCollectionItemRow
): HomebrewCollectionItem {
  return {
    collectionId: row.collection_id,
    homebrewId: row.homebrew_id,
    addedBy: row.added_by,
    createdAt: row.created_at,
  };
}

function mapCommentRow(row: HomebrewCommentRow): HomebrewComment {
  return {
    id: row.id,
    homebrewId: row.homebrew_id,
    authorId: row.author_id,
    body: row.body,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    deletedAt: row.deleted_at,
  };
}

// =====================================================================================
// Stars
// =====================================================================================

export async function listMyHomebrewStars(
  homebrewIds?: string[]
): Promise<string[]> {
  let query = supabase.from('homebrew_stars').select('homebrew_id');

  if (homebrewIds && homebrewIds.length > 0) {
    query = query.in('homebrew_id', homebrewIds);
  }

  const { data, error } = await query;
  if (error) {
    console.error('Error listing homebrew stars:', error.message ?? error);
    throw error;
  }

  return (data ?? []).map(row => row.homebrew_id as string);
}

export async function addHomebrewStar(homebrewId: string): Promise<void> {
  const user = await getAuthenticatedUser();

  const { error } = await supabase
    .from('homebrew_stars')
    .insert({ homebrew_id: homebrewId, user_id: user.id });

  if (error && error.code !== '23505') {
    console.error('Error adding homebrew star:', error.message ?? error);
    throw error;
  }
}

export async function removeHomebrewStar(homebrewId: string): Promise<void> {
  const user = await getAuthenticatedUser();

  const { error } = await supabase
    .from('homebrew_stars')
    .delete()
    .eq('homebrew_id', homebrewId)
    .eq('user_id', user.id);

  if (error) {
    console.error('Error removing homebrew star:', error.message ?? error);
    throw error;
  }
}

// =====================================================================================
// Collections
// =====================================================================================

export async function listMyHomebrewCollections(): Promise<
  HomebrewCollection[]
> {
  const { data, error } = await supabase
    .from('homebrew_collections')
    .select('*')
    .is('deleted_at', null)
    .order('created_at', { ascending: false });

  if (error) {
    console.error(
      'Error listing homebrew collections:',
      error.message ?? error
    );
    throw error;
  }

  return (data as HomebrewCollectionRow[]).map(mapCollectionRow);
}

export async function createHomebrewCollection(
  name: string,
  description = ''
): Promise<HomebrewCollection> {
  const user = await getAuthenticatedUser();

  const { data, error } = await supabase
    .from('homebrew_collections')
    .insert({ owner_id: user.id, name, description })
    .select()
    .single();

  if (error) {
    console.error(
      'Error creating homebrew collection:',
      error.message ?? error
    );
    throw error;
  }

  return mapCollectionRow(data as HomebrewCollectionRow);
}

export async function deleteHomebrewCollection(id: string): Promise<boolean> {
  const { error } = await supabase
    .from('homebrew_collections')
    .delete()
    .eq('id', id);

  if (error) {
    console.error(
      'Error deleting homebrew collection:',
      error.message ?? error
    );
    throw error;
  }

  return true;
}

export async function getOrCreateQuicklist(): Promise<HomebrewCollection> {
  const user = await getAuthenticatedUser();

  const { data: existing, error: fetchError } = await supabase
    .from('homebrew_collections')
    .select('*')
    .eq('owner_id', user.id)
    .eq('is_quicklist', true)
    .is('deleted_at', null)
    .maybeSingle();

  if (fetchError) {
    console.error(
      'Error fetching quicklist:',
      fetchError.message ?? fetchError
    );
    throw fetchError;
  }

  if (existing) return mapCollectionRow(existing as HomebrewCollectionRow);

  const { data, error } = await supabase
    .from('homebrew_collections')
    .insert({
      owner_id: user.id,
      name: 'Quicklist',
      description: 'Your starred homebrew items',
      is_quicklist: true,
    })
    .select()
    .single();

  if (error) {
    console.error('Error creating quicklist:', error.message ?? error);
    throw error;
  }

  return mapCollectionRow(data as HomebrewCollectionRow);
}

export async function addHomebrewToCollection(
  collectionId: string,
  homebrewId: string
): Promise<HomebrewCollectionItem> {
  const user = await getAuthenticatedUser();

  const { data, error } = await supabase
    .from('homebrew_collection_items')
    .upsert({
      collection_id: collectionId,
      homebrew_id: homebrewId,
      added_by: user.id,
    })
    .select()
    .single();

  if (error) {
    console.error('Error adding item to collection:', error.message ?? error);
    throw error;
  }

  return mapCollectionItemRow(data as HomebrewCollectionItemRow);
}

export async function removeHomebrewFromCollection(
  collectionId: string,
  homebrewId: string
): Promise<void> {
  const { error } = await supabase
    .from('homebrew_collection_items')
    .delete()
    .eq('collection_id', collectionId)
    .eq('homebrew_id', homebrewId);

  if (error) {
    console.error(
      'Error removing item from collection:',
      error.message ?? error
    );
    throw error;
  }
}

export async function listCollectionItems(
  collectionId: string
): Promise<HomebrewCollectionItem[]> {
  const { data, error } = await supabase
    .from('homebrew_collection_items')
    .select('*')
    .eq('collection_id', collectionId);

  if (error) {
    console.error('Error listing collection items:', error.message ?? error);
    throw error;
  }

  return (data as HomebrewCollectionItemRow[]).map(mapCollectionItemRow);
}

// =====================================================================================
// Comments
// =====================================================================================

export async function listHomebrewComments(
  homebrewId: string
): Promise<HomebrewComment[]> {
  const { data, error } = await supabase
    .from('homebrew_comments')
    .select('*')
    .eq('homebrew_id', homebrewId)
    .is('deleted_at', null)
    .order('created_at', { ascending: true });

  if (error) {
    console.error('Error listing homebrew comments:', error.message ?? error);
    throw error;
  }

  return (data as HomebrewCommentRow[]).map(mapCommentRow);
}

export async function addHomebrewComment(
  homebrewId: string,
  body: string
): Promise<HomebrewComment> {
  const user = await getAuthenticatedUser();

  const { data, error } = await supabase
    .from('homebrew_comments')
    .insert({
      homebrew_id: homebrewId,
      author_id: user.id,
      body,
    })
    .select()
    .single();

  if (error) {
    console.error('Error adding homebrew comment:', error.message ?? error);
    throw error;
  }

  return mapCommentRow(data as HomebrewCommentRow);
}

export async function deleteHomebrewComment(commentId: string): Promise<void> {
  const { error } = await supabase
    .from('homebrew_comments')
    .delete()
    .eq('id', commentId);

  if (error) {
    console.error('Error deleting homebrew comment:', error.message ?? error);
    throw error;
  }
}
