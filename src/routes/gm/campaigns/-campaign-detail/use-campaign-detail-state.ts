/**
 * Campaign detail route — state hooks.
 *
 * `useCampaignDetailState` orchestrates loading, autosave, frame/entity
 * mutations, and generator handlers for the campaign detail page. It composes
 * the smaller `useCampaignLoader`, `useGmToolsTabReload`, `useCampaignAutoSave`,
 * and `useGeneratorHandler` hooks defined here.
 */
import {
  type Dispatch,
  type SetStateAction,
  useCallback,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
} from 'react';
import { toast } from 'sonner';

import {
  addLocation,
  addNPC,
  addQuest,
  deleteBattle,
  getCampaign,
  updateCampaign,
  updateCampaignFrame,
} from '@/features/campaigns/campaign-storage';
import { CAMPAIGN_PHASE_CONFIG } from '@/lib/campaign-phase-config';
import { CAMPAIGN_STATUS_CONFIG } from '@/lib/campaign-status-config';
import type {
  Campaign,
  CampaignFrame,
  CampaignPhase,
} from '@/lib/schemas/campaign';

import {
  buildLocationPayload,
  buildNPCPayload,
  buildQuestPayload,
} from './payload-builders';
import type { TabValue } from './tab-config';

function useCampaignLoader(id: string) {
  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [loading, setLoading] = useState(true);

  const loadCampaign = useCallback(async () => {
    try {
      const data = await getCampaign(id);
      if (data) {
        setCampaign(data);
      }
    } catch (error) {
      console.error(
        'Failed to load campaign:',
        error instanceof Error ? error.message : error
      );
      toast.error('Failed to load campaign');
    }
  }, [id]);

  const reloadCampaignData = useCallback(async () => {
    try {
      const data = await getCampaign(id);
      if (data) {
        setCampaign(current => {
          if (!current) return data;
          return {
            ...data,
            frame: current.frame,
            name: current.name,
          };
        });
      }
    } catch (error) {
      console.error(
        'Failed to reload campaign:',
        error instanceof Error ? error.message : error
      );
      toast.error('Failed to reload campaign data');
    }
  }, [id]);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      setLoading(true);
      try {
        await loadCampaign();
      } finally {
        if (mounted) setLoading(false);
      }
    };
    load();
    return () => {
      mounted = false;
    };
  }, [loadCampaign]);

  return { campaign, setCampaign, loading, reloadCampaignData };
}

function useGmToolsTabReload(
  tab: TabValue,
  loading: boolean,
  hasChildRoute: boolean,
  reloadCampaignData: () => Promise<void>
) {
  const prevTabRef = useRef<TabValue | null>(null);
  const wasChildRouteRef = useRef(false);

  useEffect(() => {
    const comingFromOtherTab =
      tab === 'gm-tools' &&
      prevTabRef.current !== null &&
      prevTabRef.current !== 'gm-tools';

    const comingBackFromChildRoute =
      tab === 'gm-tools' && !hasChildRoute && wasChildRouteRef.current;

    if ((comingFromOtherTab || comingBackFromChildRoute) && !loading) {
      reloadCampaignData().catch(error => {
        console.error(
          'Failed to reload campaign data on tab change:',
          error instanceof Error ? error.message : error
        );
        toast.error('Failed to reload campaign data');
      });
    }

    prevTabRef.current = tab;
    wasChildRouteRef.current = hasChildRoute;
  }, [tab, loading, hasChildRoute, reloadCampaignData]);
}

function useCampaignAutoSave(
  performSave: () => Promise<void>,
  changeVersion: number,
  saving: boolean
) {
  const autoSaveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isMountedRef = useRef(true);
  const saveCampaign = useEffectEvent(() => performSave());

  useEffect(() => {
    if (changeVersion === 0 || saving) return;

    if (autoSaveTimeoutRef.current) {
      clearTimeout(autoSaveTimeoutRef.current);
    }

    autoSaveTimeoutRef.current = setTimeout(() => {
      saveCampaign().catch(error => {
        if (isMountedRef.current) {
          console.error(
            '[CampaignAutoSave] Failed to save:',
            error instanceof Error ? error.message : error
          );
          toast.error('Failed to save campaign');
        }
      });
    }, 1000);

    return () => {
      if (autoSaveTimeoutRef.current) {
        clearTimeout(autoSaveTimeoutRef.current);
      }
    };
  }, [changeVersion, saving]);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      if (autoSaveTimeoutRef.current) {
        clearTimeout(autoSaveTimeoutRef.current);
        // Trigger save immediately on unmount if there were pending changes
        saveCampaign().catch(() => {
          // Silently ignore errors on unmount
        });
      }
    };
  }, []);

  const handleSave = useCallback(async () => {
    if (autoSaveTimeoutRef.current) {
      clearTimeout(autoSaveTimeoutRef.current);
    }
    await performSave();
  }, [performSave]);

  return { handleSave };
}

