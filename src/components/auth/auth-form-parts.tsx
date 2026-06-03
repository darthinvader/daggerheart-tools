import { AlertTriangle, CheckCircle2, Eye, EyeOff, Mail } from 'lucide-react';
import { useId, useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

import type { AuthMode } from './auth-form-utils';
import {
  getPasswordStrength,
  getPasswordStrengthColor,
  getPasswordStrengthLabel,
} from './auth-form-utils';

// ─────────────────────────────────────────────────────────────────────────────
// AuthHeader
// ─────────────────────────────────────────────────────────────────────────────

export function AuthHeader({ mode }: { mode: AuthMode }) {
  return (
    <CardHeader className="space-y-2 text-center">
      <div className="bg-primary/10 mx-auto mb-2 flex size-12 items-center justify-center rounded-xl">
        <Mail className="text-primary size-6" />
      </div>
      <CardTitle className="text-2xl font-bold tracking-tight">
        {mode === 'login' ? 'Welcome Back' : 'Create Account'}
      </CardTitle>
      <CardDescription className="text-muted-foreground text-sm">
        {mode === 'login'
          ? 'Sign in to access your characters and campaigns'
          : 'Join thousands of players and GMs using Daggerheart Tools'}
      </CardDescription>
    </CardHeader>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// PasswordStrengthBar
// ─────────────────────────────────────────────────────────────────────────────

function PasswordStrengthBar({ password }: { password: string }) {
  if (!password) return null;

  const strength = getPasswordStrength(password);
  const label = getPasswordStrengthLabel(strength);
  const colorClass = getPasswordStrengthColor(strength);

  const segmentCount =
    strength === 'weak'
      ? 1
      : strength === 'fair'
        ? 2
        : strength === 'good'
          ? 3
          : 4;

  return (
    <div className="space-y-1.5" aria-live="polite">
      <div className="flex gap-1">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className={cn(
              'h-1 flex-1 rounded-full transition-colors duration-300',
              i < segmentCount ? colorClass : 'bg-muted'
            )}
          />
        ))}
      </div>
      <p
        className={cn(
          'text-xs font-medium',
          strength === 'weak'
            ? 'text-destructive'
            : strength === 'fair'
              ? 'text-warning'
              : strength === 'good'
                ? 'text-info'
                : 'text-success'
        )}
      >
        {label}
      </p>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// AuthFields
// ─────────────────────────────────────────────────────────────────────────────

export function AuthFields({
  mode,
  email,
  password,
  loading,
  emailError,
  onEmailChange,
  onPasswordChange,
}: {
  mode: AuthMode;
  email: string;
  password: string;
  loading: boolean;
  emailError: string | null;
  onEmailChange: (value: string) => void;
  onPasswordChange: (value: string) => void;
}) {
  const [showPassword, setShowPassword] = useState(false);
  const emailId = useId();
  const passwordId = useId();
  const errorId = useId();

  return (
    <div className="space-y-4">
      {/* Email */}
      <div className="space-y-2">
        <Label htmlFor={emailId} required>
          Email
        </Label>
        <Input
          id={emailId}
          type="email"
          inputMode="email"
          autoComplete="email"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          placeholder="you@example.com"
          value={email}
          onChange={e => onEmailChange(e.target.value)}
          disabled={loading}
          aria-invalid={emailError ? 'true' : undefined}
          aria-describedby={emailError ? errorId : undefined}
          className={cn(emailError && 'border-destructive')}
        />
        {emailError && (
          <p
            id={errorId}
            className="text-destructive flex items-center gap-1 text-xs"
          >
            <AlertTriangle className="size-3" aria-hidden="true" />
            {emailError}
          </p>
        )}
      </div>

      {/* Password */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label htmlFor={passwordId} required>
            Password
          </Label>
          {mode === 'login' && (
            <button
              type="button"
              className="text-primary hover:text-primary/80 text-xs font-medium transition-colors"
              onClick={() => {
                // Will be handled by parent via alert or modal
                // For now, this is a placeholder that shows a helpful message
                alert(
                  'Password reset: Please contact support or check your email for reset instructions.'
                );
              }}
            >
              Forgot password?
            </button>
          )}
        </div>
        <div className="relative">
          <Input
            id={passwordId}
            type={showPassword ? 'text' : 'password'}
            autoComplete={
              mode === 'login' ? 'current-password' : 'new-password'
            }
            placeholder="Enter your password"
            value={password}
            onChange={e => onPasswordChange(e.target.value)}
            disabled={loading}
            minLength={6}
            className="pr-10"
          />
          <button
            type="button"
            onClick={() => setShowPassword(v => !v)}
            className="text-muted-foreground hover:text-foreground absolute top-1/2 right-3 -translate-y-1/2 transition-colors"
            tabIndex={-1}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? (
              <EyeOff className="size-4" aria-hidden="true" />
            ) : (
              <Eye className="size-4" aria-hidden="true" />
            )}
          </button>
        </div>
        {mode === 'signup' && <PasswordStrengthBar password={password} />}
        {mode === 'signup' && (
          <p className="text-muted-foreground text-xs">
            Must be at least 6 characters. Longer is better.
          </p>
        )}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// AuthMessages
// ─────────────────────────────────────────────────────────────────────────────

export function AuthMessages({
  error,
  message,
}: {
  error: string | null;
  message: string | null;
}) {
  if (!error && !message) return null;

  return (
    <div className="space-y-2" aria-live="polite">
      {error && (
        <div
          role="alert"
          className="border-destructive/20 bg-destructive/5 flex items-start gap-2 rounded-lg border px-3 py-2 text-sm"
        >
          <AlertTriangle
            className="text-destructive mt-0.5 size-4 shrink-0"
            aria-hidden="true"
          />
          <span className="text-destructive">{error}</span>
        </div>
      )}
      {message && (
        <div
          role="status"
          className="border-success/20 bg-success/5 flex items-start gap-2 rounded-lg border px-3 py-2 text-sm"
        >
          <CheckCircle2
            className="text-success mt-0.5 size-4 shrink-0"
            aria-hidden="true"
          />
          <span className="text-success">{message}</span>
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// AuthSubmitButton
// ─────────────────────────────────────────────────────────────────────────────

export function AuthSubmitButton({
  mode,
  loading,
}: {
  mode: AuthMode;
  loading: boolean;
}) {
  return (
    <Button
      type="submit"
      className="w-full"
      disabled={loading}
      isLoading={loading}
      loadingText={mode === 'login' ? 'Signing in...' : 'Creating account...'}
    >
      {mode === 'login' ? 'Sign In' : 'Create Account'}
    </Button>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// AuthDivider
// ─────────────────────────────────────────────────────────────────────────────

export function AuthDivider() {
  return (
    <div className="relative my-5">
      <div className="absolute inset-0 flex items-center">
        <span className="border-border w-full border-t" />
      </div>
      <div className="relative flex justify-center text-xs uppercase">
        <span className="bg-card text-muted-foreground px-3">
          Or continue with
        </span>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// AuthSocialButton
// ─────────────────────────────────────────────────────────────────────────────

export function AuthSocialButton({
  loading,
  onGoogleSignIn,
}: {
  loading: boolean;
  onGoogleSignIn: () => void;
}) {
  return (
    <Button
      type="button"
      variant="outline"
      className="w-full gap-2"
      onClick={onGoogleSignIn}
      disabled={loading}
    >
      <GoogleIcon className="size-4" />
      <span>Continue with Google</span>
    </Button>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// AuthFooter
// ─────────────────────────────────────────────────────────────────────────────

export function AuthFooter({
  mode,
  loading,
  onToggleMode,
}: {
  mode: AuthMode;
  loading: boolean;
  onToggleMode: () => void;
}) {
  return (
    <CardFooter className="justify-center pt-2 pb-6">
      <p className="text-muted-foreground text-sm">
        {mode === 'login'
          ? "Don't have an account? "
          : 'Already have an account? '}
        <button
          type="button"
          onClick={onToggleMode}
          className="text-primary hover:text-primary/80 inline-flex items-center font-semibold transition-colors"
          disabled={loading}
        >
          {mode === 'login' ? 'Sign up' : 'Sign in'}
        </button>
      </p>
    </CardFooter>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// GoogleIcon
// ─────────────────────────────────────────────────────────────────────────────

export function GoogleIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}
