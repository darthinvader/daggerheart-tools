/**
 * Campaign storage using Supabase.
 * Provides CRUD operations for campaigns and their nested entities.
 */

export type { StandaloneBattleSummary } from './types';

export {
  fetchCampaignInvitePreview,
  joinCampaignByInviteCode,
  unlinkCharacterFromCampaign,
} from './invites';

export {
  createCampaign,
  deleteCampaign,
  emptyTrash,
  getCampaign,
  getCampaignForCharacter,
  listCampaigns,
  listTrashedCampaigns,
  permanentlyDeleteCampaign,
  restoreCampaign,
  updateBeastFeastState,
  updateCampaign,
  updateCampaignFrame,
} from './campaign-crud';

export { addSession, deleteSession, updateSession } from './sessions';

export { addNPC, deleteNPC, updateNPC } from './npcs';

export { addLocation, deleteLocation, updateLocation } from './locations';

export { addQuest, deleteQuest, updateQuest } from './quests';

export {
  addStoryThread,
  deleteStoryThread,
  updateStoryThread,
} from './story-threads';

export {
  addOrganization,
  deleteOrganization,
  updateOrganization,
} from './organizations';

export { createBattle, deleteBattle, updateBattle } from './campaign-battles';

export {
  createStandaloneBattle,
  deleteStandaloneBattle,
  getStandaloneBattle,
  listStandaloneBattles,
  updateStandaloneBattle,
} from './standalone-battles';
