/**
 * String utility functions shared across the app.
 */

/**
 * Extract initials from a name for avatar display.
 * Returns at most 2 characters, uppercased.
 */
export function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(part => part.charAt(0))
    .join('')
    .toUpperCase();
}
