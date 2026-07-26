import {
  Building,
  Map as MapIcon,
  MapPin,
  Mountain,
  TreePine,
} from 'lucide-react';
import type { ReactNode } from 'react';

import type { CampaignLocation } from '@/lib/schemas/campaign';

type LocationIcon = (props: { className?: string }) => ReactNode;

export const LOCATION_TYPE_OPTIONS: Array<{
  value: CampaignLocation['type'];
  label: string;
  Icon: LocationIcon;
  color: string;
}> = [
  {
    value: 'city',
    label: 'City',
    Icon: Building,
    color: 'bg-blue-500/20 text-blue-600',
  },
  {
    value: 'town',
    label: 'Town',
    Icon: MapPin,
    color: 'bg-emerald-500/20 text-emerald-600',
  },
  {
    value: 'village',
    label: 'Village',
    Icon: TreePine,
    color: 'bg-green-500/20 text-green-600',
  },
  {
    value: 'dungeon',
    label: 'Dungeon',
    Icon: Mountain,
    color: 'bg-purple-500/20 text-purple-600',
  },
  {
    value: 'wilderness',
    label: 'Wilderness',
    Icon: MapIcon,
    color: 'bg-lime-500/20 text-lime-600',
  },
  {
    value: 'landmark',
    label: 'Landmark',
    Icon: MapPin,
    color: 'bg-amber-500/20 text-amber-600',
  },
  {
    value: 'building',
    label: 'Building',
    Icon: Building,
    color: 'bg-slate-500/20 text-slate-600',
  },
  {
    value: 'region',
    label: 'Region',
    Icon: MapIcon,
    color: 'bg-sky-500/20 text-sky-600',
  },
  {
    value: 'other',
    label: 'Other',
    Icon: MapPin,
    color: 'bg-gray-500/20 text-gray-600',
  },
];
