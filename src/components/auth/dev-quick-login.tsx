import { FlaskConical } from 'lucide-react';
import { useCallback, useState } from 'react';

import { useAuth } from '@/components/providers';
import { Button } from '@/components/ui/button';
import { getDevAuthCredentials } from '@/lib/dev-auth-config';

import { mapAuthError } from './auth-form-utils';

interface DevQuickLoginProps {
  onSuccess?: () => void;
}

export function DevQuickLogin({ onSuccess }: DevQuickLoginProps) {
  const credentials = getDevAuthCredentials();
  const { signIn } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleDevLogin = useCallback(async () => {
    if (!credentials) return;
    setLoading(true);
    setError(null);
    try {
      const { error: signInError } = await signIn(
        credentials.email,
        credentials.password
      );
      if (signInError) {
        setError(mapAuthError(signInError.message));
        return;
      }
      onSuccess?.();
    } catch (err) {
      setError(
        mapAuthError(err instanceof Error ? err.message : 'Dev login failed')
      );
    } finally {
      setLoading(false);
    }
  }, [credentials, onSuccess, signIn]);

  if (!credentials) return null;

  return (
    <div className="border-border/60 bg-muted/30 space-y-2 rounded-lg border border-dashed p-3">
      <div className="flex items-center gap-2 text-xs font-medium">
        <FlaskConical className="text-primary size-3.5" />
        <span>Development login</span>
      </div>
      <p className="text-muted-foreground text-[11px] leading-relaxed">
        One-click sign-in as{' '}
        <span className="font-mono">{credentials.email}</span>. Run{' '}
        <span className="font-mono">pnpm dev:auth:seed</span> if the account
        does not exist yet.
      </p>
      {error ? (
        <p className="text-destructive text-xs" role="alert">
          {error}
        </p>
      ) : null}
      <Button
        type="button"
        variant="secondary"
        size="sm"
        className="h-8 w-full text-xs"
        disabled={loading}
        onClick={handleDevLogin}
      >
        {loading ? 'Signing in…' : 'Dev quick login'}
      </Button>
    </div>
  );
}
