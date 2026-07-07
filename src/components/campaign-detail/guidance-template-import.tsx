import { Download } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  CAMPAIGN_FRAME_TEMPLATES,
  cloneGuidanceFromTemplate,
} from '@/lib/data/campaign-frames';
import type { CampaignFrame } from '@/lib/schemas/campaign';

const IMPORTABLE_TEMPLATES = CAMPAIGN_FRAME_TEMPLATES.filter(
  t =>
    t.id !== 'blank' &&
    (t.communityGuidance.length > 0 ||
      t.ancestryGuidance.length > 0 ||
      t.classGuidance.length > 0)
);

interface GuidanceTemplateImportProps {
  frame: CampaignFrame;
  onImport: (updates: Partial<CampaignFrame>) => void;
}

export function GuidanceTemplateImport({
  frame,
  onImport,
}: GuidanceTemplateImportProps) {
  const [selectedId, setSelectedId] = useState<string>('');

  if (IMPORTABLE_TEMPLATES.length === 0) return null;

  const handleImport = () => {
    if (!selectedId) return;
    const cloned = cloneGuidanceFromTemplate(selectedId);
    if (!cloned) {
      toast.error('Could not load guidance from that frame');
      return;
    }

    const total =
      cloned.communityGuidance.length +
      cloned.ancestryGuidance.length +
      cloned.classGuidance.length;
    if (total === 0) {
      toast.message('That frame has no character creation guidance');
      return;
    }

    onImport({
      communityGuidance: [
        ...frame.communityGuidance,
        ...cloned.communityGuidance,
      ],
      ancestryGuidance: [...frame.ancestryGuidance, ...cloned.ancestryGuidance],
      classGuidance: [...frame.classGuidance, ...cloned.classGuidance],
    });

    const template = IMPORTABLE_TEMPLATES.find(t => t.id === selectedId);
    toast.success(
      `Added ${total} guidance entries from ${template?.name ?? 'frame'}`
    );
    setSelectedId('');
  };

  return (
    <div className="bg-muted/25 flex flex-col gap-3 rounded-lg border border-dashed p-3 sm:flex-row sm:items-end">
      <div className="min-w-0 flex-1 space-y-1.5">
        <Label className="text-xs">Import from published frame</Label>
        <Select value={selectedId} onValueChange={setSelectedId}>
          <SelectTrigger className="bg-background w-full">
            <SelectValue placeholder="Choose a rulebook frame…" />
          </SelectTrigger>
          <SelectContent>
            {IMPORTABLE_TEMPLATES.map(template => (
              <SelectItem key={template.id} value={template.id}>
                {template.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <Button
        type="button"
        variant="secondary"
        className="shrink-0"
        disabled={!selectedId}
        onClick={handleImport}
      >
        <Download className="mr-1.5 size-4" />
        Import guidance
      </Button>
    </div>
  );
}
