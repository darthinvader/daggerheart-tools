/**
 * Official content browser — view dialog.
 *
 * Compact header with type icon square + tone stripe, scrollable SRD detail
 * body routed by type, and a close/split-to-homebrew footer.
 */
import { Lightbulb, Split } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import type { Adversary } from '@/lib/schemas/adversaries';
import type { DomainCard } from '@/lib/schemas/domains';
import type { Environment } from '@/lib/schemas/environments';
import { cn } from '@/lib/utils';

import {
  AdversaryDetail,
  AncestryDetail,
  ClassDetail,
  CommunityDetail,
  DomainCardDetail,
  EnvironmentDetail,
  EquipmentDetail,
  ItemDetail,
  SubclassDetail,
} from './content-detail-views';
import { CONTENT_TYPE_CONFIG } from './homebrew-list-config';
import type { OfficialItem } from './use-official-content-filter';

interface OfficialViewDialogProps {
  item: OfficialItem | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onFork: () => void;
}

export function OfficialViewDialog({
  item,
  open,
  onOpenChange,
  onFork,
}: OfficialViewDialogProps) {
  if (!item) return null;
  const config = CONTENT_TYPE_CONFIG[item.type];
  const TypeIcon = config.icon;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="gap-0 overflow-hidden p-0 sm:max-w-3xl">
        {/* Tone stripe */}
        <div className={cn('h-0.5', config.stripe)} aria-hidden />

        {/* Compact header */}
        <div className="px-4 pt-3 sm:px-5">
          <DialogHeader className="flex-row items-start gap-2.5 space-y-0 text-left">
            <div
              className={cn(
                'flex size-7 shrink-0 items-center justify-center rounded-md',
                config.iconSquare
              )}
            >
              <TypeIcon className="size-3.5" aria-hidden />
            </div>
            <div className="min-w-0 flex-1">
              <DialogTitle className="truncate text-base">
                {item.name}
              </DialogTitle>
              <DialogDescription className="mt-0.5 text-xs">
                Official {config.singularLabel}
              </DialogDescription>
            </div>
          </DialogHeader>

          {/* Meta badge row */}
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            {item.tier && <Badge variant="outline">Tier {item.tier}</Badge>}
            {item.level != null && (
              <Badge variant="outline">Level {item.level}</Badge>
            )}
            {item.domain && <Badge variant="outline">{item.domain}</Badge>}
            {item.role && <Badge variant="outline">{item.role}</Badge>}
            {item.difficulty != null && (
              <Badge variant="outline">Difficulty {item.difficulty}</Badge>
            )}
            {item.category && <Badge variant="outline">{item.category}</Badge>}
          </div>
        </div>

        {/* Content */}
        <ScrollArea className="mt-3 max-h-[55vh] px-4 pb-4 sm:px-5">
          {item.type === 'adversary' && (
            <AdversaryDetail adv={item.rawData as Adversary} />
          )}
          {item.type === 'environment' && (
            <EnvironmentDetail env={item.rawData as Environment} />
          )}
          {item.type === 'domain_card' && (
            <DomainCardDetail card={item.rawData as DomainCard} />
          )}
          {item.type === 'class' && <ClassDetail raw={item.rawData} />}
          {item.type === 'subclass' && <SubclassDetail raw={item.rawData} />}
          {item.type === 'ancestry' && <AncestryDetail raw={item.rawData} />}
          {item.type === 'community' && <CommunityDetail raw={item.rawData} />}
          {item.type === 'equipment' && <EquipmentDetail raw={item.rawData} />}
          {item.type === 'item' && <ItemDetail raw={item.rawData} />}
        </ScrollArea>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t px-4 py-3 sm:px-5">
          <p className="text-muted-foreground flex items-center gap-1.5 text-[11px]">
            <Lightbulb className="size-3.5 text-violet-500" aria-hidden />
            Split this to open the editor with SRD design guidance and a balance
            report.
          </p>
          <div className="flex gap-1.5">
            <Button
              variant="outline"
              size="sm"
              className="h-7"
              onClick={() => onOpenChange(false)}
            >
              Close
            </Button>
            <Button size="sm" className="h-7" onClick={onFork}>
              <Split className="mr-1 size-3.5" aria-hidden />
              Split to Homebrew
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
