/**
 * Entity picker/creator modals for campaign management (re-export shell).
 *
 * Implementations live in the `entity-modals-*` siblings. This file only
 * re-exports the public modal + badge components and the `NPCPickerResult`
 * type so existing importers keep one import source.
 */
export { EntityBadgeList, RemovableBadge } from './entity-modals-badges';
export { NPCInvolvementEditorModal } from './entity-modals-involvement';
export { LocationPickerModal } from './entity-modals-location-picker';
export {
  NPCPickerModal,
  type NPCPickerResult,
} from './entity-modals-npc-picker';
export { OrganizationPickerModal } from './entity-modals-organization-picker';
export { QuestPickerModal } from './entity-modals-quest-picker';
