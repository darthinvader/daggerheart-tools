/** Dev-only credentials for one-click login (never set in production). */

export interface DevAuthCredentials {
  email: string;
  password: string;
}

export function getDevAuthCredentials(): DevAuthCredentials | null {
  if (process.env.NODE_ENV === 'production') return null;

  const email = process.env.NEXT_PUBLIC_DEV_AUTH_EMAIL?.trim();
  const password = process.env.NEXT_PUBLIC_DEV_AUTH_PASSWORD;

  if (!email || !password) return null;
  return { email, password };
}

export function isDevAuthEnabled(): boolean {
  return getDevAuthCredentials() !== null;
}
