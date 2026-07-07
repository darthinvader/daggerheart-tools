/**
 * NPC Card Sections (re-export shell).
 *
 * Implementations live in the `npc-card-sections-*` siblings: constants,
 * header, fields, relationships, features, and modals. Existing importers
 * keep importing from this module.
 */

export {
  NPC_DISPOSITION_OPTIONS,
  type NPCStatusOption,
} from './npc-card-sections-constants';

export { NPCCardHeader } from './npc-card-sections-header';

export {
  NPCBasicInfoSection,
  NPCDescriptionFieldsSection,
  NPCNotesSection,
  NPCRoleSection,
} from './npc-card-sections-fields';

export {
  NPCAlliesSection,
  NPCEnemiesSection,
  NPCKnownLocationsSection,
  NPCOrganizationsSection,
} from './npc-card-sections-relationships';

export { NPCFeaturesSection } from './npc-card-sections-features';

export { NPCModalsSection } from './npc-card-sections-modals';
