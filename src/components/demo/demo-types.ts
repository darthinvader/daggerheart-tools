import type { AncestrySelection } from '@/components/ancestry-selector';
import type { CharacterNote } from '@/components/character-notes/types';
import type { CompanionState } from '@/components/companion';
import type { ConditionsState } from '@/components/conditions/conditions-display';
import type { CoreScoresState } from '@/components/core-scores';
import type { Countdown } from '@/components/countdown-tracker/types';
import type { DeathMoveState } from '@/components/death-move';
import type { DowntimeActivity } from '@/components/downtime-moves';
import type { EquipmentState } from '@/components/equipment';
import type { ExperiencesState } from '@/components/experiences';
import type { InventoryState } from '@/components/inventory';
import type { ResourcesState } from '@/components/resources';
import type { RestState } from '@/components/rest';
import type { HopeWithScarsState } from '@/components/scars/hope-with-scars-display';
import type { SessionEntry } from '@/components/session-tracker/types';
import type { ProgressionState } from '@/components/shared/progression-display';
import type { TraitsState } from '@/components/traits';
import type { CharacterSectionId } from '@/lib/character-sheet/sections';
import type { BeastformState } from '@/lib/schemas/beastform';
import type { ShopSettings } from '@/lib/schemas/campaign';
import type { CardUsageMap } from '@/lib/schemas/card-state';
import type {
  CustomFeature,
  Gold,
  IdentityFormValues,
  LevelUpEntry,
  TableAction,
  ThresholdsSettings,
} from '@/lib/schemas/character-state';
import type { ClassSelection } from '@/lib/schemas/class-selection';
import type { ActiveEffect } from '@/lib/schemas/equipment';
import type { CommunitySelection } from '@/lib/schemas/identity';
import type { LoadoutSelection } from '@/lib/schemas/loadout';
import type { QuickViewPreferences } from '@/lib/schemas/quick-view';

export interface DemoState {
  identity: IdentityFormValues;
  ancestry: AncestrySelection;
  community: CommunitySelection;
  classSelection: ClassSelection | null;
  progression: ProgressionState;
  gold: Gold;
  thresholds: ThresholdsSettings;
  equipment: EquipmentState;
  inventory: InventoryState;
  loadout: LoadoutSelection;
  cardUsage: CardUsageMap;
  experiences: ExperiencesState;
  conditions: ConditionsState;
  traits: TraitsState;
  coreScores: CoreScoresState;
  resources: ResourcesState;
  unlockedSubclassFeatures: Record<string, string[]>;
  customFeatures: CustomFeature[];
  leveling: LevelUpEntry[];
  hopeWithScars: HopeWithScarsState;
  deathState: DeathMoveState;
  companion: CompanionState | undefined;
  companionEnabled: boolean;
  beastformEnabled: boolean;
  notes: CharacterNote[];
  campaignNotes: string;
  tableActions: TableAction[];
  restState: RestState;
  countdowns: Countdown[];
  downtimeActivities: DowntimeActivity[];
  sessions: SessionEntry[];
  currentSessionId: string | null;
  quickView: QuickViewPreferences;
  activeEffects: ActiveEffect[];
  beastform: BeastformState;
}

export interface DemoHandlers {
  setIdentity: (v: IdentityFormValues) => void;
  setAncestry: (v: AncestrySelection) => void;
  setCommunity: (v: CommunitySelection) => void;
  setClassSelection: (v: ClassSelection | null) => void;
  setProgression: (v: ProgressionState) => void;
  setGold: (v: Gold) => void;
  setThresholds: (v: ThresholdsSettings) => void;
  setEquipment: (v: EquipmentState) => void;
  setInventory: (v: InventoryState) => void;
  setLoadout: (v: LoadoutSelection) => void;
  setCardUsage: (v: CardUsageMap) => void;
  setExperiences: (v: ExperiencesState) => void;
  setConditions: (v: ConditionsState) => void;
  setTraits: (v: TraitsState) => void;
  setCoreScores: (v: CoreScoresState) => void;
  setResources: (v: ResourcesState) => void;
  onLevelUp: () => void;
  setHopeWithScars: (v: HopeWithScarsState) => void;
  setDeathState: (v: DeathMoveState) => void;
  setCompanion: (v: CompanionState | undefined) => void;
  setCompanionEnabled: (v: boolean) => void;
  setBeastformEnabled: (v: boolean) => void;
  setNotes: (v: CharacterNote[]) => void;
  setCampaignNotes: (v: string) => void;
  setTableActions: (v: TableAction[]) => void;
  setRestState: (v: RestState) => void;
  setCountdowns: (v: Countdown[]) => void;
  setDowntimeActivities: (v: DowntimeActivity[]) => void;
  setSessions: (s: SessionEntry[], id: string | null) => void;
  setQuickView: (v: QuickViewPreferences) => void;
  setActiveEffects: (effects: ActiveEffect[]) => void;
  setBeastform: (v: BeastformState) => void;
  setCustomFeatures: (v: CustomFeature[]) => void;
  setLeveling: (v: LevelUpEntry[]) => void;
}

export interface TabProps {
  state: DemoState;
  handlers: DemoHandlers;
  isHydrated?: boolean;
  /** Optional: for compound undo in shop purchases */
  pushUndo?: (label: string) => void;
  /** Shop pricing config from active campaign or standalone local shop */
  shopSettings?: ShopSettings;
  /** Active campaign name for shop header */
  campaignName?: string;
  /** Campaign has shop enabled (vs standalone local shop) */
  campaignShopActive?: boolean;
  /** Active campaign ID for homebrew equipment/items */
  campaignId?: string;
  /** Navigate to another sheet section (optionally with flow zone) */
  onSectionChange?: (section: CharacterSectionId, zone?: string) => void;
}
