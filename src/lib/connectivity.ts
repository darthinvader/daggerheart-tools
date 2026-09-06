/** Network reachability, backend mode, and Supabase error helpers. */

export type BackendMode = 'checking' | 'online' | 'local-only';

let mode: BackendMode = 'checking';
const listeners = new Set<(next: BackendMode) => void>();

function emit(next: BackendMode) {
  if (mode === next) return;
  mode = next;
  for (const listener of listeners) {
    listener(next);
  }
}

function startAuthAutoRefresh(): void {
  if (typeof window === 'undefined') return;
  void import('@/lib/supabase').then(({ supabase }) => {
    void supabase.auth.startAutoRefresh();
  });
}

export function getBackendMode(): BackendMode {
  return mode;
}

export function isLocalOnlyMode(): boolean {
  return mode === 'local-only';
}

export function setBackendModeLocalOnly(): void {
  if (mode === 'local-only') return;
  emit('local-only');
  if (typeof window !== 'undefined') {
    void import('@/lib/supabase').then(({ supabase }) => {
      void supabase.auth.stopAutoRefresh();
    });
  }
}

export function subscribeBackendMode(
  listener: (next: BackendMode) => void
): () => void {
  listeners.add(listener);
  listener(mode);
  return () => listeners.delete(listener);
}

const PROBE_MS = 5000;

/** True when a fetch / Supabase call failed because the network is unreachable. */
export function isNetworkFailure(error: unknown): boolean {
  if (!error) return false;

  if (typeof error === 'object' && error !== null) {
    const record = error as Record<string, unknown>;
    const name = typeof record.name === 'string' ? record.name : '';
    if (name === 'AuthRetryableFetchError' || name === 'AbortError') {
      return true;
    }
  }

  const message =
    error instanceof Error
      ? error.message
      : typeof error === 'string'
        ? error
        : String(error);

  return /network|failed to fetch|networkerror|authretryablefetch|load failed|econnrefused|enotfound|etimedout|abort/i.test(
    message
  );
}

/** PostgREST / Supabase row-not-found (0 rows for .single()). */
export function isSupabaseNotFoundError(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false;
  const record = error as Record<string, unknown>;
  if (record.code === 'PGRST116') return true;
  const message = error instanceof Error ? error.message : String(error);
  if (getSupabaseMissingColumnError(error)) return false;
  return /0 rows|not found/i.test(message);
}

const MISSING_COLUMN_RE =
  /Could not find the '([a-z_][a-z0-9_]*)' column of '([a-z_][a-z0-9_]*)'/i;

/** PostgREST schema-cache error when a column is not on the remote table. */
export function getSupabaseMissingColumnError(error: unknown): {
  column: string;
  table: string;
} | null {
  if (!error || typeof error !== 'object') return null;
  const message =
    'message' in error && typeof error.message === 'string'
      ? error.message
      : error instanceof Error
        ? error.message
        : String(error);
  const match = MISSING_COLUMN_RE.exec(message);
  if (!match) return null;
  return { column: match[1], table: match[2] };
}

export function isSupabaseMissingColumnError(
  error: unknown,
  column?: string,
  table?: string
): boolean {
  const parsed = getSupabaseMissingColumnError(error);
  if (!parsed) return false;
  if (column && parsed.column !== column) return false;
  if (table && parsed.table !== table) return false;
  return true;
}

async function probeBackendReachable(): Promise<boolean> {
  if (typeof window !== 'undefined' && !navigator.onLine) {
    return false;
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!supabaseUrl) return false;

  // no-cors: we only need "did the host answer", not the response body.
  // An opaque response means reachable; a rejection means it is not.
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), PROBE_MS);
    try {
      await fetch(`${supabaseUrl}/auth/v1/health`, {
        method: 'GET',
        mode: 'no-cors',
        signal: controller.signal,
      });
    } finally {
      clearTimeout(timer);
    }
    return true;
  } catch (error) {
    return !isNetworkFailure(error);
  }
}

export async function refreshBackendMode(): Promise<BackendMode> {
  const reachable = await probeBackendReachable();
  if (reachable) {
    if (mode !== 'online') {
      emit('online');
      startAuthAutoRefresh();
    }
    return 'online';
  }
  setBackendModeLocalOnly();
  return 'local-only';
}
