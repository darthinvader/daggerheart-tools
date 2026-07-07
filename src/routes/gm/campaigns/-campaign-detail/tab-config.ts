/**
 * Campaign detail route — tab configuration.
 *
 * `validTabs` drives both the route's `validateSearch` schema and the tab bar
 * render order. `TabValue` is the shared string-union used across the route,
 * the detail-state hook, and the tabs component.
 */
export const validTabs = [
  'overview',
  'world',
  'mechanics',
  'sessions',
  'characters',
  'locations',
  'quests',
  'organizations',
  'session-zero',
  'gm-tools',
  'homebrew',
  'beast-feast',
  'calendar',
  'shop',
  'players',
] as const;

export type TabValue = (typeof validTabs)[number];
