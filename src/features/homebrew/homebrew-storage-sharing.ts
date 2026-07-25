/**
 * Homebrew storage — sharing & co-authoring.
 *
 * Backed by `homebrew_collaborators` (migration 025) and the sharing RPCs.
 * Owners invite by email; viewers get read access, editors become co-authors.
 */
import { getAuthenticatedUser } from '@/lib/auth';
import type {
  HomebrewCollaborator,
  HomebrewCollaboratorRole,
  HomebrewContentRow,
  SharedWithMeEntry,
} from '@/lib/schemas/homebrew';
import { rowToHomebrewContent } from '@/lib/schemas/homebrew';
import { supabase } from '@/lib/supabase';

interface CollaboratorRow {
  id: string;
  homebrew_id: string;
  user_id: string;
  role: HomebrewCollaboratorRole;
  email: string;
  display_name: string | null;
  invited_by: string;
  created_at: string;
}

function rowToCollaborator(row: CollaboratorRow): HomebrewCollaborator {
  return {
    id: row.id,
    homebrewId: row.homebrew_id,
    userId: row.user_id,
    role: row.role,
    email: row.email,
    displayName: row.display_name,
    invitedBy: row.invited_by,
    createdAt: row.created_at,
  };
}

/** List collaborators on a piece of content (owner view). */
export async function listHomebrewCollaborators(
  homebrewId: string
): Promise<HomebrewCollaborator[]> {
  const { data, error } = await supabase
    .from('homebrew_collaborators')
    .select('*')
    .eq('homebrew_id', homebrewId)
    .order('created_at', { ascending: true });

  if (error) {
    console.error('Error listing homebrew collaborators:', error);
    throw error;
  }
  return (data as CollaboratorRow[]).map(rowToCollaborator);
}

/** Invite (or re-role) a collaborator by email. Owner only. */
export async function addHomebrewCollaborator(
  homebrewId: string,
  email: string,
  role: HomebrewCollaboratorRole
): Promise<HomebrewCollaborator> {
  await getAuthenticatedUser();
  const { data, error } = await supabase.rpc('add_homebrew_collaborator', {
    p_homebrew_id: homebrewId,
    p_email: email,
    p_role: role,
  });

  if (error) {
    console.error('Error adding homebrew collaborator:', error);
    throw new Error(friendlySharingError(error.message));
  }
  return rowToCollaborator(data as CollaboratorRow);
}

/** Remove a collaborator (owner) or leave a share (self). */
export async function removeHomebrewCollaborator(
  homebrewId: string,
  userId: string
): Promise<void> {
  await getAuthenticatedUser();
  const { error } = await supabase.rpc('remove_homebrew_collaborator', {
    p_homebrew_id: homebrewId,
    p_user_id: userId,
  });

  if (error) {
    console.error('Error removing homebrew collaborator:', error);
    throw new Error(friendlySharingError(error.message));
  }
}

/** Content shared with the current user, newest shares first. */
export async function listSharedWithMe(): Promise<SharedWithMeEntry[]> {
  const user = await getAuthenticatedUser();
  const { data, error } = await supabase
    .from('homebrew_collaborators')
    .select('role, homebrew_content(*)')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error listing shared homebrew content:', error);
    throw error;
  }

  return (data ?? [])
    .map(row => {
      // PostgREST types embeds as arrays; many-to-one arrives as an object.
      const embedded = Array.isArray(row.homebrew_content)
        ? (row.homebrew_content[0] as HomebrewContentRow | undefined)
        : (row.homebrew_content as HomebrewContentRow | null);
      if (!embedded) return null;
      return {
        role: row.role as HomebrewCollaboratorRole,
        content: rowToHomebrewContent(embedded),
      };
    })
    .filter((entry): entry is SharedWithMeEntry => entry !== null);
}

function friendlySharingError(message: string): string {
  if (message.includes('user_not_found')) {
    return 'No account found with that email.';
  }
  if (message.includes('cannot_share_with_yourself')) {
    return 'You already own this — no need to share it with yourself.';
  }
  if (message.includes('not_found_or_not_owner')) {
    return 'Only the owner can manage sharing.';
  }
  if (message.includes('invalid_role')) {
    return 'Role must be viewer or editor.';
  }
  return message;
}
