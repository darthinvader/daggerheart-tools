/**
 * Campaign detail — Overview tab (pitch, tone, themes, touchstones, overview).
 */
import {
  Globe,
  HelpCircle,
  MessageSquare,
  Music,
  Palette,
  Target,
} from 'lucide-react';

import { TagInput } from '@/components/campaign-detail/tag-input';
import { TabsContent } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import {
  CAMPAIGN_THEME_OPTIONS,
  CAMPAIGN_TONE_OPTIONS,
} from '@/lib/data/campaign-frames';

import type { FrameTabProps } from './tab-contents-shared';

export function OverviewTabContent({
  frame,
  updateFrame,
  onBlur,
}: FrameTabProps) {
  return (
    <TabsContent value="overview" className="space-y-6">
      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <MessageSquare className="h-4 w-4 text-blue-500" />
          <h3 className="text-sm font-semibold">Campaign Pitch</h3>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <HelpCircle className="text-muted-foreground h-3.5 w-3.5 cursor-help" />
              </TooltipTrigger>
              <TooltipContent side="right" className="max-w-xs">
                <p>
                  A compelling 2-3 sentence hook to present to players. Think
                  movie trailer pitch!
                </p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
        <Textarea
          value={frame.pitch}
          onChange={e => updateFrame({ pitch: e.target.value })}
          onBlur={onBlur}
          rows={3}
          placeholder="Describe your campaign in a few sentences..."
        />
      </div>

      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <Palette className="h-4 w-4 text-purple-500" />
          <h3 className="text-sm font-semibold">Tone & Feel</h3>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <HelpCircle className="text-muted-foreground h-3.5 w-3.5 cursor-help" />
              </TooltipTrigger>
              <TooltipContent side="right" className="max-w-xs">
                <p>
                  Keywords like "gritty", "heroic", "mysterious", or "whimsical"
                  that set the mood.
                </p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
        <TagInput
          tags={frame.toneAndFeel}
          onChange={tags => updateFrame({ toneAndFeel: tags })}
          onBlur={onBlur}
          suggestions={CAMPAIGN_TONE_OPTIONS}
          placeholder="Add tone words..."
        />
      </div>

      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <Target className="h-4 w-4 text-red-500" />
          <h3 className="text-sm font-semibold">Themes</h3>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <HelpCircle className="text-muted-foreground h-3.5 w-3.5 cursor-help" />
              </TooltipTrigger>
              <TooltipContent side="right" className="max-w-xs">
                <p>
                  Core ideas explored: redemption, sacrifice, found family,
                  corruption, etc.
                </p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
        <TagInput
          tags={frame.themes}
          onChange={tags => updateFrame({ themes: tags })}
          onBlur={onBlur}
          suggestions={CAMPAIGN_THEME_OPTIONS}
          placeholder="Add themes..."
        />
      </div>

      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <Music className="h-4 w-4 text-amber-500" />
          <h3 className="text-sm font-semibold">Touchstones</h3>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <HelpCircle className="text-muted-foreground h-3.5 w-3.5 cursor-help" />
              </TooltipTrigger>
              <TooltipContent side="right" className="max-w-xs">
                <p>
                  Movies, books, games, or shows that inspired this campaign.
                  Helps players understand the vibe!
                </p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
        <TagInput
          tags={frame.touchstones}
          onChange={tags => updateFrame({ touchstones: tags })}
          onBlur={onBlur}
          placeholder="Add movies, books, games..."
        />
      </div>

      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <Globe className="h-4 w-4 text-emerald-500" />
          <h3 className="text-sm font-semibold">Overview</h3>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <HelpCircle className="text-muted-foreground h-3.5 w-3.5 cursor-help" />
              </TooltipTrigger>
              <TooltipContent side="right" className="max-w-xs">
                <p>
                  The world state, recent history, and current events that
                  players should know.
                </p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
        <Textarea
          value={frame.overview}
          onChange={e => updateFrame({ overview: e.target.value })}
          onBlur={onBlur}
          rows={5}
          placeholder="Describe the setting, history, and current situation..."
        />
      </div>
    </TabsContent>
  );
}
