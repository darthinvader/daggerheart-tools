/**
 * Shared campaign status color and icon configuration.
 * Single source of truth — use these instead of defining inline constants.
 */
import { Activity, Clock, Scroll, TrendingUp } from 'lucide-react';

export const CAMPAIGN_STATUS_COLORS: Record<string, string> = {
  active: 'bg-green-500/10 text-green-600 dark:text-green-400',
  draft: 'bg-zinc-500/10 text-zinc-500 dark:text-zinc-400',
  paused: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
  completed: 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
};

export const CAMPAIGN_STATUS_ICONS: Record<string, React.ReactNode> = {
  active: <Activity className="size-3" />,
  draft: <Scroll className="size-3" />,
  paused: <Clock className="size-3" />,
  completed: <TrendingUp className="size-3" />,
};
