export type AuthMode = 'login' | 'signup';

/**
 * Map technical/auth error messages to user-friendly text.
 */
export function mapAuthError(message: string): string {
  const lower = message.toLowerCase();
  if (lower.includes('failed to fetch') || lower.includes('network')) {
    return 'Unable to connect. Please check your internet connection and try again.';
  }
  if (lower.includes('invalid login credentials')) {
    return 'Invalid email or password. Please try again.';
  }
  if (lower.includes('email not confirmed')) {
    return 'Please confirm your email address before signing in.';
  }
  if (
    lower.includes('user already registered') ||
    lower.includes('already exists')
  ) {
    return 'An account with this email already exists.';
  }
  if (lower.includes('rate limit')) {
    return 'Too many attempts. Please wait a moment and try again.';
  }
  return message;
}

export function validateCredentials(
  mode: AuthMode,
  password: string,
  confirmPassword: string
): string | null {
  if (mode === 'signup' && password !== confirmPassword) {
    return 'Passwords do not match';
  }
  if (password.length < 6) {
    return 'Password must be at least 6 characters';
  }
  return null;
}

export async function submitAuthRequest({
  mode,
  email,
  password,
  signIn,
  signUp,
}: {
  mode: AuthMode;
  email: string;
  password: string;
  signIn: (email: string, password: string) => Promise<{ error: Error | null }>;
  signUp: (email: string, password: string) => Promise<{ error: Error | null }>;
}): Promise<{ error?: string; message?: string; success?: boolean }> {
  if (mode === 'login') {
    const { error } = await signIn(email, password);
    return error ? { error: mapAuthError(error.message) } : { success: true };
  }

  const { error } = await signUp(email, password);
  return error
    ? { error: mapAuthError(error.message) }
    : { message: 'Check your email for a confirmation link!' };
}
