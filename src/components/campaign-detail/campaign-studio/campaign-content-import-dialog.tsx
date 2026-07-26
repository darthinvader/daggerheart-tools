import { useQuery } from '@tanstack/react-query';
import { Download, Library } from 'lucide-react';
import { useMemo, useState } from 'react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  getCampaign,
  listCampaigns,
} from '@/features/campaigns/campaign-storage/campaign-crud';
import { importCampaignEntities } from '@/features/campaigns/campaign-storage/campaign-import';
import {
  ALL_ENTITY_SECTIONS,
  ALL_FRAME_SECTIONS,
  type CampaignImportMode,
  type EntityImportSection,
  type FrameImportSection,
  importFrameFromCampaign,
  importFrameFromTemplate,
} from '@/lib/campaign-studio/frame-import';
import { CAMPAIGN_FRAME_TEMPLATES } from '@/lib/data/campaign-frames';
import type { Campaign, CampaignFrame } from '@/lib/schemas/campaign';

import {
  EntitySectionsBlock,
  FrameSectionsBlock,
  ImportModeSelect,
  type ImportSourceTab,
  ImportSourceTabs,
} from './campaign-content-import-dialog-parts';

type CampaignContentImportDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  campaign: Campaign;
  onFrameImport: (frame: CampaignFrame) => void;
  onEntitiesImported: () => void | Promise<void>;
};

const TEMPLATE_OPTIONS = CAMPAIGN_FRAME_TEMPLATES.filter(t => t.id !== 'blank');

function toggleSection<T>(prev: Set<T>, section: T, checked: boolean): Set<T> {
  const next = new Set(prev);
  if (checked) next.add(section);
  else next.delete(section);
  return next;
}

// Returns the merged frame, or null when the import failed and must abort.
async function importFrameSections({
  sourceTab,
  templateId,
  campaignId,
  mode,
  frame,
  frameSections,
}: {
  sourceTab: ImportSourceTab;
  templateId: string;
  campaignId: string;
  mode: CampaignImportMode;
  frame: CampaignFrame;
  frameSections: FrameImportSection[];
}): Promise<CampaignFrame | null> {
  if (sourceTab === 'template') {
    const imported = importFrameFromTemplate(
      frame,
      templateId,
      frameSections,
      mode
    );
    if (!imported) {
      toast.error('Could not import frame content from that template');
      return null;
    }
    return imported;
  }
  const source = await getCampaign(campaignId);
  if (!source) {
    toast.error('Source campaign not found');
    return null;
  }
  const imported = importFrameFromCampaign(
    frame,
    source.frame,
    frameSections,
    mode
  );
  if (!imported) {
    toast.error('Could not import frame content');
    return null;
  }
  return imported;
}

async function importEntitySections({
  sourceTab,
  campaignId,
  campaign,
  entitySections,
  mode,
  onEntitiesImported,
}: {
  sourceTab: ImportSourceTab;
  campaignId: string;
  campaign: Campaign;
  entitySections: EntityImportSection[];
  mode: CampaignImportMode;
  onEntitiesImported: () => void | Promise<void>;
}): Promise<boolean> {
  if (sourceTab === 'template') {
    toast.message(
      'World entities (NPCs, locations, etc.) can only be imported from another campaign you run.'
    );
    return true;
  }
  const source = await getCampaign(campaignId);
  if (!source) {
    toast.error('Source campaign not found');
    return false;
  }
  await importCampaignEntities(campaign.id, source, entitySections, mode);
  await onEntitiesImported();
  return true;
}

