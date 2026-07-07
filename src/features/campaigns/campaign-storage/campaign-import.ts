import {
  type CampaignImportMode,
  cloneEntitiesForImport,
  type EntityImportSection,
  mergeImportedEntities,
} from '@/lib/campaign-studio/frame-import';
import type { Campaign } from '@/lib/schemas/campaign';
import { supabase } from '@/lib/supabase';

import { getCampaign } from './campaign-crud';
import { rebuildCampaignLinks } from './link-rebuild';
import { campaignToRow, rowToCampaign } from './mappers';
import type { CampaignRow } from './types';

/** Import cloned entities from another campaign into the target campaign. */
export async function importCampaignEntities(
  targetId: string,
  source: Campaign,
  sections: EntityImportSection[],
  mode: CampaignImportMode
): Promise<Campaign | undefined> {
  if (sections.length === 0) return getCampaign(targetId);

  const target = await getCampaign(targetId);
  if (!target) return undefined;

  const cloned = cloneEntitiesForImport(source, sections);
  const entityUpdates = mergeImportedEntities(target, cloned, sections, mode);

  let next: Campaign = { ...target, ...entityUpdates };

  if (
    sections.some(s =>
      ['npcs', 'locations', 'quests', 'organizations'].includes(s)
    )
  ) {
    const rebuilt = rebuildCampaignLinks(next);
    next = { ...next, ...rebuilt };
  }

  const row = campaignToRow(next);
  const { data, error } = await supabase
    .from('campaigns')
    .update(row)
    .eq('id', targetId)
    .is('deleted_at', null)
    .select()
    .single();

  if (error) {
    console.error('Error importing campaign entities:', error.message ?? error);
    throw error;
  }

  return rowToCampaign(data as CampaignRow);
}
