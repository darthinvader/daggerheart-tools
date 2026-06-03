/**
 * Shared battle/encounter status color and icon configuration.
 */
import { Pause, Play, Shield, Square } from 'lucide-react';

export const BATTLE_STATUS_COLORS: Record<string, string> = {
  planning:
    'bg-sky-100 text-sky-800 dark:bg-sky-900/40 dark:text-sky-300 border-sky-300',
  active:
    'bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300 border-green-300',
  paused:
    'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300 border-amber-300',
  completed:
    'bg-gray-100 text-gray-800 dark:bg-gray-900/40 dark:text-gray-300 border-gray-300',
};

export const BATTLE_STATUS_ICONS: Record<string, React.ReactNode> = {
  planning: <Shield className="size-3" />,
  active: <Play className="size-3" />,
  paused: <Pause className="size-3" />,
  completed: <Square className="size-3" />,
};
