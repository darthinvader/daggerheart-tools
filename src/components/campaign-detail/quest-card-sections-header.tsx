/**
 * Quest card sections — collapsible card header.
 *
 * Avatar, title, status/priority badges, objective progress, expand chevron,
 * and the delete trigger.
 */
import { ChevronDown, Target, Trash2 } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { CardHeader } from '@/components/ui/card';
import { CollapsibleTrigger } from '@/components/ui/collapsible';
import { Progress } from '@/components/ui/progress';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import type { CampaignQuest } from '@/lib/schemas/campaign';

import { EntityAvatar } from './entity-avatar';
import {
  QUEST_PRIORITY_OPTIONS,
  QUEST_STATUS_OPTIONS,
  QUEST_TYPE_OPTIONS,
} from './quest-card-sections-constants';

interface QuestCardHeaderProps {
  quest: CampaignQuest;
  isExpanded: boolean;
  completedCount: number;
  totalCount: number;
  onOpenDeleteModal: () => void;
}

export function QuestCardHeader({
  quest,
  isExpanded,
  completedCount,
  totalCount,
  onOpenDeleteModal,
}: QuestCardHeaderProps) {
  const typeInfo = QUEST_TYPE_OPTIONS.find(t => t.value === quest.type);
  const statusInfo = QUEST_STATUS_OPTIONS.find(s => s.value === quest.status);
  const priorityInfo = QUEST_PRIORITY_OPTIONS.find(
    p => p.value === quest.priority
  );

  const accentColor = typeInfo?.color
    ? typeInfo.color
        .split(' ')[0]
        .replace('bg-', 'border-l-')
        .replace('/20', '-500')
    : 'border-l-amber-500';

  return (
    <CardHeader
      className={`border-l-4 ${accentColor} bg-muted/20 hover:bg-muted/40 py-3 transition-colors`}
    >
      <div className="flex items-center justify-between gap-2">
        <CollapsibleTrigger asChild>
          <Button variant="ghost" className="h-auto flex-1 justify-start p-0">
            <div className="flex items-center gap-3">
              <EntityAvatar
                name={quest.title}
                colorClass={
                  typeInfo?.color
                    ? `${typeInfo.color.replace('text-', 'bg-').replace('500', '100').replace('600', '100')} ${typeInfo.color}`
                    : 'bg-primary/10 text-primary'
                }
                icon={
                  <Target className={`h-5 w-5 ${priorityInfo?.color ?? ''}`} />
                }
              />
              <div className="text-left">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold">{quest.title}</span>
                  <Badge
                    variant="outline"
                    className={`text-[10px] font-medium ${statusInfo?.color ?? ''}`}
                  >
                    {statusInfo?.icon && (
                      <statusInfo.icon className="mr-1 h-3 w-3" />
                    )}
                    {statusInfo?.label ?? quest.status}
                  </Badge>
                  {priorityInfo && priorityInfo.value !== 'medium' && (
                    <Badge
                      variant="outline"
                      className={`text-[10px] font-medium ${priorityInfo.color}`}
                    >
                      {priorityInfo.label}
                    </Badge>
                  )}
                </div>
                <div className="text-muted-foreground mt-1 flex items-center gap-2 text-sm">
                  <span>{typeInfo?.label ?? 'Quest'}</span>
                  {totalCount > 0 && (
                    <span className="flex items-center gap-1.5">
                      <span>•</span>
                      <Progress
                        value={(completedCount / totalCount) * 100}
                        className="h-1.5 w-16"
                      />
                      <span className="text-xs">
                        {completedCount}/{totalCount}
                      </span>
                    </span>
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
            <TooltipContent>Delete Quest</TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </div>
    </CardHeader>
  );
}
