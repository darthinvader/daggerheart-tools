import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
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
  ALL_ENTITY_SECTIONS,
  ALL_FRAME_SECTIONS,
  type CampaignImportMode,
  countEntitySectionItems,
  countFrameSectionItems,
  ENTITY_IMPORT_SECTION_LABELS,
  type EntityImportSection,
  FRAME_IMPORT_SECTION_LABELS,
  type FrameImportSection,
} from '@/lib/campaign-studio/frame-import';
import { CAMPAIGN_FRAME_TEMPLATES } from '@/lib/data/campaign-frames';
import type { Campaign, CampaignFrame } from '@/lib/schemas/campaign';

export type ImportSourceTab = 'template' | 'campaign';

function SectionBulkButtons({
  onSelectAll,
  onClear,
  selectAllDisabled = false,
}: {
  onSelectAll: () => void;
  onClear: () => void;
  selectAllDisabled?: boolean;
}) {
  return (
    <div className="flex gap-2">
      <Button
        type="button"
        variant="ghost"
        size="sm"
        className="h-7 px-2 text-[11px]"
        onClick={onSelectAll}
        disabled={selectAllDisabled}
      >
        All
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        className="h-7 px-2 text-[11px]"
        onClick={onClear}
      >
        Clear
      </Button>
    </div>
  );
}

type SourceTabsProps = {
  sourceTab: ImportSourceTab;
  onSourceTabChange: (tab: ImportSourceTab) => void;
  templateId: string;
  onTemplateIdChange: (id: string) => void;
  campaignId: string;
  onCampaignIdChange: (id: string) => void;
  templateOptions: typeof CAMPAIGN_FRAME_TEMPLATES;
  otherCampaigns: Campaign[];
  loadingCampaigns: boolean;
};

export function ImportSourceTabs({
  sourceTab,
  onSourceTabChange,
  templateId,
  onTemplateIdChange,
  campaignId,
  onCampaignIdChange,
  templateOptions,
  otherCampaigns,
  loadingCampaigns,
}: SourceTabsProps) {
  return (
    <Tabs
      value={sourceTab}
      onValueChange={v => onSourceTabChange(v as ImportSourceTab)}
    >
      <TabsList className="grid w-full grid-cols-2">
        <TabsTrigger value="template">Published frame</TabsTrigger>
        <TabsTrigger value="campaign">My campaigns</TabsTrigger>
      </TabsList>

      <TabsContent value="template" className="mt-3 space-y-2">
        <Label className="text-xs">Rulebook frame</Label>
        <Select value={templateId} onValueChange={onTemplateIdChange}>
          <SelectTrigger className="bg-background w-full">
            <SelectValue placeholder="Choose Witherwild, Beast Feast…" />
          </SelectTrigger>
          <SelectContent>
            {templateOptions.map(template => (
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
          onValueChange={onCampaignIdChange}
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
  );
}

export function ImportModeSelect({
  mode,
  onModeChange,
}: {
  mode: CampaignImportMode;
  onModeChange: (mode: CampaignImportMode) => void;
}) {
  return (
    <div className="space-y-2">
      <Label className="text-xs">Import mode</Label>
      <Select
        value={mode}
        onValueChange={v => onModeChange(v as CampaignImportMode)}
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
  );
}

type FrameSectionsBlockProps = {
  previewFrame: CampaignFrame | undefined;
  frameSections: Set<FrameImportSection>;
  onToggle: (section: FrameImportSection, checked: boolean) => void;
  onSelectAll: () => void;
  onClear: () => void;
};

export function FrameSectionsBlock({
  previewFrame,
  frameSections,
  onToggle,
  onSelectAll,
  onClear,
}: FrameSectionsBlockProps) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <Label className="text-xs">Campaign frame</Label>
        <SectionBulkButtons onSelectAll={onSelectAll} onClear={onClear} />
      </div>
      <div className="border-border/60 bg-muted/15 grid gap-2 rounded-lg border p-3 sm:grid-cols-2">
        {ALL_FRAME_SECTIONS.map(section => (
          <FrameSectionRow
            key={section}
            section={section}
            previewFrame={previewFrame}
            checked={frameSections.has(section)}
            onToggle={onToggle}
          />
        ))}
      </div>
    </div>
  );
}

function FrameSectionRow({
  section,
  previewFrame,
  checked,
  onToggle,
}: {
  section: FrameImportSection;
  previewFrame: CampaignFrame | undefined;
  checked: boolean;
  onToggle: (section: FrameImportSection, checked: boolean) => void;
}) {
  const count = previewFrame
    ? countFrameSectionItems(previewFrame, section)
    : 0;
  return (
    <label className="hover:bg-muted/40 flex cursor-pointer items-start gap-2 rounded-md p-1.5 text-sm">
      <Checkbox
        checked={checked}
        onCheckedChange={value => onToggle(section, value === true)}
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
}

type EntitySectionsBlockProps = {
  sourceTab: ImportSourceTab;
  previewCampaign: Campaign | undefined;
  entitySections: Set<EntityImportSection>;
  onToggle: (section: EntityImportSection, checked: boolean) => void;
  onSelectAll: () => void;
  onClear: () => void;
};

export function EntitySectionsBlock({
  sourceTab,
  previewCampaign,
  entitySections,
  onToggle,
  onSelectAll,
  onClear,
}: EntitySectionsBlockProps) {
  const disabled = sourceTab === 'template';
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <Label className="text-xs">World & prep</Label>
        <SectionBulkButtons
          onSelectAll={onSelectAll}
          onClear={onClear}
          selectAllDisabled={disabled}
        />
      </div>
      {disabled ? (
        <p className="text-muted-foreground text-xs">
          NPCs, locations, quests, and other world entities import from another
          campaign — switch to the My campaigns tab.
        </p>
      ) : null}
      <div className="border-border/60 bg-muted/15 grid gap-2 rounded-lg border p-3 sm:grid-cols-2">
        {ALL_ENTITY_SECTIONS.map(section => (
          <EntitySectionRow
            key={section}
            section={section}
            previewCampaign={previewCampaign}
            checked={entitySections.has(section)}
            disabled={disabled}
            onToggle={onToggle}
          />
        ))}
      </div>
    </div>
  );
}

function EntitySectionRow({
  section,
  previewCampaign,
  checked,
  disabled,
  onToggle,
}: {
  section: EntityImportSection;
  previewCampaign: Campaign | undefined;
  checked: boolean;
  disabled: boolean;
  onToggle: (section: EntityImportSection, checked: boolean) => void;
}) {
  const count = previewCampaign
    ? countEntitySectionItems(previewCampaign, section)
    : 0;
  return (
    <label
      className="hover:bg-muted/40 flex cursor-pointer items-start gap-2 rounded-md p-1.5 text-sm data-[disabled=true]:cursor-not-allowed data-[disabled=true]:opacity-50"
      data-disabled={disabled}
    >
      <Checkbox
        checked={checked}
        disabled={disabled}
        onCheckedChange={value => onToggle(section, value === true)}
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
}
