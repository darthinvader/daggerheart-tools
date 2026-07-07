import { Calendar, ChevronDown, FileText, Trash2 } from 'lucide-react';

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
import type { SessionNote } from '@/lib/schemas/campaign';

const SESSION_STATUS_CONFIG = {
  planned: {
    label: 'Planned',
    className: 'border-blue-300 text-blue-700 bg-blue-50',
  },
  'in-progress': {
    label: 'In Progress',
    className: 'border-amber-300 text-amber-700 bg-amber-50',
  },
  completed: {
    label: 'Completed',
    className: 'border-green-300 text-green-700 bg-green-50',
  },
} as const;

interface SessionCardHeaderProps {
  session: SessionNote;
  isExpanded: boolean;
  onDelete: () => void;
  onStatusChange?: (status: SessionNote['status']) => void;
  onGenerateRecap?: () => void;
}

export function SessionCardHeader({
  session,
  isExpanded,
  onDelete,
  onStatusChange,
  onGenerateRecap,
}: SessionCardHeaderProps) {
  const status = session.status ?? 'planned';
  const statusConfig = SESSION_STATUS_CONFIG[status];
  const accentColor =
    status === 'completed'
      ? 'border-l-green-500'
      : status === 'in-progress'
        ? 'border-l-amber-500'
        : 'border-l-blue-400';

  return (
    <CardHeader
      className={`border-l-4 ${accentColor} bg-muted/20 hover:bg-muted/40 py-3 transition-colors`}
    >
      <div className="flex items-center justify-between gap-2">
        <CollapsibleTrigger asChild>
          <Button variant="ghost" className="h-auto flex-1 justify-start p-0">
            <div className="flex items-center gap-3">
              <div
                className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full text-sm font-bold ${statusConfig.className.replace('border-', 'bg-').replace('text-', 'bg-').replace('700', '100').replace('50', '100')}`}
              >
                {session.sessionNumber}
              </div>
              <div className="text-left">
                <div className="font-semibold">{session.title}</div>
                <div className="text-muted-foreground mt-0.5 flex flex-wrap items-center gap-2 text-sm">
                  {session.date && (
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      {session.date}
                    </span>
                  )}
                  <Badge
                    variant="outline"
                    className={`text-[10px] font-medium ${statusConfig.className}`}
                  >
                    {statusConfig.label}
                  </Badge>
                  {(session.npcsInvolved?.length ?? 0) > 0 && (
                    <span className="text-xs">
                      {session.npcsInvolved?.length} NPCs
                    </span>
                  )}
                  {(session.locationIds?.length ?? 0) > 0 && (
                    <span className="text-xs">
                      {session.locationIds?.length} locations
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
        <div className="flex flex-shrink-0 items-center gap-1">
          {onGenerateRecap && (session.summary?.length ?? 0) < 20 && (
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Generate recap template"
                    className="h-8 w-8 text-amber-600 hover:bg-amber-50"
                    onClick={e => {
                      e.stopPropagation();
                      onGenerateRecap();
                    }}
                  >
                    <FileText className="h-4 w-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Generate Recap Template</TooltipContent>
              </Tooltip>
            </TooltipProvider>
          )}
          {onStatusChange && (
            <select
              aria-label="Session status"
              className="border-input bg-background text-foreground h-8 rounded-md border px-2 text-xs"
              value={status}
              onClick={e => e.stopPropagation()}
              onChange={e => {
                e.stopPropagation();
                onStatusChange(e.target.value as SessionNote['status']);
              }}
            >
              <option value="planned">Planned</option>
              <option value="in-progress">In Progress</option>
              <option value="completed">Completed</option>
            </select>
          )}
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Delete"
                  className="text-destructive hover:bg-destructive/10 h-8 w-8"
                  onClick={e => {
                    e.stopPropagation();
                    onDelete();
                  }}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Delete Session</TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
      </div>
    </CardHeader>
  );
}
