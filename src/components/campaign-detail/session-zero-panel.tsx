// Session Zero Panel - Comprehensive CATS Method and Safety Tools interface
// Based on Chapter 3: Session Zero and Safety Tools from the Daggerheart rulebook.
// Editors live in session-zero-panel.parts.tsx + session-zero-panel-editors.tsx.

import {
  Check,
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  Globe,
  HelpCircle,
  Link2,
  MessageSquare,
  Settings,
  Shield,
  Target,
  Users,
  X,
} from 'lucide-react';
import { useCallback, useMemo, useState } from 'react';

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
import {
  calculateSessionZeroProgress,
  createEmptySessionZero,
  type SessionZero,
} from '@/lib/schemas/session-zero';

import { OptionalRulesSection } from './optional-rules-section';
import {
  CharacterConnectionsEditor,
  TableAgreementsEditor,
  WorldbuildingNotesEditor,
} from './session-zero-panel-editors';
import {
  CollapsibleSection,
  SafetyLinesEditor,
  SafetyVeilsEditor,
  SessionZeroChecklist,
  ToneSelector,
} from './session-zero-panel.parts';

interface SessionZeroPanelProps {
  sessionZero: SessionZero | undefined;
  onChange: (sessionZero: SessionZero) => void;
  onBlur: () => void;
}

