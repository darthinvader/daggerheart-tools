import { DowntimePanel, type DowntimePanelProps } from './downtime-studio';

interface DowntimeMovesProps extends DowntimePanelProps {
  /** @deprecated Parent supplies grid chrome */
  embedded?: boolean;
}

/** Downtime journal + project countdowns (matches short/long rest studio). */
export function DowntimeMoves({
  embedded: _embedded = false,
  ...props
}: DowntimeMovesProps) {
  return <DowntimePanel {...props} />;
}
