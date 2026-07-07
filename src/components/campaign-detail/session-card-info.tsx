import { Calendar, ChevronRight, Scroll, Sparkles, Trophy } from 'lucide-react';

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import type { SessionNote } from '@/lib/schemas/campaign';

interface SessionBasicInfoSectionProps {
  session: SessionNote;
  onTextChange: <K extends keyof SessionNote>(
    field: K,
    value: SessionNote[K]
  ) => void;
  onBlur: () => void;
  onDateChange: (value: string) => void;
}

export function SessionBasicInfoSection({
  session,
  onTextChange,
  onBlur,
  onDateChange,
}: SessionBasicInfoSectionProps) {
  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-1.5">
          <Label className="flex items-center gap-1.5 text-sm font-medium">
            <Scroll className="h-3.5 w-3.5" />
            Session Title
          </Label>
          <Input
            value={session.title}
            onChange={e => onTextChange('title', e.target.value)}
            onBlur={onBlur}
            placeholder="Session title..."
          />
        </div>
        <div className="space-y-1.5">
          <Label className="flex items-center gap-1.5 text-sm font-medium">
            <Calendar className="h-3.5 w-3.5" />
            Date Played
          </Label>
          <Input
            type="date"
            value={session.date ?? ''}
            onChange={e => onDateChange(e.target.value)}
          />
        </div>
      </div>

      <Collapsible>
        <CollapsibleTrigger className="flex w-full items-center gap-2 py-1">
          <ChevronRight className="h-4 w-4 transition-transform" />
          <span className="text-sm font-medium">Session Agenda</span>
          {!session.agenda && (
            <span className="text-muted-foreground text-xs">(empty)</span>
          )}
        </CollapsibleTrigger>
        <CollapsibleContent>
          <Textarea
            value={session.agenda ?? ''}
            onChange={e => onTextChange('agenda', e.target.value)}
            onBlur={onBlur}
            placeholder="Plan what you want to cover this session: scenes, encounters, key NPCs, story beats..."
            className="mt-1 min-h-[60px] text-sm"
          />
        </CollapsibleContent>
      </Collapsible>

      <div className="space-y-1.5">
        <Label className="flex items-center gap-1.5 text-sm font-medium">
          <Sparkles className="h-3.5 w-3.5 text-amber-500" />
          Session Summary
        </Label>
        <Textarea
          value={session.summary}
          onChange={e => onTextChange('summary', e.target.value)}
          onBlur={onBlur}
          rows={4}
          placeholder="What happened during this session..."
        />
      </div>
    </div>
  );
}

interface SessionQuestProgressSectionProps {
  questProgress: string;
  onTextChange: <K extends keyof SessionNote>(
    field: K,
    value: SessionNote[K]
  ) => void;
  onBlur: () => void;
}

export function SessionQuestProgressSection({
  questProgress,
  onTextChange,
  onBlur,
}: SessionQuestProgressSectionProps) {
  return (
    <div className="space-y-2">
      <Label className="text-xs">Quest/Story Progress Notes</Label>
      <Textarea
        value={questProgress}
        onChange={e => onTextChange('questProgress', e.target.value)}
        onBlur={onBlur}
        placeholder="Notes on story or quest advancement..."
        rows={2}
      />
    </div>
  );
}

interface SessionRewardsSectionProps {
  rewards: string;
  onTextChange: <K extends keyof SessionNote>(
    field: K,
    value: SessionNote[K]
  ) => void;
  onBlur: () => void;
}

export function SessionRewardsSection({
  rewards,
  onTextChange,
  onBlur,
}: SessionRewardsSectionProps) {
  return (
    <Collapsible>
      <CollapsibleTrigger className="flex w-full items-center gap-2 py-1">
        <ChevronRight className="h-4 w-4 transition-transform" />
        <Trophy className="h-4 w-4 text-yellow-500" />
        <span className="text-sm font-medium">Rewards & XP</span>
        {!rewards && (
          <span className="text-muted-foreground text-xs">(empty)</span>
        )}
      </CollapsibleTrigger>
      <CollapsibleContent>
        <Textarea
          value={rewards}
          onChange={e => onTextChange('rewards', e.target.value)}
          onBlur={onBlur}
          placeholder="Experience awarded, items gained, Fear spent on XP..."
          className="mt-1 min-h-[60px] text-sm"
        />
      </CollapsibleContent>
    </Collapsible>
  );
}
