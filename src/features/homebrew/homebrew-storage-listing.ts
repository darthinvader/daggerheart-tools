/**
 * Homebrew storage — list & stats operations.
 *
 * List my / starred / public / campaign / deleted content, batch fetch, the
 * character-building aggregate query, and per-user stats.
 */
import {
  type HomebrewContent,
  type HomebrewContentRow,
  type HomebrewContentType,
  rowToHomebrewContent,
} from '@/lib/schemas/homebrew';
import { supabase } from '@/lib/supabase';

import type {
  HomebrewListResult,
  ListHomebrewOptions,
} from './homebrew-storage-types';

export async function listMyHomebrewContent(
  options: ListHomebrewOptions = {}
): Promise<HomebrewListResult> {
  const {
    contentType,
    search,
    tags,
    sortBy = 'updated_at',
    sortOrder = 'desc',
    limit = 50,
    offset = 0,
  } = options;

  let query = supabase
    .from('homebrew_content')
    .select('*', { count: 'exact' })
    .is('deleted_at', null)
    .order(sortBy, { ascending: sortOrder === 'asc' })
    .range(offset, offset + limit - 1);

  // Owner filter is handled by RLS, but we need to match our own content
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (user) {
    query = query.eq('owner_id', user.id);
  }

  if (contentType) {
    query = query.eq('content_type', contentType);
  }

  if (search) {
    query = query.ilike('name', `%${search}%`);
  }

  if (tags && tags.length > 0) {
    query = query.contains('tags', tags);
  }

  const { data, error, count } = await query;

  if (error) {
    console.error('Error listing my homebrew content:', error.message ?? error);
    throw error;
  }

  const items = (data as HomebrewContentRow[]).map(rowToHomebrewContent);
  const total = count ?? 0;

  return {
    items,
    total,
    hasMore: offset + items.length < total,
  };
}

export async function listStarredHomebrewContent(): Promise<HomebrewListResult> {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return { items: [], total: 0, hasMore: false };
  }

  const { data, error } = await supabase
    .from('homebrew_stars')
    .select('homebrew_content(*)')
    .eq('user_id', user.id)
    .returns<Array<{ homebrew_content: HomebrewContentRow | null }>>();

  if (error) {
    console.error(
      'Error listing starred homebrew content:',
      error.message ?? error
    );
    throw error;
  }

  const rows = data ?? [];
  const items = rows
    .map(row => row.homebrew_content)
    .filter((row): row is HomebrewContentRow => row !== null)
    .map(rowToHomebrewContent);

  return {
    items,
    total: items.length,
    hasMore: false,
  };
}

export async function listPublicHomebrewContent(
  options: ListHomebrewOptions = {}
): Promise<HomebrewListResult> {
  const {
    contentType,
    search,
    tags,
    sortBy = 'fork_count',
    sortOrder = 'desc',
    limit = 50,
    offset = 0,
  } = options;

  let query = supabase
    .from('homebrew_content')
    .select('*', { count: 'exact' })
    .eq('visibility', 'public')
    .is('deleted_at', null)
    .order(sortBy, { ascending: sortOrder === 'asc' })
    .range(offset, offset + limit - 1);

  if (contentType) {
    query = query.eq('content_type', contentType);
  }

  if (search) {
    query = query.ilike('name', `%${search}%`);
  }

  if (tags && tags.length > 0) {
    query = query.contains('tags', tags);
  }

  const { data, error, count } = await query;

  if (error) {
    console.error(
      'Error listing public homebrew content:',
      error.message ?? error
    );
    throw error;
  }

  const items = (data as HomebrewContentRow[]).map(rowToHomebrewContent);
  const total = count ?? 0;

  return {
    items,
    total,
    hasMore: offset + items.length < total,
  };
}

