import type { Campaign } from '@/lib/schemas/campaign';

export function rebuildCampaignLinks(
  campaign: Campaign
): Pick<Campaign, 'npcs' | 'locations' | 'quests' | 'organizations'> {
  const sessions = campaign.sessions ?? [];
  const quests = campaign.quests ?? [];
  const npcs = campaign.npcs ?? [];
  const locations = campaign.locations ?? [];
  const organizations = campaign.organizations ?? [];

  const updatedNPCs = npcs.map(npc => {
    // Build session appearances from sessions that reference this NPC
    const sessionAppearances = sessions
      .filter(session =>
        session.npcsInvolved?.some(inv => inv.npcId === npc.id)
      )
      .map(session => {
        const involvement = session.npcsInvolved?.find(
          inv => inv.npcId === npc.id
        );
        return {
          sessionId: session.id,
          sessionNumber: session.sessionNumber,
          sessionTitle: session.title,
          role: involvement?.role ?? '',
          actionsTaken: involvement?.actionsTaken ?? '',
          notes: involvement?.notes ?? '',
          locationIds: involvement?.locationIds ?? [],
          questIds: involvement?.questIds ?? [],
        };
      });

    // Build quest appearances from quests that reference this NPC
    const questAppearances = quests
      .filter(quest => quest.npcsInvolved?.some(inv => inv.npcId === npc.id))
      .map(quest => {
        const involvement = quest.npcsInvolved?.find(
          inv => inv.npcId === npc.id
        );
        return {
          questId: quest.id,
          questTitle: quest.title,
          role: involvement?.role ?? '',
          actionsTaken: involvement?.actionsTaken ?? '',
          notes: involvement?.notes ?? '',
          locationIds: involvement?.locationIds ?? [],
          sessionIds: involvement?.sessionIds ?? [],
        };
      });

    return {
      ...npc,
      sessionAppearances,
      questAppearances,
    };
  });

  const updatedLocations = locations.map(location => {
    // Find NPCs linked to this location
    const npcIds = npcs
      .filter(npc => npc.locationIds?.includes(location.id))
      .map(npc => npc.id);

    // Find quests linked to this location
    const questIds = quests
      .filter(quest => quest.locationIds?.includes(location.id))
      .map(quest => quest.id);

    // Build session appearances
    const sessionAppearances = sessions
      .filter(session => session.locationIds?.includes(location.id))
      .map(session => ({
        sessionId: session.id,
        sessionNumber: session.sessionNumber,
        sessionTitle: session.title,
        notes: '',
      }));

    return {
      ...location,
      npcIds,
      questIds,
      sessionAppearances,
    };
  });

  const updatedQuests = quests.map(quest => {
    // Build session appearances
    const sessionAppearances = sessions
      .filter(session => session.questIds?.includes(quest.id))
      .map(session => ({
        sessionId: session.id,
        sessionNumber: session.sessionNumber,
        sessionTitle: session.title,
        notes: '',
      }));

    return {
      ...quest,
      sessionAppearances,
    };
  });

  const updatedOrganizations = organizations.map(org => {
    // Build sessionIds from sessions that reference this organization
    const sessionIds = sessions
      .filter(session => session.organizationIds?.includes(org.id))
      .map(session => session.id);

    return {
      ...org,
      sessionIds,
    };
  });

  return {
    npcs: updatedNPCs,
    locations: updatedLocations,
    quests: updatedQuests,
    organizations: updatedOrganizations,
  };
}
