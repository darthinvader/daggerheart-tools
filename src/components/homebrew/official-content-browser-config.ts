/**
 * Official content browser — static config (gradients, type meta, tab order).
 */
import {
  BookOpen,
  Home,
  Package,
  Shield,
  Skull,
  Sparkles,
  Sword,
  TreePine,
  Users,
} from 'lucide-react';

import type { OfficialContentType } from './use-official-content-filter';

// Color gradients matching reference pages
export const TYPE_GRADIENTS: Record<OfficialContentType, string> = {
  all: 'from-gray-500 to-slate-600',
  adversary: 'from-red-500 via-rose-500 to-orange-500',
  environment: 'from-emerald-500 via-teal-500 to-sky-500',
  class: 'from-blue-500 via-indigo-500 to-purple-500',
  subclass: 'from-indigo-500 via-purple-500 to-pink-500',
  ancestry: 'from-amber-500 via-orange-500 to-rose-500',
  community: 'from-teal-500 via-cyan-500 to-blue-500',
  domain_card: 'from-violet-500 via-purple-500 to-fuchsia-500',
  equipment: 'from-orange-500 via-amber-500 to-yellow-500',
  item: 'from-cyan-500 via-sky-500 to-blue-500',
};

export const TYPE_CONFIG: Record<
  OfficialContentType,
  { icon: React.ElementType; color: string; bgColor: string; label: string }
> = {
  all: {
    icon: Package,
    color: 'text-gray-500',
    bgColor: 'bg-gray-500/10',
    label: 'All',
  },
  adversary: {
    icon: Skull,
    color: 'text-red-500',
    bgColor: 'bg-red-500/10',
    label: 'Adversaries',
  },
  environment: {
    icon: TreePine,
    color: 'text-emerald-500',
    bgColor: 'bg-emerald-500/10',
    label: 'Environments',
  },
  class: {
    icon: Shield,
    color: 'text-blue-500',
    bgColor: 'bg-blue-500/10',
    label: 'Classes',
  },
  subclass: {
    icon: BookOpen,
    color: 'text-indigo-500',
    bgColor: 'bg-indigo-500/10',
    label: 'Subclasses',
  },
  ancestry: {
    icon: Users,
    color: 'text-amber-500',
    bgColor: 'bg-amber-500/10',
    label: 'Ancestries',
  },
  community: {
    icon: Home,
    color: 'text-teal-500',
    bgColor: 'bg-teal-500/10',
    label: 'Communities',
  },
  domain_card: {
    icon: Sparkles,
    color: 'text-purple-500',
    bgColor: 'bg-purple-500/10',
    label: 'Domain Cards',
  },
  equipment: {
    icon: Sword,
    color: 'text-orange-500',
    bgColor: 'bg-orange-500/10',
    label: 'Equipment',
  },
  item: {
    icon: Package,
    color: 'text-cyan-500',
    bgColor: 'bg-cyan-500/10',
    label: 'Items',
  },
};

// Order for category tabs
export const CATEGORY_ORDER: OfficialContentType[] = [
  'adversary',
  'environment',
  'class',
  'subclass',
  'ancestry',
  'community',
  'domain_card',
  'equipment',
  'item',
];
