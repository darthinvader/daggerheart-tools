/**
 * Safe localStorage read with Zod schema validation.
 * Returns parsed value or fallback on any error (missing, corrupt, invalid).
 */
import { z, type ZodSchema } from 'zod';

/**
 * Read and validate a localStorage value against a Zod schema.
 * Falls back to the provided default value on any error.
 */
export function safeStorageGet<T>(
  key: string,
  schema: ZodSchema<T>,
  fallback: T
): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    const parsed = JSON.parse(raw);
    const result = schema.safeParse(parsed);
    return result.success ? result.data : fallback;
  } catch {
    return fallback;
  }
}

/**
 * Generic schema for a stored value that could be any JSON.
 * Use for migration/validation of legacy data.
 */
export const anyJsonSchema = z.unknown() as ZodSchema<unknown>;

/**
 * Safe localStorage write with JSON serialization.
 * Silently ignores write errors (quota exceeded, etc.).
 */
export function safeStorageSet(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage quota exceeded or disabled — silently fail
  }
}

/**
 * Safe localStorage remove. Silently ignores errors.
 */
export function safeStorageRemove(key: string): void {
  try {
    localStorage.removeItem(key);
  } catch {
    // Silently fail
  }
}