export function SessionZeroPanel({
  sessionZero,
  onChange,
  onBlur,
}: SessionZeroPanelProps) {
  const data = sessionZero ?? createEmptySessionZero();
  const [openSections, setOpenSections] = useState<Set<string>>(() => {
    const hasCompletedSteps = Object.values(data.completedSteps).some(Boolean);
    return new Set([
      'cats',
      'safety',
      ...(hasCompletedSteps ? ['checklist'] : []),
    ]);
  });

  const toggleSection = useCallback((section: string) => {
    setOpenSections(prev => {
      const newSet = new Set(prev);
      if (newSet.has(section)) {
        newSet.delete(section);
      } else {
        newSet.add(section);
      }
      return newSet;
    });
  }, []);

  const update = useCallback(
    (updates: Partial<SessionZero>) => {
      const now = new Date().toISOString();
      onChange({
        ...data,
        ...updates,
        updatedAt: now,
      });
    },
    [data, onChange]
  );

  const updateAndBlur = useCallback(
    <K extends keyof SessionZero>(key: K) =>
      (value: SessionZero[K]) => {
        update({ [key]: value } as Partial<SessionZero>);
        onBlur();
      },
    [update, onBlur]
  );

  const progress = useMemo(() => calculateSessionZeroProgress(data), [data]);

  const hasOptionalRules = useMemo(
    () =>
      data.optionalRules?.massiveDamage ||
      data.optionalRules?.spotlightTrackers ||
      data.optionalRules?.definedRanges ||
      data.optionalRules?.goldCoins ||
      (data.optionalRules?.customHouseRules?.length ?? 0) > 0,
    [data.optionalRules]
  );

  const desiredTones = data.tonePreferences.filter(
    t => t.preference === 'desired'
  );
  const avoidedTones = data.tonePreferences.filter(
    t => t.preference === 'avoided'
  );

  return (
    <div className="space-y-4">
      {/* Progress Overview */}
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

      {/* CATS Section */}
      <CollapsibleSection
        id="cats"
        icon={MessageSquare}
        iconColor="text-blue-500"
        title="CATS Method"
        afterTitle={
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <HelpCircle className="text-muted-foreground h-4 w-4" />
              </TooltipTrigger>
              <TooltipContent side="right" className="max-w-xs">
                <p>
                  <strong>C</strong>oncept, <strong>A</strong>im,{' '}
                  <strong>T</strong>one, <strong>S</strong>ubject - the
                  framework from Chapter 3 for Session Zero discussions.
                </p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        }
        description="Define your campaign concept, goals, tone, and content"
        isOpen={openSections.has('cats')}
        onToggle={toggleSection}
      >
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
      </CollapsibleSection>

      {/* Safety Tools */}
      <CollapsibleSection
        id="safety"
        icon={Shield}
        iconColor="text-amber-500"
        title="Safety Tools"
        badge={
          data.safetyToolsReviewed ? (
            <Badge variant="outline" className="text-green-500">
              Reviewed
            </Badge>
          ) : undefined
        }
        description="Lines, Veils, and the X-Card for content safety"
        isOpen={openSections.has('safety')}
        onToggle={toggleSection}
      >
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
      </CollapsibleSection>

      {/* Table Agreements */}
      <CollapsibleSection
        id="agreements"
        icon={Users}
        iconColor="text-green-500"
        title="Table Agreements"
        badge={
          data.tableAgreements.length > 0 ? (
            <Badge variant="outline">{data.tableAgreements.length}</Badge>
          ) : undefined
        }
        description="Social contract for scheduling, communication, and gameplay"
        isOpen={openSections.has('agreements')}
        onToggle={toggleSection}
      >
        <CardContent>
          <TableAgreementsEditor
            agreements={data.tableAgreements}
            onChange={updateAndBlur('tableAgreements')}
          />
        </CardContent>
      </CollapsibleSection>

      {/* Character Connections */}
      <CollapsibleSection
        id="connections"
        icon={Link2}
        iconColor="text-purple-500"
        title="Character Connections"
        badge={
          data.characterConnections.length > 0 ? (
            <Badge variant="outline">{data.characterConnections.length}</Badge>
          ) : undefined
        }
        description="How the party members know each other"
        isOpen={openSections.has('connections')}
        onToggle={toggleSection}
      >
        <CardContent>
          <CharacterConnectionsEditor
            connections={data.characterConnections}
            onChange={updateAndBlur('characterConnections')}
          />
        </CardContent>
      </CollapsibleSection>

      {/* Worldbuilding */}
      <CollapsibleSection
        id="worldbuilding"
        icon={Globe}
        iconColor="text-emerald-500"
        title="Worldbuilding Notes"
        badge={
          data.worldbuildingNotes.length > 0 ? (
            <Badge variant="outline">{data.worldbuildingNotes.length}</Badge>
          ) : undefined
        }
        description="Collaborative worldbuilding from session zero"
        isOpen={openSections.has('worldbuilding')}
        onToggle={toggleSection}
      >
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Worldbuilding Summary</Label>
            <Textarea
              value={data.worldbuildingSummary}
              onChange={e => update({ worldbuildingSummary: e.target.value })}
              onBlur={onBlur}
              placeholder="Summary of collaborative worldbuilding..."
              rows={3}
            />
          </div>
          <WorldbuildingNotesEditor
            notes={data.worldbuildingNotes}
            onChange={updateAndBlur('worldbuildingNotes')}
          />
        </CardContent>
      </CollapsibleSection>

      {/* Optional Rules */}
      <CollapsibleSection
        id="optional-rules"
        icon={Settings}
        iconColor="text-orange-500"
        title="Optional Rules"
        badge={
          hasOptionalRules ? (
            <Badge variant="outline" className="text-green-500">
              Configured
            </Badge>
          ) : undefined
        }
        description="Tune risk and pacing with optional rules from Chapter 3"
        isOpen={openSections.has('optional-rules')}
        onToggle={toggleSection}
      >
        <CardContent>
          <OptionalRulesSection
            optionalRules={data.optionalRules}
            onChange={updateAndBlur('optionalRules')}
            onBlur={onBlur}
          />
        </CardContent>
      </CollapsibleSection>

      {/* Session Zero Checklist */}
      <CollapsibleSection
        id="checklist"
        icon={CheckCircle2}
        iconColor="text-cyan-500"
        title="Session Zero Checklist"
        description="Track progress through the session zero agenda"
        isOpen={openSections.has('checklist')}
        onToggle={toggleSection}
      >
        <CardContent>
          <SessionZeroChecklist
            completedSteps={data.completedSteps}
            onChange={updateAndBlur('completedSteps')}
          />
        </CardContent>
      </CollapsibleSection>

      {/* Session Details */}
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
    </div>
  );
}
