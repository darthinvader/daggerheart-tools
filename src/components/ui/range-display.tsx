import { formatRangeWithDistance } from '@/lib/utils/measurement';

interface RangeDisplayProps {
  range: string;
  className?: string;
}

export function RangeDisplay({ range, className }: RangeDisplayProps) {
  return <span className={className}>{formatRangeWithDistance(range)}</span>;
}
