/**
 * NPC card sections — header.
 *
 * Collapsible card header with avatar, name/title, status + disposition
 * badges, faction/role chips, expand chevron, and the delete trigger.
 */
import { ChevronDown, Trash2 } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { CardHeader } from '@/components/ui/card';
import { CollapsibleTrigger } from '@/components/ui/collapsible';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import type { CampaignNPC } from '@/lib/schemas/campaign';

import { EntityAvatar } from './entity-avatar';
import type {
  NPCDispositionOption,
  NPCStatusOption,
} from './npc-card-sections-constants';

interface HeaderSectionProps {
  localNPC: CampaignNPC;
  isExpanded: boolean;
  statusInfo?: NPCStatusOption;
  dispositionInfo?: NPCDispositionOption;
  onOpenDeleteModal: () => void;
}

export function NPCCardHeader({
  localNPC,
  isExpanded,
  statusInfo,
  dispositionInfo,
  onOpenDeleteModal,
}: HeaderSectionProps) {
  const accentColor = statusInfo?.color
    ? statusInfo.color
        .split(' ')[0]
        .replace('bg-', 'border-l-')
        .replace('/20', '-500')
    : 'border-l-gray-400';

  return (
    <CardHeader
      className={`border-l-4 ${accentColor} bg-muted/20 hover:bg-muted/40 py-3 transition-colors`}
    >
      <div className="flex items-center justify-between gap-2">
        <CollapsibleTrigger asChild>
          <Button variant="ghost" className="h-auto flex-1 justify-start p-0">
            <div className="flex items-center gap-3">
              <EntityAvatar
                name={localNPC.name}
                colorClass={
                  statusInfo?.color
                    ? `${statusInfo.color.replace('text-', 'bg-').replace('500', '100').replace('600', '100').replace('700', '100')} ${statusInfo.color}`
                    : 'bg-primary/10 text-primary'
                }
              />
              <div className="text-left">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold">{localNPC.name}</span>
                  {localNPC.titleRole && (
                    <span className="text-muted-foreground text-sm">
                      {localNPC.titleRole}
                    </span>
                  )}
                </div>
                <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                  <Badge
                    variant="outline"
                    className={`text-[10px] font-medium ${statusInfo?.color ?? ''}`}
                  >
                    {statusInfo?.label ?? localNPC.status}
                  </Badge>
                  {dispositionInfo && (
                    <Badge
                      variant="outline"
                      className={`text-[10px] font-medium ${dispositionInfo.color}`}
                    >
                      {dispositionInfo.label}
                    </Badge>
                  )}
                  {localNPC.faction && (
                    <span className="text-muted-foreground text-xs">
                      {localNPC.faction}
                    </span>
                  )}
                  {localNPC.role && localNPC.role !== 'neutral' && (
                    <Badge variant="secondary" className="text-[10px]">
                      {localNPC.role}
                    </Badge>
                  )}
                </div>
              </div>
              <ChevronDown
                className={`text-muted-foreground ml-auto h-4 w-4 flex-shrink-0 transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`}
              />
            </div>
          </Button>
        </CollapsibleTrigger>
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                aria-label="Delete"
                className="text-destructive hover:bg-destructive/10 h-8 w-8 flex-shrink-0"
                onClick={e => {
                  e.stopPropagation();
                  onOpenDeleteModal();
                }}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Delete Character</TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </div>
    </CardHeader>
  );
}
