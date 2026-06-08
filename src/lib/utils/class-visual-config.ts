import { type LucideIcon, Shield, Sparkles, Sword, User } from 'lucide-react';

export interface ClassVisualConfig {
  border: string;
  bg: string;
  text: string;
  gradient: string;
  cardGradient: string;
  tint: string;
  icon: LucideIcon;
}

const CLASS_CONFIG: Record<string, ClassVisualConfig> = {
  bard: {
    border: 'border-violet-500/40',
    bg: 'bg-violet-500/15',
    text: 'text-violet-600 dark:text-violet-400',
    gradient: 'from-violet-500/20 via-violet-400/5 to-transparent',
    cardGradient: 'from-violet-500 to-purple-600',
    tint: 'bg-violet-500/10',
    icon: Sparkles,
  },
  druid: {
    border: 'border-emerald-500/40',
    bg: 'bg-emerald-500/15',
    text: 'text-emerald-600 dark:text-emerald-400',
    gradient: 'from-emerald-500/20 via-emerald-400/5 to-transparent',
    cardGradient: 'from-emerald-500 to-green-600',
    tint: 'bg-emerald-500/10',
    icon: Shield,
  },
  guardian: {
    border: 'border-sky-500/40',
    bg: 'bg-sky-500/15',
    text: 'text-sky-600 dark:text-sky-400',
    gradient: 'from-sky-500/20 via-sky-400/5 to-transparent',
    cardGradient: 'from-sky-500 to-blue-600',
    tint: 'bg-sky-500/10',
    icon: Shield,
  },
  ranger: {
    border: 'border-lime-500/40',
    bg: 'bg-lime-500/15',
    text: 'text-lime-600 dark:text-lime-400',
    gradient: 'from-lime-500/20 via-lime-400/5 to-transparent',
    cardGradient: 'from-lime-500 to-emerald-600',
    tint: 'bg-lime-500/10',
    icon: Sword,
  },
  rogue: {
    border: 'border-slate-500/40',
    bg: 'bg-slate-500/15',
    text: 'text-slate-600 dark:text-slate-400',
    gradient: 'from-slate-500/20 via-slate-400/5 to-transparent',
    cardGradient: 'from-slate-500 to-zinc-600',
    tint: 'bg-slate-500/10',
    icon: Sword,
  },
  seraph: {
    border: 'border-amber-500/40',
    bg: 'bg-amber-500/15',
    text: 'text-amber-600 dark:text-amber-400',
    gradient: 'from-amber-500/20 via-amber-400/5 to-transparent',
    cardGradient: 'from-amber-500 to-orange-600',
    tint: 'bg-amber-500/10',
    icon: Sparkles,
  },
  sorcerer: {
    border: 'border-rose-500/40',
    bg: 'bg-rose-500/15',
    text: 'text-rose-600 dark:text-rose-400',
    gradient: 'from-rose-500/20 via-rose-400/5 to-transparent',
    cardGradient: 'from-rose-500 to-red-600',
    tint: 'bg-rose-500/10',
    icon: Sparkles,
  },
  warrior: {
    border: 'border-orange-500/40',
    bg: 'bg-orange-500/15',
    text: 'text-orange-600 dark:text-orange-400',
    gradient: 'from-orange-500/20 via-orange-400/5 to-transparent',
    cardGradient: 'from-orange-500 to-amber-600',
    tint: 'bg-orange-500/10',
    icon: Sword,
  },
  wizard: {
    border: 'border-indigo-500/40',
    bg: 'bg-indigo-500/15',
    text: 'text-indigo-600 dark:text-indigo-400',
    gradient: 'from-indigo-500/20 via-indigo-400/5 to-transparent',
    cardGradient: 'from-indigo-500 to-violet-600',
    tint: 'bg-indigo-500/10',
    icon: Sparkles,
  },
};

const DEFAULT_CONFIG: ClassVisualConfig = {
  border: 'border-primary/40',
  bg: 'bg-primary/15',
  text: 'text-primary',
  gradient: 'from-primary/20 via-primary/5 to-transparent',
  cardGradient: 'from-indigo-500 via-purple-500 to-pink-500',
  tint: 'bg-primary/10',
  icon: User,
};

export function getClassVisualConfig(className?: string): ClassVisualConfig {
  if (!className) return DEFAULT_CONFIG;
  return CLASS_CONFIG[className.toLowerCase()] ?? DEFAULT_CONFIG;
}
