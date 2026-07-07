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
  cloneMechanicsFromTemplate,
} from '@/lib/data/campaign-frames';
import type { CampaignFrame } from '@/lib/schemas/campaign';

const IMPORTABLE_TEMPLATES = CAMPAIGN_FRAME_TEMPLATES.filter(
  t => t.id !== 'blank' && t.mechanics.length > 0
);

interface MechanicsTemplateImportProps {
  frame: CampaignFrame;
  onImport: (updates: Partial<CampaignFrame>) => void;
}

export function MechanicsTemplateImport({
  frame,
  onImport,
}: MechanicsTemplateImportProps) {
  const [selectedId, setSelectedId] = useState<string>('');

  if (IMPORTABLE_TEMPLATES.length === 0) return null;

  const handleImport = () => {
    if (!selectedId) return;
    const cloned = cloneMechanicsFromTemplate(selectedId);
    if (!cloned?.length) {
      toast.error('Could not load mechanics from that frame');
      return;
    }

    onImport({ mechanics: [...frame.mechanics, ...cloned] });

    const template = IMPORTABLE_TEMPLATES.find(t => t.id === selectedId);
    toast.success(
      `Added ${cloned.length} mechanic${cloned.length === 1 ? '' : 's'} from ${template?.name ?? 'frame'}`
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
                {template.name} ({template.mechanics.length})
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
        Import mechanics
      </Button>
    </div>
  );
}
