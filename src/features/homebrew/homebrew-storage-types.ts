/**
 * Homebrew storage — shared types.
 *
 * List/filter options, list result, and create input used across the CRUD,
 * listing, and linking modules.
 */
import type {
  HomebrewContent,
  HomebrewContentType,
  HomebrewVisibility,
} from '@/lib/schemas/homebrew';

export interface ListHomebrewOptions {
  /** Filter by content type */
  contentType?: HomebrewContentType;
  /** Filter by visibility */
  visibility?: HomebrewVisibility;
  /** Filter by campaign ID */
  campaignId?: string;
  /** Search by name */
  search?: string;
  /** Filter by tags */
  tags?: string[];
  /** Sort field */
  sortBy?:
    | 'name'
    | 'created_at'
    | 'updated_at'
    | 'fork_count'
    | 'view_count'
    | 'star_count';
  /** Sort direction */
  sortOrder?: 'asc' | 'desc';
  /** Pagination limit */
  limit?: number;
  /** Pagination offset */
  offset?: number;
}

export interface HomebrewListResult {
  items: HomebrewContent[];
  total: number;
  hasMore: boolean;
}

export interface CreateHomebrewContentInput {
  contentType: HomebrewContentType;
  content: HomebrewContent['content'];
  name: string;
  description?: string;
  visibility?: HomebrewVisibility;
  tags?: string[];
  campaignLinks?: string[];
  forkedFrom?: string | null;
}
