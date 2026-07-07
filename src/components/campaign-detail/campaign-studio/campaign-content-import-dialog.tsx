import { useQuery } from '@tanstack/react-query';
import { Download, Library } from 'lucide-react';
import { useMemo, useState } from 'react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  getCampaign,
  listCampaigns,
} from '@/features/campaigns/campaign-storage/campaign-crud';
import { importCampaignEntities } from '@/features/campaigns/campaign-storage/campaign-import';
import {
  ALL_ENTITY_SECTIONS,
  ALL_FRAME_SECTIONS,
  type CampaignImportMode,
  countEntitySectionItems,
  countFrameSectionItems,
  ENTITY_IMPORT_SECTION_LABELS,
  type EntityImportSection,
  FRAME_IMPORT_SECTION_LABELS,
  type FrameImportSection,
  importFrameFromCampaign,
  importFrameFromTemplate,
} from '@/lib/campaign-studio/frame-import';
import { CAMPAIGN_FRAME_TEMPLATES } from '@/lib/data/campaign-frames';
import type { Campaign, CampaignFrame } from '@/lib/schemas/campaign';

type CampaignContentImportResult = {
  frame?: CampaignFrame;
  entitySections: EntityImportSection[];
  mode: CampaignImportMode;
};

type CampaignContentImportDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  campaign: Campaign;
  onFrameImport: (frame: CampaignFrame) => void;
  onEntitiesImported: () => void | Promise<void>;
};

const TEMPLATE_OPTIONS = CAMPAIGN_FRAME_TEMPLATES.filter(t => t.id !== 'blank');

