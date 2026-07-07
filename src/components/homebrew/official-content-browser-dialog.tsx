/**
 * Official content browser — view dialog.
 *
 * Gradient header with badges, scrollable SRD detail body routed by type,
 * and a close/fork-to-homebrew footer.
 */
import { GitFork } from 'lucide-react';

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
import { TYPE_CONFIG, TYPE_GRADIENTS } from './official-content-browser-config';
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
  const config = TYPE_CONFIG[item.type];
  const gradient = TYPE_GRADIENTS[item.type];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl overflow-hidden p-0">
        {/* Gradient Header */}
        <div className={`bg-gradient-to-r p-6 ${gradient}`}>
          <div className="rounded-xl bg-black/25 p-4">
            <DialogHeader className="space-y-0">
              <DialogTitle className="text-xl font-bold text-white drop-shadow">
                {item.name}
              </DialogTitle>
              <DialogDescription className="text-white/80">
                Official {config.label.slice(0, -1)}
              </DialogDescription>
            </DialogHeader>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              {item.tier && (
                <Badge className="border-slate-900/40 bg-slate-900/80 text-white">
                  Tier {item.tier}
                </Badge>
              )}
              {item.level != null && (
                <Badge className="border-slate-900/40 bg-slate-900/80 text-white">
                  Level {item.level}
                </Badge>
              )}
              {item.domain && (
                <Badge className="border-slate-900/40 bg-slate-900/80 text-white">
                  {item.domain}
                </Badge>
              )}
              {item.role && (
                <Badge className="border-slate-900/40 bg-slate-900/80 text-white">
                  {item.role}
                </Badge>
              )}
              {item.difficulty != null && (
                <Badge className="border-slate-900/40 bg-slate-900/80 text-white">
                  Difficulty {item.difficulty}
                </Badge>
              )}
              {item.category && (
                <Badge className="border-slate-900/40 bg-slate-900/80 text-white">
                  {item.category}
                </Badge>
              )}
            </div>
          </div>
        </div>

        {/* Content */}
        <ScrollArea className="max-h-[50vh] p-6">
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
        <div className="flex justify-end gap-2 border-t p-4">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
          <Button onClick={onFork}>
            <GitFork className="mr-2 size-4" />
            Fork to Homebrew
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
