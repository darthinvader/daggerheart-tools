import type { AuthError, User } from '@supabase/supabase-js';
import { redirect } from '@tanstack/react-router';

import {
  getBackendMode,
  isNetworkFailure,
  refreshBackendMode,
  setBackendModeLocalOnly,
} from './connectivity';
import { supabase } from './supabase';

export interface AuthResult {
  user: User | null;
  error: AuthError | null;
}

/**
 * Sign up with email and password
 */
export async function signUpWithEmail(
  email: string,
  password: string
): Promise<AuthResult> {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
  });
  return { user: data.user, error };
}

/**
 * Sign in with email and password
 */
export async function signInWithEmail(
  email: string,
  password: string
): Promise<AuthResult> {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });
  return { user: data.user, error };
}

/**
 * Sign in with Google OAuth
 * Redirects to Google for authentication
 */
export async function signInWithGoogle(): Promise<{ error: AuthError | null }> {
  const { error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: `${window.location.origin}/`,
    },
  });
  return { error };
}

/**
 * Sign out the current user
 */
export async function signOut(): Promise<{ error: AuthError | null }> {
  const { error } = await supabase.auth.signOut();
  return { error };
}

/**
 * Get the current user
 */
async function getUser(): Promise<AuthResult> {
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();
  return { user, error };
}

/**
 * Gets the currently authenticated user or throws an error.
 * Use in storage/API functions that require authentication.
 */
export async function getAuthenticatedUser(): Promise<User> {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');
  return user;
}

/**
 * Route guard helper — throws a redirect to /login if user is not authenticated.
 * Use in TanStack Router `beforeLoad` hooks. When the backend is unreachable,
 * falls back to local-only mode and lets pages gate themselves.
 */
export async function requireAuth(): Promise<User | null> {
  if (getBackendMode() === 'local-only') return null;
  const { user, error } = await getUser();
  if (user) return user;
  if (isNetworkFailure(error)) {
    setBackendModeLocalOnly();
    return null;
  }
  // No session: allow through only when the backend is unreachable.
  if ((await refreshBackendMode()) === 'local-only') return null;
  throw redirect({ to: '/login' });
}
