/**
 * Entity picker/creator modal — shared option constants.
 *
 * Status/type option arrays for NPCs, locations, organizations, and quests,
 * consumed by the picker modals and the involvement editor.
 */
import {
  Building2,
  Crown,
  Eye,
  Flag,
  Key,
  Map,
  MapPin,
  Mountain,
  Shield,
  Swords,
  TreePine,
  Users,
} from 'lucide-react';

export const NPC_STATUS_OPTIONS = [
  { value: 'active', label: 'Active', color: 'bg-green-500/20 text-green-700' },
  { value: 'deceased', label: 'Deceased', color: 'bg-red-500/20 text-red-700' },
  {
    value: 'missing',
    label: 'Missing',
    color: 'bg-yellow-500/20 text-yellow-700',
  },
  { value: 'retired', label: 'Retired', color: 'bg-gray-500/20 text-gray-700' },
] as const;

export const LOCATION_TYPE_OPTIONS = [
  { value: 'city', label: 'City', Icon: Building2 },
  { value: 'town', label: 'Town', Icon: MapPin },
  { value: 'village', label: 'Village', Icon: TreePine },
  { value: 'dungeon', label: 'Dungeon', Icon: Mountain },
  { value: 'wilderness', label: 'Wilderness', Icon: Map },
  { value: 'landmark', label: 'Landmark', Icon: MapPin },
  { value: 'building', label: 'Building', Icon: Building2 },
  { value: 'region', label: 'Region', Icon: Map },
  { value: 'other', label: 'Other', Icon: MapPin },
] as const;

export const ORGANIZATION_TYPE_OPTIONS = [
  { value: 'guild', label: 'Guild', Icon: Building2 },
  { value: 'faction', label: 'Faction', Icon: Flag },
  { value: 'government', label: 'Government', Icon: Crown },
  { value: 'religious', label: 'Religious', Icon: Eye },
  { value: 'criminal', label: 'Criminal', Icon: Swords },
  { value: 'mercenary', label: 'Mercenary', Icon: Shield },
  { value: 'merchant', label: 'Merchant', Icon: Building2 },
  { value: 'secret', label: 'Secret Society', Icon: Key },
  { value: 'other', label: 'Other', Icon: Users },
] as const;

export const QUEST_TYPE_OPTIONS = [
  { value: 'main', label: 'Main Quest' },
  { value: 'side', label: 'Side Quest' },
  { value: 'personal', label: 'Personal' },
  { value: 'faction', label: 'Faction' },
  { value: 'rumor', label: 'Rumor' },
  { value: 'hook', label: 'Hook' },
] as const;

export const QUEST_STATUS_OPTIONS = [
  {
    value: 'available',
    label: 'Available',
    color: 'bg-yellow-500/20 text-yellow-700',
  },
  { value: 'active', label: 'Active', color: 'bg-blue-500/20 text-blue-700' },
  {
    value: 'completed',
    label: 'Completed',
    color: 'bg-green-500/20 text-green-700',
  },
  { value: 'failed', label: 'Failed', color: 'bg-red-500/20 text-red-700' },
  {
    value: 'abandoned',
    label: 'Abandoned',
    color: 'bg-gray-500/20 text-gray-700',
  },
] as const;
