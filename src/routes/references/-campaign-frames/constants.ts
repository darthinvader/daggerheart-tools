export const frameAccents: Record<
  string,
  { stripe: string; bg: string; text: string; border: string }
> = {
  witherwild: {
    stripe: 'bg-violet-500',
    bg: 'bg-violet-500/10',
    text: 'text-violet-700 dark:text-violet-300',
    border: 'border-violet-500/30',
  },
  'five-banners': {
    stripe: 'bg-rose-500',
    bg: 'bg-rose-500/10',
    text: 'text-rose-700 dark:text-rose-300',
    border: 'border-rose-500/30',
  },
  'beast-feast': {
    stripe: 'bg-orange-500',
    bg: 'bg-orange-500/10',
    text: 'text-orange-700 dark:text-orange-300',
    border: 'border-orange-500/30',
  },
  'age-of-umbra': {
    stripe: 'bg-indigo-500',
    bg: 'bg-indigo-500/10',
    text: 'text-indigo-700 dark:text-indigo-300',
    border: 'border-indigo-500/30',
  },
};

export const defaultAccent = {
  stripe: 'bg-slate-500',
  bg: 'bg-slate-500/10',
  text: 'text-slate-700 dark:text-slate-300',
  border: 'border-slate-500/30',
};

export const complexityOrder = ['1', '2', '3', '4'] as const;
