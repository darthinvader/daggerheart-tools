/**
 * String utility functions shared across the app.
 */

/**
 * Extract initials from a name for avatar display.
 * Single-word names use the first two characters; multi-word names use
 * first + last word initials.
 */
export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}
