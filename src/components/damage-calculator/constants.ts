/** HP outcomes — not armor thresholds (SRD only has Major + Severe on armor). */
export const SEVERITY_LEVELS = [
  {
    name: 'Below Major',
    threshold: 'minor',
    color: 'text-yellow-500',
    bg: 'bg-yellow-500/10',
  },
  {
    name: 'Major',
    threshold: 'major',
    color: 'text-orange-500',
    bg: 'bg-orange-500/10',
  },
  {
    name: 'Severe',
    threshold: 'severe',
    color: 'text-red-500',
    bg: 'bg-red-500/10',
  },
  {
    name: 'Massive Damage',
    threshold: 'critical',
    color: 'text-purple-500',
    bg: 'bg-purple-500/10',
  },
] as const;
