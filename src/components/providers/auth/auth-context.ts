import type { Session, User } from '@supabase/supabase-js';
import { createContext, useContext } from 'react';

export interface AuthState {
  user: User | null;
  session: Session | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  signIn: (email: string, password: string) => Promise<{ error: Error | null }>;
  signUp: (email: string, password: string) => Promise<{ error: Error | null }>;
  signInWithGoogle: () => Promise<{ error: Error | null }>;
  signOut: () => Promise<{ error: Error | null }>;
}

export const AuthContext = createContext<AuthState | null>(null);

export function useAuth(): AuthState {
  const context = useContext(AuthContext);
  if (!context) {
    // Safe fallback for environments without AuthProvider (e.g., visual QA)
    return {
      user: null,
      session: null,
      isLoading: false,
      isAuthenticated: false,
      signIn: async () => ({ error: new Error('No auth provider') }),
      signUp: async () => ({ error: new Error('No auth provider') }),
      signInWithGoogle: async () => ({ error: new Error('No auth provider') }),
      signOut: async () => ({ error: new Error('No auth provider') }),
    };
  }
  return context;
}
