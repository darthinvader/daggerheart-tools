/**
 * Session Zero panel — larger section bodies.
 *
 * Presentational pieces for the progress card, CATS method fields, safety
 * tools fields, and the session details card. Wired up from
 * session-zero-panel.tsx; small editors live in session-zero-panel.parts.tsx
 * and session-zero-panel-editors.tsx.
 */
import { Check, Clock, Eye, EyeOff, HelpCircle, Target, X } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Textarea } from '@/components/ui/textarea';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import type { SessionZero } from '@/lib/schemas/session-zero';

import {
  SafetyLinesEditor,
  SafetyVeilsEditor,
  ToneSelector,
} from './session-zero-panel.parts';

interface SectionProps {
  data: SessionZero;
  update: (updates: Partial<SessionZero>) => void;
  onBlur: () => void;
  updateAndBlur: <K extends keyof SessionZero>(
    key: K
  ) => (value: SessionZero[K]) => void;
}

export function SessionZeroProgressCard({
  data,
  update,
  onBlur,
  progress,
}: Pick<SectionProps, 'data' | 'update' | 'onBlur'> & { progress: number }) {
  const desiredTones = data.tonePreferences.filter(
    t => t.preference === 'desired'
  );
  const avoidedTones = data.tonePreferences.filter(
    t => t.preference === 'avoided'
  );

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-base">
            <Target className="h-4 w-4 text-cyan-500" />
            Session Zero Progress
          </CardTitle>
          <Badge
            variant={data.completed ? 'default' : 'secondary'}
            className={data.completed ? 'bg-green-500' : ''}
          >
            {data.completed ? 'Completed' : `${progress}%`}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <Progress value={progress} className="h-2" />
        <div className="mt-2 flex items-center justify-between">
          <div className="flex flex-wrap gap-2">
            {desiredTones.length > 0 && (
              <div className="flex items-center gap-1">
                <Check className="h-3 w-3 text-green-500" />
                <span className="text-xs">
                  {desiredTones.map(t => t.tone).join(', ')}
                </span>
              </div>
            )}
            {avoidedTones.length > 0 && (
              <div className="flex items-center gap-1">
                <X className="h-3 w-3 text-red-500" />
                <span className="text-muted-foreground text-xs">
                  Avoiding: {avoidedTones.map(t => t.tone).join(', ')}
                </span>
              </div>
            )}
          </div>
          <div className="flex items-center gap-2">
            <Checkbox
              checked={data.completed}
              onCheckedChange={checked => {
                update({ completed: checked === true });
                onBlur();
              }}
            />
            <Label className="text-sm">Mark Complete</Label>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export function CatsSectionContent({
  data,
  update,
  onBlur,
  updateAndBlur,
}: SectionProps) {
  return (
    <CardContent className="space-y-6">
      {/* Concept */}
      <div className="space-y-2">
        <Label className="flex items-center gap-1">
          <span className="bg-blue-500 px-1.5 py-0.5 text-xs font-bold text-white">
            C
          </span>
          Concept
        </Label>
        <Textarea
          value={data.concept}
          onChange={e => update({ concept: e.target.value })}
          onBlur={onBlur}
          placeholder="What's the big-picture pitch? If this campaign was a book series, how would you describe it?"
          rows={3}
        />
      </div>

      {/* Aim */}
      <div className="space-y-2">
        <Label className="flex items-center gap-1">
          <span className="bg-blue-500 px-1.5 py-0.5 text-xs font-bold text-white">
            A
          </span>
          Aim
        </Label>
        <Textarea
          value={data.aim}
          onChange={e => update({ aim: e.target.value })}
          onBlur={onBlur}
          placeholder="What are the creative and social goals? Weekly epic adventure? Casual fun with friends? Deep character exploration?"
          rows={3}
        />
      </div>

      {/* Tone */}
      <div className="space-y-2">
        <Label className="flex items-center gap-1">
          <span className="bg-blue-500 px-1.5 py-0.5 text-xs font-bold text-white">
            T
          </span>
          Tone
        </Label>
        <p className="text-muted-foreground text-xs">
          Circle tones you want to focus on. Cross out tones to avoid.
        </p>
        <ToneSelector
          preferences={data.tonePreferences}
          onChange={updateAndBlur('tonePreferences')}
        />
      </div>

      {/* Subject */}
      <div className="space-y-2">
        <Label className="flex items-center gap-1">
          <span className="bg-blue-500 px-1.5 py-0.5 text-xs font-bold text-white">
            S
          </span>
          Subject Matter to Explore
        </Label>
        <Textarea
          value={data.subjectsToExplore.join('\n')}
          onChange={e =>
            update({
              subjectsToExplore: e.target.value
                .split('\n')
                .filter(s => s.trim()),
            })
          }
          onBlur={onBlur}
          placeholder="Themes and subjects you want to actively explore (one per line)"
          rows={3}
        />
      </div>
    </CardContent>
  );
}

export function SafetyToolsSectionContent({
  data,
  update,
  onBlur,
  updateAndBlur,
}: SectionProps) {
  return (
    <CardContent className="space-y-6">
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <Checkbox
            checked={data.safetyToolsReviewed}
            onCheckedChange={checked => {
              update({ safetyToolsReviewed: checked === true });
              onBlur();
            }}
          />
          <Label>Safety tools reviewed with group</Label>
        </div>
        <div className="flex items-center gap-2">
          <Checkbox
            checked={data.xCardEnabled}
            onCheckedChange={checked => {
              update({ xCardEnabled: checked === true });
              onBlur();
            }}
          />
          <Label>X-Card enabled</Label>
        </div>
      </div>

      {/* Lines */}
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <EyeOff className="h-4 w-4 text-red-500" />
          <Label>Lines (Never Appears)</Label>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <HelpCircle className="text-muted-foreground h-3 w-3" />
              </TooltipTrigger>
              <TooltipContent className="max-w-xs">
                Topics that should never appear in any form during the game.
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
        <SafetyLinesEditor
          lines={data.lines}
          onChange={updateAndBlur('lines')}
        />
      </div>

      {/* Veils */}
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <Eye className="h-4 w-4 text-amber-500" />
          <Label>Veils (Off-Screen)</Label>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <HelpCircle className="text-muted-foreground h-3 w-3" />
              </TooltipTrigger>
              <TooltipContent className="max-w-xs">
                Topics that can exist in the world but happen
                &quot;off-screen&quot; or fade to black.
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
        <SafetyVeilsEditor
          veils={data.veils}
          onChange={updateAndBlur('veils')}
        />
      </div>

      {/* Safety Notes */}
      <div className="space-y-2">
        <Label>Additional Safety Notes</Label>
        <Textarea
          value={data.safetyNotes}
          onChange={e => update({ safetyNotes: e.target.value })}
          onBlur={onBlur}
          placeholder="Any other safety considerations for this group..."
          rows={2}
        />
      </div>
    </CardContent>
  );
}

export function SessionDetailsCard({
  data,
  update,
  onBlur,
}: Pick<SectionProps, 'data' | 'update' | 'onBlur'>) {
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <Clock className="h-4 w-4 text-slate-500" />
          Session Details
        </CardTitle>
      </CardHeader>
      <CardContent className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label>Session Date</Label>
          <Input
            type="date"
            value={data.sessionDate ?? ''}
            onChange={e => update({ sessionDate: e.target.value })}
            onBlur={onBlur}
          />
        </div>
        <div className="space-y-2">
          <Label>Duration (minutes)</Label>
          <Input
            type="number"
            value={data.durationMinutes ?? ''}
            onChange={e =>
              update({
                durationMinutes: parseInt(e.target.value) || undefined,
              })
            }
            onBlur={onBlur}
            placeholder="e.g., 240"
          />
        </div>
        <div className="space-y-2 sm:col-span-2">
          <Label>Notes</Label>
          <Textarea
            value={data.notes}
            onChange={e => update({ notes: e.target.value })}
            onBlur={onBlur}
            placeholder="Any additional notes about session zero..."
            rows={3}
          />
        </div>
      </CardContent>
    </Card>
  );
}
