/**
 * Campaign detail — Mechanics tab (custom house rules / moves).
 */
import { Cog, HelpCircle } from 'lucide-react';

import { EditableMechanics } from '@/components/campaign-detail/editable-mechanics';
import { TabsContent } from '@/components/ui/tabs';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

import type { FrameTabProps } from './tab-contents-shared';

export function MechanicsTabContent({
  frame,
  updateFrame,
  onBlur,
}: FrameTabProps) {
  return (
    <TabsContent value="mechanics" className="space-y-6">
      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <Cog className="h-4 w-4 text-slate-500" />
          <h3 className="text-sm font-semibold">Custom Mechanics</h3>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <HelpCircle className="text-muted-foreground h-3.5 w-3.5 cursor-help" />
              </TooltipTrigger>
              <TooltipContent side="right" className="max-w-xs">
                <p>
                  House rules, custom moves, or unique systems for this
                  campaign. Keep players informed!
                </p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
        <p className="text-muted-foreground text-xs">
          Special rules unique to this campaign
        </p>
        <EditableMechanics
          mechanics={frame.mechanics}
          onChange={mechanics => updateFrame({ mechanics })}
          onBlur={onBlur}
        />
      </div>
    </TabsContent>
  );
}
