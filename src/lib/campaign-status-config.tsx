/**
 * Shared campaign status configuration.
 */
import { Activity, Clock, Scroll, TrendingUp } from 'lucide-react';

import type { Campaign } from '@/lib/schemas/campaign';

export type CampaignStatus = Campaign['status'];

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

export const CAMPAIGN_STATUS_CONFIG: Record<
  CampaignStatus,
  { label: string; description: string }
> = {
  draft: {
    label: 'Draft',
    description: 'Still building the frame — not ready for players yet.',
  },
  active: {
    label: 'Active',
    description: 'Live campaign — sessions are running or planned.',
  },
  paused: {
    label: 'Paused',
    description: 'On hold — pick up again when the table is ready.',
  },
  completed: {
    label: 'Completed',
    description: 'Story finished — archive or spin off a sequel.',
  },
};

export const CAMPAIGN_STATUS_OPTIONS: CampaignStatus[] = [
  'draft',
  'active',
  'paused',
  'completed',
];
