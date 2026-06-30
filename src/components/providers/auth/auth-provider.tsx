import type { Session, User } from '@supabase/supabase-js';
import {
  type ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';

import { characterQueryKeys, queryClient } from '@/lib/api/query-client';
import {
  signInWithGoogle as authSignInWithGoogle,
  signOut as authSignOut,
  signInWithEmail,
  signUpWithEmail,
} from '@/lib/auth';
import {
  type BackendMode,
  getBackendMode,
  isNetworkFailure,
  refreshBackendMode,
  setBackendModeLocalOnly,
  subscribeBackendMode,
} from '@/lib/connectivity';
import { setActiveLocalUserId } from '@/lib/local-characters/active-user';
import { syncAllPendingCharacters } from '@/lib/local-characters/sync';
import { supabase } from '@/lib/supabase';

import { AuthContext, type AuthState } from './auth-context';

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [backendMode, setBackendMode] = useState<BackendMode>('checking');

  useEffect(() => {
    const unsubscribeMode = subscribeBackendMode(setBackendMode);

    void (async () => {
      await refreshBackendMode();
      try {
        const {
          data: { session: initialSession },
          error,
        } = await supabase.auth.getSession();
        if (error && isNetworkFailure(error)) {
          setBackendModeLocalOnly();
        } else {
          setSession(initialSession);
          setUser(initialSession?.user ?? null);
          setActiveLocalUserId(initialSession?.user?.id ?? null);
        }
      } catch (error) {
        if (isNetworkFailure(error)) {
          setBackendModeLocalOnly();
        }
      } finally {
        setIsLoading(false);
      }
    })();

    const onOnline = () => {
      void refreshBackendMode().then(async mode => {
        if (mode === 'online') {
          await syncAllPendingCharacters();
          void queryClient.invalidateQueries({
            queryKey: characterQueryKeys.all,
          });
        }
      });
    };
    window.addEventListener('online', onOnline);

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, newSession) => {
      const nextUserId = newSession?.user?.id ?? null;
      setActiveLocalUserId(nextUserId);
      setSession(newSession);
      setUser(newSession?.user ?? null);
      setIsLoading(false);

      if (nextUserId && getBackendMode() === 'online') {
        void syncAllPendingCharacters().then(() => {
          void queryClient.invalidateQueries({
            queryKey: characterQueryKeys.all,
          });
        });
      }
    });

    return () => {
      unsubscribeMode();
      subscription.unsubscribe();
      window.removeEventListener('online', onOnline);
    };
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    const { error } = await signInWithEmail(email, password);
    return { error };
  }, []);

  const signUp = useCallback(async (email: string, password: string) => {
    const { error } = await signUpWithEmail(email, password);
    return { error };
  }, []);

  const signInWithGoogle = useCallback(async () => {
    const { error } = await authSignInWithGoogle();
    return { error };
  }, []);

  const signOut = useCallback(async () => {
    setActiveLocalUserId(null);
    const { error } = await authSignOut();
    return { error };
  }, []);

  const value: AuthState = useMemo(
    () => ({
      user,
      session,
      isLoading,
      isAuthenticated: !!user,
      backendMode,
      isLocalOnly: backendMode === 'local-only',
      signIn,
      signUp,
      signInWithGoogle,
      signOut,
    }),
    [
      user,
      session,
      isLoading,
      backendMode,
      signIn,
      signUp,
      signInWithGoogle,
      signOut,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