export async function listCampaignHomebrewContent(
  campaignId: string,
  options: ListHomebrewOptions = {}
): Promise<HomebrewListResult> {
  const {
    contentType,
    search,
    tags,
    sortBy = 'name',
    sortOrder = 'asc',
    limit = 50,
    offset = 0,
  } = options;

  // Use the RPC function for proper access control
  const { data, error } = await supabase.rpc('get_campaign_homebrew', {
    p_campaign_id: campaignId,
  });

  if (error) {
    console.error(
      'Error listing campaign homebrew content:',
      error.message ?? error
    );
    throw error;
  }

  let items = (data as HomebrewContentRow[]).map(rowToHomebrewContent);

  if (contentType) {
    items = items.filter(item => item.contentType === contentType);
  }

  if (search) {
    const searchLower = search.toLowerCase();
    items = items.filter(item => item.name.toLowerCase().includes(searchLower));
  }

  if (tags && tags.length > 0) {
    items = items.filter(item => tags.every(tag => item.tags.includes(tag)));
  }

  items = [...items].sort((a, b) => {
    const aVal = a[sortBy as keyof HomebrewContent];
    const bVal = b[sortBy as keyof HomebrewContent];
    if (typeof aVal === 'string' && typeof bVal === 'string') {
      return sortOrder === 'asc'
        ? aVal.localeCompare(bVal)
        : bVal.localeCompare(aVal);
    }
    if (typeof aVal === 'number' && typeof bVal === 'number') {
      return sortOrder === 'asc' ? aVal - bVal : bVal - aVal;
    }
    return 0;
  });

  const total = items.length;
  const paginatedItems = items.slice(offset, offset + limit);

  return {
    items: paginatedItems,
    total,
    hasMore: offset + paginatedItems.length < total,
  };
}

export async function getHomebrewContentBatch(
  ids: string[]
): Promise<HomebrewContent[]> {
  if (ids.length === 0) return [];

  const { data, error } = await supabase
    .from('homebrew_content')
    .select('*')
    .in('id', ids)
    .is('deleted_at', null);

  if (error) {
    console.error(
      'Error getting homebrew content batch:',
      error.message ?? error
    );
    throw error;
  }

  return (data as HomebrewContentRow[]).map(rowToHomebrewContent);
}

export async function getHomebrewForCharacter(
  contentType: HomebrewContentType,
  campaignId?: string
): Promise<HomebrewContent[]> {
  const results: HomebrewContent[] = [];

  const myContent = await listMyHomebrewContent({
    contentType,
    limit: 100,
  });
  results.push(...myContent.items);

  if (campaignId) {
    const campaignContent = await listCampaignHomebrewContent(campaignId, {
      contentType,
      limit: 100,
    });

    // Deduplicate (user might own content that's also linked to campaign)
    const existingIds = new Set(results.map(r => r.id));
    for (const item of campaignContent.items) {
      if (!existingIds.has(item.id)) {
        results.push(item);
      }
    }
  }

  return results;
}

export async function getMyHomebrewStats(): Promise<{
  total: number;
  byType: Record<HomebrewContentType, number>;
  public: number;
  forked: number;
  totalForks: number;
  totalViews: number;
  totalCampaignLinks: number;
}> {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return {
      total: 0,
      byType: {} as Record<HomebrewContentType, number>,
      public: 0,
      forked: 0,
      totalForks: 0,
      totalViews: 0,
      totalCampaignLinks: 0,
    };
  }

  const { data, error } = await supabase
    .from('homebrew_content')
    .select(
      'content_type, visibility, forked_from, fork_count, view_count, campaign_links'
    )
    .eq('owner_id', user.id)
    .is('deleted_at', null);

  if (error) {
    console.error('Error getting homebrew stats:', error.message ?? error);
    throw error;
  }

  const stats = {
    total: data.length,
    byType: {} as Record<HomebrewContentType, number>,
    public: 0,
    forked: 0,
    totalForks: 0,
    totalViews: 0,
    totalCampaignLinks: 0,
  };

  for (const row of data) {
    const type = row.content_type as HomebrewContentType;
    stats.byType[type] = (stats.byType[type] || 0) + 1;
    if (row.visibility === 'public') stats.public++;
    if (row.forked_from) stats.forked++;
    stats.totalForks += row.fork_count;
    stats.totalViews += row.view_count;
    stats.totalCampaignLinks +=
      (row.campaign_links as string[] | null)?.length ?? 0;
  }

  return stats;
}
