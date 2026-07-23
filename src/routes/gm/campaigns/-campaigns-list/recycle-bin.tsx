import { ChevronDown, FileText, RotateCcw, Trash2 } from 'lucide-react';

import { GmListRow, GmListStack } from '@/components/gm/gm-surface';
import { Button } from '@/components/ui/button';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import type { TrashedCampaign } from '../-use-campaigns-list-state';
import { getComplexityLabel } from './campaign-labels';

function formatDeletedDate(dateStr: string) {
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays} days ago`;
  return date.toLocaleDateString();
}

interface RecycleBinSectionProps {
  trashedCampaigns: TrashedCampaign[];
  trashOpen: boolean;
  onTrashOpenChange: (open: boolean) => void;
  onEmptyTrash: () => void;
  onRestore: (id: string) => void;
  onPermanentDelete: (campaign: TrashedCampaign) => void;
}

export function RecycleBinSection({
  trashedCampaigns,
  trashOpen,
  onTrashOpenChange,
  onEmptyTrash,
  onRestore,
  onPermanentDelete,
}: RecycleBinSectionProps) {
  if (trashedCampaigns.length === 0) return null;

  return (
    <Collapsible
      open={trashOpen}
      onOpenChange={onTrashOpenChange}
      className="mt-6"
    >
      <div className="mb-2 flex items-center justify-between gap-2">
        <CollapsibleTrigger asChild>
          <Button
            variant="ghost"
            size="sm"
            className="text-muted-foreground gap-2"
          >
            <Trash2 className="size-4" />
            Recycle bin ({trashedCampaigns.length})
            <ChevronDown
              className={`size-4 transition-transform ${trashOpen ? 'rotate-180' : ''}`}
            />
          </Button>
        </CollapsibleTrigger>
        {trashOpen ? (
          <Button
            variant="ghost"
            size="sm"
            className="text-destructive hover:bg-destructive/10"
            onClick={onEmptyTrash}
          >
            Empty trash
          </Button>
        ) : null}
      </div>
      <CollapsibleContent>
        <GmListStack className="opacity-80">
          {trashedCampaigns.map(campaign => {
            const complexity = getComplexityLabel(campaign.frame.complexity);
            return (
              <GmListRow
                key={campaign.id}
                stripeTone="rose"
                icon={FileText}
                title={campaign.name}
                subtitle={
                  <span className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase ${complexity.color}`}
                    >
                      {complexity.label}
                    </span>
                    <span className="text-muted-foreground text-xs">
                      Deleted {formatDeletedDate(campaign.deletedAt)}
                    </span>
                  </span>
                }
                trailing={
                  <div className="flex gap-0.5">
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="size-8 text-green-600 hover:bg-green-500/10"
                          onClick={() => onRestore(campaign.id)}
                        >
                          <RotateCcw className="size-4" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>Restore</TooltipContent>
                    </Tooltip>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-destructive hover:bg-destructive/10 size-8"
                          onClick={() => onPermanentDelete(campaign)}
                        >
                          <Trash2 className="size-4" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>Delete permanently</TooltipContent>
                    </Tooltip>
                  </div>
                }
              />
            );
          })}
        </GmListStack>
      </CollapsibleContent>
    </Collapsible>
  );
}
