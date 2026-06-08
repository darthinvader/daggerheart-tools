import { useCallback, useState } from 'react';

import { useAuth } from '@/components/providers';
import { Card, CardContent } from '@/components/ui/card';
import {
  AuthDivider,
  AuthFields,
  AuthFooter,
  AuthHeader,
  AuthMessages,
  AuthSocialButton,
  AuthSubmitButton,
} from './auth-form-parts';
import {
  type AuthMode,
  mapAuthError,
  submitAuthRequest,
  validateCredentials,
} from './auth-form-utils';
import { DevQuickLogin } from './dev-quick-login';

interface AuthFormProps {
  defaultMode?: AuthMode;
  onSuccess?: () => void;
}

export function AuthForm({ defaultMode = 'login', onSuccess }: AuthFormProps) {
  const [mode, setMode] = useState<AuthMode>(defaultMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [emailError, setEmailError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const { signIn, signUp, signInWithGoogle } = useAuth();

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setError(null);
      setMessage(null);
      setEmailError(null);

      const validationError = validateCredentials(mode, email, password);
      if (validationError) {
        // Check if it's an email-specific error
        if (
          validationError.includes('email') ||
          validationError.includes('Email')
        ) {
          setEmailError(validationError);
        } else {
          setError(validationError);
        }
        return;
      }

      setLoading(true);
      try {
        const result = await submitAuthRequest({
          mode,
          email,
          password,
          signIn,
          signUp,
        });
        if (result.error) {
          setError(result.error);
        }
        if (result.message) {
          setMessage(result.message);
        }
        if (result.success) {
          onSuccess?.();
        }
      } catch (err) {
        setError(
          mapAuthError(
            err instanceof Error
              ? err.message
              : 'Something went wrong. Please try again.'
          )
        );
      } finally {
        setLoading(false);
      }
    },
    [email, mode, onSuccess, password, signIn, signUp]
  );

  const handleGoogleSignIn = useCallback(async () => {
    setError(null);
    setLoading(true);
    try {
      const { error: googleError } = await signInWithGoogle();
      if (googleError) {
        setError(mapAuthError(googleError.message));
      }
    } catch (err) {
      setError(
        mapAuthError(
          err instanceof Error
            ? err.message
            : 'Something went wrong. Please try again.'
        )
      );
    } finally {
      setLoading(false);
    }
  }, [signInWithGoogle]);

  const toggleMode = useCallback(() => {
    setMode(mode === 'login' ? 'signup' : 'login');
    setError(null);
    setMessage(null);
    setEmailError(null);
  }, [mode]);

  return (
    <Card className="w-full max-w-md border shadow-lg">
      <AuthHeader mode={mode} />
      <CardContent className="space-y-4">
        <form onSubmit={handleSubmit} className="space-y-4">
          <AuthFields
            mode={mode}
            email={email}
            password={password}
            loading={loading}
            emailError={emailError}
            onEmailChange={setEmail}
            onPasswordChange={setPassword}
          />
          <AuthMessages error={error} message={message} />
          <AuthSubmitButton mode={mode} loading={loading} />
        </form>

        <AuthDivider />
        <AuthSocialButton
          loading={loading}
          onGoogleSignIn={handleGoogleSignIn}
        />
        <DevQuickLogin onSuccess={onSuccess} />
      </CardContent>
      <AuthFooter mode={mode} loading={loading} onToggleMode={toggleMode} />
    </Card>
  );
}