function useGeneratorHandler<TValue>(
  campaign: Campaign | null,
  reloadCampaignData: () => Promise<void>,
  action: (campaignId: string, payload: TValue) => Promise<unknown>,
  buildPayload: (value: string) => TValue,
  entityLabel = 'Item'
) {
  return useCallback(
    async (value: string) => {
      if (!campaign) return;
      await action(campaign.id, buildPayload(value));
      await reloadCampaignData();
      toast.success(`${entityLabel} "${value}" created`);
    },
    [campaign, reloadCampaignData, action, buildPayload, entityLabel]
  );
}

type SetCampaign = Dispatch<SetStateAction<Campaign | null>>;

function useCampaignEditor(setCampaign: SetCampaign) {
  const [changeVersion, setChangeVersion] = useState(0);

  const applyUpdate = useCallback(
    (updates: Partial<Campaign>) => {
      setCampaign(current => {
        if (!current) {
          return current;
        }
        setChangeVersion(v => v + 1);
        return { ...current, ...updates };
      });
    },
    [setCampaign]
  );

  const updateFrame = useCallback(
    (updates: Partial<CampaignFrame>) => {
      setCampaign(current => {
        if (!current) {
          return current;
        }
        setChangeVersion(v => v + 1);
        return { ...current, frame: { ...current.frame, ...updates } };
      });
    },
    [setCampaign]
  );

  const handleNameChange = useCallback(
    (value: string) => applyUpdate({ name: value }),
    [applyUpdate]
  );

  const handleChecklistChange = useCallback(
    (items: Campaign['sessionPrepChecklist']) =>
      applyUpdate({ sessionPrepChecklist: items }),
    [applyUpdate]
  );

  const handlePhaseChange = useCallback(
    (phase: CampaignPhase) => {
      applyUpdate({ phase });
      const cfg = CAMPAIGN_PHASE_CONFIG[phase];
      toast.success(`Story phase: ${cfg.label}`, {
        description: cfg.description,
      });
    },
    [applyUpdate]
  );

  const handleStatusChange = useCallback(
    (status: Campaign['status']) => {
      applyUpdate({ status });
      const cfg = CAMPAIGN_STATUS_CONFIG[status];
      toast.success(`Campaign status: ${cfg.label}`, {
        description: cfg.description,
      });
    },
    [applyUpdate]
  );

  const handleNotesChange = useCallback(
    (notes: string) => applyUpdate({ notes }),
    [applyUpdate]
  );

  const handleBeastFeastToggle = useCallback(
    (enabled: boolean) => applyUpdate({ beastFeastEnabled: enabled }),
    [applyUpdate]
  );

  const handleCalendarToggle = useCallback(
    (enabled: boolean) => applyUpdate({ calendarEnabled: enabled }),
    [applyUpdate]
  );

  const handleShopToggle = useCallback(
    (enabled: boolean) => applyUpdate({ shopEnabled: enabled }),
    [applyUpdate]
  );

  const handleSessionZeroChange = useCallback(
    (sessionZero: NonNullable<Campaign['sessionZero']>) =>
      applyUpdate({ sessionZero }),
    [applyUpdate]
  );

  const handlePartyInventoryChange = useCallback(
    (partyInventory: Campaign['partyInventory']) =>
      applyUpdate({ partyInventory }),
    [applyUpdate]
  );

  const handlePlayersChange = useCallback(
    (players: Campaign['players']) => applyUpdate({ players }),
    [applyUpdate]
  );

  const markChanged = useCallback(() => {
    setChangeVersion(v => v + 1);
  }, []);

  return {
    changeVersion,
    setChangeVersion,
    updateFrame,
    markChanged,
    handleNameChange,
    handleChecklistChange,
    handlePhaseChange,
    handleStatusChange,
    handleNotesChange,
    handleBeastFeastToggle,
    handleCalendarToggle,
    handleShopToggle,
    handleSessionZeroChange,
    handlePartyInventoryChange,
    handlePlayersChange,
  };
}

function useCampaignPerformSave(
  id: string,
  campaign: Campaign | null,
  changeVersion: number,
  setChangeVersion: Dispatch<SetStateAction<number>>
) {
  const [saving, setSaving] = useState(false);

  // Keep a ref to the latest campaign state so the save function
  // always reads fresh data even when called from a stale closure.
  const campaignRef = useRef(campaign);
  useEffect(() => {
    campaignRef.current = campaign;
  });

  const performSave = useCallback(async () => {
    const current = campaignRef.current;
    if (!current || saving) return;
    // Snapshot current version so we can detect changes arriving during save
    const versionAtStart = changeVersion;
    setSaving(true);
    try {
      await updateCampaign(id, {
        name: current.name,
        phase: current.phase,
        status: current.status,
        notes: current.notes,
        players: current.players,
        sessionPrepChecklist: current.sessionPrepChecklist,
        partyInventory: current.partyInventory,
        sessionZero: current.sessionZero,
        beastFeastEnabled: current.beastFeastEnabled,
        calendarEnabled: current.calendarEnabled,
        calendar: current.calendar,
        shopEnabled: current.shopEnabled,
        shopSettings: current.shopSettings,
      });
      await updateCampaignFrame(id, current.frame);
      // Only reset if no new changes arrived while we were saving.
      // If changeVersion increased, the auto-save effect will re-trigger.
      setChangeVersion(v => (v <= versionAtStart ? 0 : v));
    } finally {
      setSaving(false);
    }
  }, [id, saving, changeVersion, setChangeVersion]);

  return { saving, performSave };
}

