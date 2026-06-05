/**
 * Safe localStorage read with Zod schema validation.
 * Returns parsed value or fallback on any error (missing, corrupt, invalid, SSR).
 */
import { z, type ZodSchema } from 'zod';

import { browserStorage } from '@/lib/ssr-safe';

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
    const raw = browserStorage.getItem(key);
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
 */
export const anyJsonSchema = z.unknown() as ZodSchema<unknown>;

/**
 * Safe localStorage write with JSON serialization.
 * Silently ignores write errors (quota exceeded, SSR, etc.).
 */
export function safeStorageSet(key: string, value: unknown): void {
  try {
    browserStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage quota exceeded or disabled — silently fail
  }
}

/**
 * Safe localStorage remove. Silently ignores errors.
 */
export function safeStorageRemove(key: string): void {
  try {
    browserStorage.removeItem(key);
  } catch {
    // Silently fail
  }
}
