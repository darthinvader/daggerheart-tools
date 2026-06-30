export type HeritageFeatureTone =
  | 'primary'
  | 'secondary'
  | 'community'
  | 'class';

export interface HeritageReadFeature {
  label: string;
  name: string;
  description?: string;
  tone: HeritageFeatureTone;
  enabled?: boolean;
  onToggle?: () => void;
  locked?: boolean;
  levelGated?: boolean;
}

export interface HeritageReadStat {
  label: string;
  value: string;
}

export interface HeritageReadPanelProps {
  hero?: string;
  subtitle?: string;
  blurb?: string;
  badges?: string[];
  stats?: HeritageReadStat[];
  features?: HeritageReadFeature[];
  empty?: string;
}
