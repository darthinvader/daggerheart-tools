import type { Campaign } from '@/lib/schemas/campaign';

export type ComplexityLabel = { label: string; color: string; bar: string };

const COMPLEXITY_LABELS: Record<'1' | '2' | '3' | '4', ComplexityLabel> = {
  '1': {
    label: 'Simple',
    color: 'bg-green-500/15 text-green-600 dark:text-green-400',
    bar: 'bg-green-500',
  },
  '2': {
    label: 'Standard',
    color: 'bg-blue-500/15 text-blue-600 dark:text-blue-400',
    bar: 'bg-blue-500',
  },
  '3': {
    label: 'Complex',
    color: 'bg-purple-500/15 text-purple-600 dark:text-purple-400',
    bar: 'bg-purple-500',
  },
  '4': {
    label: 'Epic',
    color: 'bg-red-500/15 text-red-600 dark:text-red-400',
    bar: 'bg-red-500',
  },
};

export function getComplexityLabel(
  complexity: Campaign['frame']['complexity']
): ComplexityLabel {
  return COMPLEXITY_LABELS[complexity];
}

export const STATUS_CONFIG: Record<
  string,
  { label: string; color: string; icon: React.ReactNode }
> = {
  active: {
    label: 'Active',
    color: 'bg-green-500/15 text-green-600 dark:text-green-400',
    icon: <div className="size-1.5 rounded-full bg-green-500" />,
  },
  draft: {
    label: 'Draft',
    color: 'bg-zinc-500/15 text-zinc-500 dark:text-zinc-400',
    icon: <div className="size-1.5 rounded-full bg-zinc-400" />,
  },
  paused: {
    label: 'Paused',
    color: 'bg-amber-500/15 text-amber-600 dark:text-amber-400',
    icon: <div className="size-1.5 rounded-full bg-amber-500" />,
  },
  completed: {
    label: 'Completed',
    color: 'bg-blue-500/15 text-blue-600 dark:text-blue-400',
    icon: <div className="size-1.5 rounded-full bg-blue-500" />,
  },
};
