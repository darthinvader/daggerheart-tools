export type AuthMode = 'login' | 'signup';

export type PasswordStrength = 'weak' | 'fair' | 'good' | 'strong';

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
  if (lower.includes('weak password')) {
    return 'Password is too weak. Try adding more characters, numbers, or symbols.';
  }
  return message;
}

export function validateEmail(email: string): string | null {
  if (!email.trim()) {
    return 'Email is required';
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return 'Please enter a valid email address';
  }
  return null;
}

export function getPasswordStrength(password: string): PasswordStrength {
  if (password.length < 6) return 'weak';

  let score = 0;
  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[a-z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;

  if (score <= 2) return 'weak';
  if (score <= 4) return 'fair';
  if (score <= 5) return 'good';
  return 'strong';
}

export function getPasswordStrengthLabel(strength: PasswordStrength): string {
  const labels: Record<PasswordStrength, string> = {
    weak: 'Weak',
    fair: 'Fair',
    good: 'Good',
    strong: 'Strong',
  };
  return labels[strength];
}

export function getPasswordStrengthColor(strength: PasswordStrength): string {
  const colors: Record<PasswordStrength, string> = {
    weak: 'bg-destructive',
    fair: 'bg-warning',
    good: 'bg-info',
    strong: 'bg-success',
  };
  return colors[strength];
}

export function validateCredentials(
  _mode: AuthMode,
  email: string,
  password: string
): string | null {
  const emailError = validateEmail(email);
  if (emailError) return emailError;

  if (!password) {
    return 'Password is required';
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