export function CampaignContentImportDialog({
  open,
  onOpenChange,
  campaign,
  onFrameImport,
  onEntitiesImported,
}: CampaignContentImportDialogProps) {
  const [sourceTab, setSourceTab] = useState<ImportSourceTab>('template');
  const [templateId, setTemplateId] = useState('');
  const [campaignId, setCampaignId] = useState('');
  const [mode, setMode] = useState<CampaignImportMode>('merge');
  const [frameSections, setFrameSections] = useState<Set<FrameImportSection>>(
    () => new Set()
  );
  const [entitySections, setEntitySections] = useState<
    Set<EntityImportSection>
  >(() => new Set());
  const [importing, setImporting] = useState(false);

  const { data: otherCampaigns = [], isLoading: loadingCampaigns } = useQuery({
    queryKey: ['campaigns', 'import-sources', campaign.id],
    queryFn: async () => {
      const list = await listCampaigns();
      return list.filter(c => c.id !== campaign.id);
    },
    enabled: open,
    staleTime: 60_000,
  });

  const selectedTemplate = useMemo(
    () => TEMPLATE_OPTIONS.find(t => t.id === templateId),
    [templateId]
  );

  const selectedCampaign = useMemo(
    () => otherCampaigns.find(c => c.id === campaignId),
    [otherCampaigns, campaignId]
  );

  const previewFrame =
    sourceTab === 'template' ? selectedTemplate : selectedCampaign?.frame;
  const previewCampaign =
    sourceTab === 'campaign' ? selectedCampaign : undefined;

  const canImport =
    (frameSections.size > 0 || entitySections.size > 0) &&
    ((sourceTab === 'template' && templateId) ||
      (sourceTab === 'campaign' && campaignId));

  const handleImport = async () => {
    if (!canImport) return;
    setImporting(true);
    try {
      const frameList = [...frameSections];
      if (frameList.length > 0) {
        const nextFrame = await importFrameSections({
          sourceTab,
          templateId,
          campaignId,
          mode,
          frame: campaign.frame,
          frameSections: frameList,
        });
        if (!nextFrame) return;
        onFrameImport(nextFrame);
      }

      const entityList = [...entitySections];
      if (entityList.length > 0) {
        const imported = await importEntitySections({
          sourceTab,
          campaignId,
          campaign,
          entitySections: entityList,
          mode,
          onEntitiesImported,
        });
        if (!imported) return;
      }

      const sourceName =
        sourceTab === 'template'
          ? selectedTemplate?.name
          : selectedCampaign?.name;
      toast.success(`Imported content from ${sourceName ?? 'source'}`);
      onOpenChange(false);
      setFrameSections(new Set());
      setEntitySections(new Set());
      setTemplateId('');
      setCampaignId('');
    } catch {
      toast.error('Import failed — try again');
    } finally {
      setImporting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[min(90vh,720px)] max-w-lg flex-col gap-0 overflow-hidden p-0 sm:max-w-xl">
        <DialogHeader className="border-border/60 space-y-1 border-b px-5 py-4">
          <DialogTitle className="flex items-center gap-2 text-base">
            <Library className="size-4" />
            Import campaign content
          </DialogTitle>
          <DialogDescription>
            Pull frame text, guidance, mechanics, or world entities from a
            published frame or another campaign you run. Merge adds alongside
            existing content; replace overwrites the selected sections.
          </DialogDescription>
        </DialogHeader>

        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-5 py-4">
          <ImportSourceTabs
            sourceTab={sourceTab}
            onSourceTabChange={setSourceTab}
            templateId={templateId}
            onTemplateIdChange={setTemplateId}
            campaignId={campaignId}
            onCampaignIdChange={setCampaignId}
            templateOptions={TEMPLATE_OPTIONS}
            otherCampaigns={otherCampaigns}
            loadingCampaigns={loadingCampaigns}
          />

          <ImportModeSelect mode={mode} onModeChange={setMode} />

          <FrameSectionsBlock
            previewFrame={previewFrame}
            frameSections={frameSections}
            onToggle={(section, checked) =>
              setFrameSections(prev => toggleSection(prev, section, checked))
            }
            onSelectAll={() => setFrameSections(new Set(ALL_FRAME_SECTIONS))}
            onClear={() => setFrameSections(new Set())}
          />

          <EntitySectionsBlock
            sourceTab={sourceTab}
            previewCampaign={previewCampaign}
            entitySections={entitySections}
            onToggle={(section, checked) =>
              setEntitySections(prev => toggleSection(prev, section, checked))
            }
            onSelectAll={() => setEntitySections(new Set(ALL_ENTITY_SECTIONS))}
            onClear={() => setEntitySections(new Set())}
          />
        </div>

        <DialogFooter className="border-border/60 border-t px-5 py-4">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>
          <Button
            type="button"
            disabled={!canImport || importing}
            onClick={() => void handleImport()}
          >
            <Download className="mr-1.5 size-4" />
            {importing ? 'Importing…' : 'Import selected'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