export function CampaignContentImportDialog({
  open,
  onOpenChange,
  campaign,
  onFrameImport,
  onEntitiesImported,
}: CampaignContentImportDialogProps) {
  const [sourceTab, setSourceTab] = useState<'template' | 'campaign'>(
    'template'
  );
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

  const toggleFrameSection = (
    section: FrameImportSection,
    checked: boolean
  ) => {
    setFrameSections(prev => {
      const next = new Set(prev);
      if (checked) next.add(section);
      else next.delete(section);
      return next;
    });
  };

  const toggleEntitySection = (
    section: EntityImportSection,
    checked: boolean
  ) => {
    setEntitySections(prev => {
      const next = new Set(prev);
      if (checked) next.add(section);
      else next.delete(section);
      return next;
    });
  };

  const selectAllFrame = () => setFrameSections(new Set(ALL_FRAME_SECTIONS));
  const clearFrame = () => setFrameSections(new Set());
  const selectAllEntities = () =>
    setEntitySections(new Set(ALL_ENTITY_SECTIONS));
  const clearEntities = () => setEntitySections(new Set());

  const canImport =
    (frameSections.size > 0 || entitySections.size > 0) &&
    ((sourceTab === 'template' && templateId) ||
      (sourceTab === 'campaign' && campaignId));

  const handleImport = async () => {
    if (!canImport) return;
    setImporting(true);
    try {
      let nextFrame = campaign.frame;
      const frameList = [...frameSections];

      if (frameList.length > 0) {
        if (sourceTab === 'template') {
          const imported = importFrameFromTemplate(
            campaign.frame,
            templateId,
            frameList,
            mode
          );
          if (!imported) {
            toast.error('Could not import frame content from that template');
            return;
          }
          nextFrame = imported;
        } else {
          const source = await getCampaign(campaignId);
          if (!source) {
            toast.error('Source campaign not found');
            return;
          }
          const imported = importFrameFromCampaign(
            campaign.frame,
            source.frame,
            frameList,
            mode
          );
          if (!imported) {
            toast.error('Could not import frame content');
            return;
          }
          nextFrame = imported;
        }
        onFrameImport(nextFrame);
      }

      const entityList = [...entitySections];
      if (entityList.length > 0) {
        if (sourceTab === 'template') {
          toast.message(
            'World entities (NPCs, locations, etc.) can only be imported from another campaign you run.'
          );
        } else {
          const source = await getCampaign(campaignId);
          if (!source) {
            toast.error('Source campaign not found');
            return;
          }
          await importCampaignEntities(campaign.id, source, entityList, mode);
          await onEntitiesImported();
        }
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
          <Tabs
            value={sourceTab}
            onValueChange={v => setSourceTab(v as 'template' | 'campaign')}
          >
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="template">Published frame</TabsTrigger>
              <TabsTrigger value="campaign">My campaigns</TabsTrigger>
            </TabsList>

            <TabsContent value="template" className="mt-3 space-y-2">
              <Label className="text-xs">Rulebook frame</Label>
              <Select value={templateId} onValueChange={setTemplateId}>
                <SelectTrigger className="bg-background w-full">
                  <SelectValue placeholder="Choose Witherwild, Beast Feast…" />
                </SelectTrigger>
                <SelectContent>
                  {TEMPLATE_OPTIONS.map(template => (
                    <SelectItem key={template.id} value={template.id}>
                      {template.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </TabsContent>

            <TabsContent value="campaign" className="mt-3 space-y-2">
              <Label className="text-xs">Another campaign</Label>
              <Select
                value={campaignId}
                onValueChange={setCampaignId}
                disabled={loadingCampaigns}
              >
                <SelectTrigger className="bg-background w-full">
                  <SelectValue
                    placeholder={
                      loadingCampaigns
                        ? 'Loading campaigns…'
                        : otherCampaigns.length
                          ? 'Choose a campaign…'
                          : 'No other campaigns yet'
                    }
                  />
                </SelectTrigger>
                <SelectContent>
                  {otherCampaigns.map(c => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </TabsContent>
          </Tabs>

          <div className="space-y-2">
            <Label className="text-xs">Import mode</Label>
            <Select
              value={mode}
              onValueChange={v => setMode(v as CampaignImportMode)}
            >
              <SelectTrigger className="bg-background w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="merge">
                  Merge — append lists, fill empty text fields
                </SelectItem>
                <SelectItem value="replace">
                  Replace — overwrite selected sections
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <Label className="text-xs">Campaign frame</Label>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-7 px-2 text-[11px]"
                  onClick={selectAllFrame}
                >
                  All
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-7 px-2 text-[11px]"
                  onClick={clearFrame}
                >
                  Clear
                </Button>
              </div>
            </div>
            <div className="border-border/60 bg-muted/15 grid gap-2 rounded-lg border p-3 sm:grid-cols-2">
              {ALL_FRAME_SECTIONS.map(section => {
                const count = previewFrame
                  ? countFrameSectionItems(previewFrame, section)
                  : 0;
                return (
                  <label
                    key={section}
                    className="hover:bg-muted/40 flex cursor-pointer items-start gap-2 rounded-md p-1.5 text-sm"
                  >
                    <Checkbox
                      checked={frameSections.has(section)}
                      onCheckedChange={checked =>
                        toggleFrameSection(section, checked === true)
                      }
                      className="mt-0.5"
                    />
                    <span className="min-w-0 flex-1 leading-snug">
                      {FRAME_IMPORT_SECTION_LABELS[section]}
                      {previewFrame ? (
                        <span className="text-muted-foreground ml-1 text-[11px] tabular-nums">
                          ({count})
                        </span>
                      ) : null}
                    </span>
                  </label>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <Label className="text-xs">World & prep</Label>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-7 px-2 text-[11px]"
                  onClick={selectAllEntities}
                  disabled={sourceTab === 'template'}
                >
                  All
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-7 px-2 text-[11px]"
                  onClick={clearEntities}
                >
                  Clear
                </Button>
              </div>
            </div>
            {sourceTab === 'template' ? (
              <p className="text-muted-foreground text-xs">
                NPCs, locations, quests, and other world entities import from
                another campaign — switch to the My campaigns tab.
              </p>
            ) : null}
            <div className="border-border/60 bg-muted/15 grid gap-2 rounded-lg border p-3 sm:grid-cols-2">
              {ALL_ENTITY_SECTIONS.map(section => {
                const count = previewCampaign
                  ? countEntitySectionItems(previewCampaign, section)
                  : 0;
                const disabled = sourceTab === 'template';
                return (
                  <label
                    key={section}
                    className="hover:bg-muted/40 flex cursor-pointer items-start gap-2 rounded-md p-1.5 text-sm data-[disabled=true]:cursor-not-allowed data-[disabled=true]:opacity-50"
                    data-disabled={disabled}
                  >
                    <Checkbox
                      checked={entitySections.has(section)}
                      disabled={disabled}
                      onCheckedChange={checked =>
                        toggleEntitySection(section, checked === true)
                      }
                      className="mt-0.5"
                    />
                    <span className="min-w-0 flex-1 leading-snug">
                      {ENTITY_IMPORT_SECTION_LABELS[section]}
                      {previewCampaign ? (
                        <span className="text-muted-foreground ml-1 text-[11px] tabular-nums">
                          ({count})
                        </span>
                      ) : null}
                    </span>
                  </label>
                );
              })}
            </div>
          </div>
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
