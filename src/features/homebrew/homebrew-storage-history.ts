/**
 * Homebrew storage — linear revision history.
 *
 * Reads the `homebrew_revisions` table written by the AFTER UPDATE trigger
 * defined in migration 026. Clients cannot write revisions directly.
 */
import { supabase } from '@/lib/supabase';

export interface HomebrewRevision {
  id: string;
  homebrewId: string;
  createdBy: string;
  createdAt: string;
  snapshot: {
    name: string;
    description: string;
    content: Record<string, unknown>;
    tags: string[];
    visibility: string;
  };
  changeSummary: string | null;
}

interface RevisionRow {
  id: string;
  homebrew_id: string;
  created_by: string;
  created_at: string;
  snapshot: {
    name: string;
    description: string;
    content: Record<string, unknown>;
    tags: string[];
    visibility: string;
  };
  change_summary: string | null;
}

function rowToRevision(row: RevisionRow): HomebrewRevision {
  return {
    id: row.id,
    homebrewId: row.homebrew_id,
    createdBy: row.created_by,
    createdAt: row.created_at,
    snapshot: row.snapshot,
    changeSummary: row.change_summary,
  };
}

/**
 * List revision history for a homebrew item, newest first.
 */
export async function listHomebrewRevisions(
  homebrewId: string
): Promise<HomebrewRevision[]> {
  const { data, error } = await supabase
    .from('homebrew_revisions')
    .select('*')
    .eq('homebrew_id', homebrewId)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error listing homebrew revisions:', error.message ?? error);
    throw error;
  }

  return (data ?? []).map(row => rowToRevision(row as RevisionRow));
}