function useDirectSaveState() {
  const [directSaving, setDirectSaving] = useState(false);
  const [subformPendingChanges, setSubformPendingChanges] = useState(false);

  const markSaving = useCallback(() => {
    setDirectSaving(true);
  }, []);

  const markPendingChange = useCallback(() => {
    setSubformPendingChanges(true);
  }, []);

  const markSaveEnd = useCallback(() => {
    setDirectSaving(false);
    setSubformPendingChanges(false);
  }, []);

  return {
    directSaving,
    subformPendingChanges,
    setDirectSaving,
    markSaving,
    markPendingChange,
    markSaveEnd,
  };
}

export function useCampaignDetailState(
  id: string,
  tab: TabValue,
  hasChildRoute: boolean
) {
  const { campaign, setCampaign, loading, reloadCampaignData } =
    useCampaignLoader(id);
  const {
    changeVersion,
    setChangeVersion,
    updateFrame,
    markChanged,
    handleNameChange,
    handleChecklistChange,
    handlePhaseChange,
    handleStatusChange,
    handleNotesChange,
    handleBeastFeastToggle,
    handleCalendarToggle,
    handleShopToggle,
    handleSessionZeroChange,
    handlePartyInventoryChange,
    handlePlayersChange,
  } = useCampaignEditor(setCampaign);
  const {
    directSaving,
    subformPendingChanges,
    setDirectSaving,
    markSaving,
    markPendingChange,
    markSaveEnd,
  } = useDirectSaveState();
  const hasChanges = changeVersion > 0;
  useGmToolsTabReload(tab, loading, hasChildRoute, reloadCampaignData);

  const { saving, performSave } = useCampaignPerformSave(
    id,
    campaign,
    changeVersion,
    setChangeVersion
  );

  const { handleSave } = useCampaignAutoSave(
    performSave,
    changeVersion,
    saving
  );

  const handleAddNPCFromGenerator = useCallback(
    async (
      name: string,
      extra?: { personality?: string; motivation?: string }
    ) => {
      if (!campaign) return;
      await addNPC(campaign.id, buildNPCPayload(name, extra));
      await reloadCampaignData();
      toast.success(`NPC "${name}" created`);
    },
    [campaign, reloadCampaignData]
  );

  const handleAddLocationFromGenerator = useGeneratorHandler(
    campaign,
    reloadCampaignData,
    addLocation,
    buildLocationPayload,
    'Location'
  );

  const handleAddQuestFromGenerator = useGeneratorHandler(
    campaign,
    reloadCampaignData,
    addQuest,
    buildQuestPayload,
    'Quest'
  );

  const handleDeleteBattle = useCallback(
    async (battleId: string) => {
      if (!campaign) return;
      setDirectSaving(true);
      try {
        await deleteBattle(campaign.id, battleId);
        await reloadCampaignData();
        toast.success('Battle deleted');
      } finally {
        setDirectSaving(false);
      }
    },
    [campaign, reloadCampaignData, setDirectSaving]
  );

  const handleDirectSaveChange = useCallback(async () => {
    try {
      await reloadCampaignData();
    } finally {
      markSaveEnd();
    }
  }, [reloadCampaignData, markSaveEnd]);

  // Compute save status - directSaving takes precedence for immediate feedback
  const saveStatus =
    saving || directSaving
      ? 'saving'
      : hasChanges || subformPendingChanges
        ? 'unsaved'
        : 'saved';

  return {
    campaign,
    loading,
    saving,
    hasChanges,
    saveStatus: saveStatus as 'saved' | 'unsaved' | 'saving',
    reloadCampaignData,
    updateFrame,
    handleSave,
    handleNameChange,
    handlePhaseChange,
    handleStatusChange,
    handleNotesChange,
    handleBeastFeastToggle,
    handleCalendarToggle,
    handleShopToggle,
    setCampaign,
    markChanged,
    handleChecklistChange,
    handleSessionZeroChange,
    handleDeleteBattle,
    handlePartyInventoryChange,
    handlePlayersChange,
    handleAddNPCFromGenerator,
    handleAddLocationFromGenerator,
    handleAddQuestFromGenerator,
    handleDirectSaveChange,
    markSaving,
    markPendingChange,
    markSaveEnd,
  };
}
