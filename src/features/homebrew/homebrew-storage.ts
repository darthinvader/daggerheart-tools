/**
 * Homebrew Content Storage Layer (re-export barrel).
 *
 * Implementations live in the `homebrew-storage-*` siblings:
 *   - types        — shared list/result/create types
 *   - crud         — create/get/update/delete/restore/recycle bin
 *   - listing      — my/starred/public/campaign/batch/stats queries
 *   - linking      — fork, campaign/character linking, visibility
 *   - engagement   — stars, collections, comments
 *
 * Existing importers keep importing from this module.
 */

export type {
  CreateHomebrewContentInput,
  ListHomebrewOptions,
} from './homebrew-storage-types';

export {
  createHomebrewContent,
  deleteHomebrewContent,
  emptyRecycleBin,
  getHomebrewContent,
  listDeletedHomebrewContent,
  permanentlyDeleteHomebrewContent,
  restoreHomebrewContent,
  updateHomebrewContent,
} from './homebrew-storage-crud';

export {
  getHomebrewContentBatch,
  getHomebrewForCharacter,
  getMyHomebrewStats,
  listCampaignHomebrewContent,
  listMyHomebrewContent,
  listPublicHomebrewContent,
  listStarredHomebrewContent,
} from './homebrew-storage-listing';

export {
  linkHomebrewToCampaign,
  linkHomebrewToCharacter,
  unlinkHomebrewFromCampaign,
  unlinkHomebrewFromCharacter,
  updateHomebrewVisibility,
} from './homebrew-storage-linking';

export {
  addHomebrewComment,
  addHomebrewStar,
  addHomebrewToCollection,
  createHomebrewCollection,
  deleteHomebrewCollection,
  deleteHomebrewComment,
  getOrCreateQuicklist,
  listCollectionItems,
  listHomebrewComments,
  listMyHomebrewCollections,
  listMyHomebrewStars,
  removeHomebrewFromCollection,
  removeHomebrewStar,
} from './homebrew-storage-engagement';

export {
  addHomebrewCollaborator,
  listHomebrewCollaborators,
  listSharedWithMe,
  removeHomebrewCollaborator,
} from './homebrew-storage-sharing';
