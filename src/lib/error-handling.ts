/**
 * Centralized error handling utilities.
 * Provides consistent toast error messages and error extraction.
 */
import { toast } from 'sonner';

/**
 * Extract a human-readable message from an error value.
 */
export function getErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  if (typeof error === 'string') return error;
  if (
    error &&
    typeof error === 'object' &&
    'message' in error &&
    typeof error.message === 'string'
  ) {
    return error.message;
  }
  return 'An unexpected error occurred';
}

/**
 * Log an error to console and optionally show a toast.
 * Use this as the standard error handler across the app.
 */
export function handleError(
  error: unknown,
  context: string,
  options?: { silent?: boolean; toastMessage?: string }
): void {
  const message = getErrorMessage(error);
  console.error(`[${context}]`, message, error);

  if (!options?.silent) {
    toast.error(options?.toastMessage ?? `Failed: ${message}`);
  }
}

/**
 * Standard mutation onError handler factory.
 * Returns a function suitable for use in TanStack Query mutation onError callbacks.
 */
export function mutationErrorHandler(context: string, toastMessage?: string) {
  return (error: unknown) => {
    handleError(error, context, { toastMessage });
  };
}
