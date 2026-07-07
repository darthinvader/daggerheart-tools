/**
 * Campaign detail — World tab (lore, distinctions, inciting incident,
 * character-creation guidance, principles).
 */
import {
  BookOpen,
  HelpCircle,
  Scroll,
  Sparkles,
  Users,
  Zap,
} from 'lucide-react';

import { EditableDistinctions } from '@/components/campaign-detail/editable-distinctions';
import { EditablePrinciples } from '@/components/campaign-detail/editable-principles';
import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { TabsContent } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import type { CampaignFrame, CampaignGuidance } from '@/lib/schemas/campaign';

import type { FrameTabProps } from './tab-contents-shared';

function GuidanceSection({
  title,
  items,
}: {
  title: string;
  items: CampaignGuidance[];
}) {
  if (items.length === 0) return null;
  return (
    <div className="space-y-3">
      <h4 className="text-muted-foreground text-sm font-medium">{title}</h4>
      <div className="space-y-3">
        {items.map(item => (
          <div
            key={item.id}
            className="bg-muted/30 space-y-2 rounded-lg border p-3"
          >
            <div className="flex items-center gap-2">
              <Badge variant="secondary" className="text-xs">
                {item.type}
              </Badge>
              <span className="text-sm font-medium">{item.name}</span>
            </div>
            <p className="text-muted-foreground text-sm">{item.description}</p>
            {item.questions.length > 0 && (
              <div className="space-y-1 pt-1">
                <span className="text-muted-foreground text-xs font-medium">
                  Character Questions:
                </span>
                <ul className="space-y-1">
                  {item.questions.map((q, i) => (
                    <li
                      key={i}
                      className="text-muted-foreground flex items-start gap-2 text-xs italic"
                    >
                      <span className="text-primary mt-0.5">•</span>
                      <span>{q}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function buildIncidentUpdate(
  current: CampaignFrame['incitingIncident'],
  updates: Partial<{ title: string; description: string; hooks: string[] }>
): NonNullable<CampaignFrame['incitingIncident']> {
  return {
    title: current?.title ?? '',
    description: current?.description ?? '',
    hooks: current?.hooks ?? [],
    ...updates,
  };
}

function IncitingIncidentCard({ frame, updateFrame, onBlur }: FrameTabProps) {
  const incident = frame.incitingIncident;
  const hooks = incident?.hooks ?? [];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Zap className="h-4 w-4 text-yellow-500" />
          Inciting Incident
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <HelpCircle className="text-muted-foreground h-4 w-4 cursor-help" />
              </TooltipTrigger>
              <TooltipContent side="right" className="max-w-xs">
                <p>
                  The catalyst that brings the party together and kicks off the
                  adventure. What disrupts the status quo?
                </p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </CardTitle>
        <CardDescription>The event that kicks off the campaign</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <Label className="text-xs">Title (optional)</Label>
          <Input
            value={incident?.title ?? ''}
            onChange={e =>
              updateFrame({
                incitingIncident: buildIncidentUpdate(incident, {
                  title: e.target.value,
                }),
              })
            }
            onBlur={onBlur}
            placeholder="The Call to Adventure"
            className="mt-1"
          />
        </div>
        <div>
          <Label className="text-xs">Description</Label>
          <Textarea
            value={incident?.description ?? ''}
            onChange={e =>
              updateFrame({
                incitingIncident: buildIncidentUpdate(incident, {
                  description: e.target.value,
                }),
              })
            }
            onBlur={onBlur}
            rows={4}
            placeholder="Describe the event that brings the party together..."
            className="mt-1"
          />
        </div>
        {hooks.length > 0 && (
          <div>
            <Label className="text-xs">Adventure Hooks</Label>
            <ul className="mt-1 space-y-1">
              {hooks.map((hook, i) => (
                <li
                  key={i}
                  className="text-muted-foreground flex items-start gap-2 text-sm"
                >
                  <span className="text-primary mt-0.5">•</span>
                  <span>{hook}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function CharacterCreationGuidanceCard({ frame }: { frame: CampaignFrame }) {
  const hasGuidance =
    frame.communityGuidance.length > 0 ||
    frame.ancestryGuidance.length > 0 ||
    frame.classGuidance.length > 0;

  if (!hasGuidance) return null;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Users className="h-4 w-4 text-teal-500" />
          Character Creation Guidance
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <HelpCircle className="text-muted-foreground h-4 w-4 cursor-help" />
              </TooltipTrigger>
              <TooltipContent side="right" className="max-w-xs">
                <p>
                  Frame-specific guidance for communities, ancestries, and
                  classes to help players create characters that fit this
                  campaign.
                </p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </CardTitle>
        <CardDescription>
          Suggestions for players building characters in this setting
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <GuidanceSection
          title="Community Guidance"
          items={frame.communityGuidance}
        />
        <GuidanceSection
          title="Ancestry Guidance"
          items={frame.ancestryGuidance}
        />
        <GuidanceSection title="Class Guidance" items={frame.classGuidance} />
      </CardContent>
    </Card>
  );
}

function PrinciplesCards({ frame, updateFrame, onBlur }: FrameTabProps) {
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Users className="h-4 w-4 text-blue-500" />
            Player Principles
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <HelpCircle className="text-muted-foreground h-4 w-4 cursor-help" />
                </TooltipTrigger>
                <TooltipContent side="right" className="max-w-xs">
                  <p>
                    Guidelines for players: how to engage with the world,
                    collaborate, and embody the campaign's spirit.
                  </p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </CardTitle>
          <CardDescription>
            Guidance for players during the campaign
          </CardDescription>
        </CardHeader>
        <CardContent>
          <EditablePrinciples
            principles={frame.playerPrinciples}
            onChange={playerPrinciples => updateFrame({ playerPrinciples })}
            onBlur={onBlur}
            target="player"
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <BookOpen className="h-4 w-4 text-orange-500" />
            GM Principles
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <HelpCircle className="text-muted-foreground h-4 w-4 cursor-help" />
                </TooltipTrigger>
                <TooltipContent side="right" className="max-w-xs">
                  <p>
                    Reminders for yourself: pacing, tone, when to be generous or
                    challenging, storytelling goals.
                  </p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </CardTitle>
          <CardDescription>Guidance for running the campaign</CardDescription>
        </CardHeader>
        <CardContent>
          <EditablePrinciples
            principles={frame.gmPrinciples}
            onChange={gmPrinciples => updateFrame({ gmPrinciples })}
            onBlur={onBlur}
            target="gm"
          />
        </CardContent>
      </Card>
    </div>
  );
}

export function WorldTabContent({ frame, updateFrame, onBlur }: FrameTabProps) {
  return (
    <TabsContent value="world" className="space-y-6">
      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <Scroll className="h-4 w-4 text-amber-500" />
          <h3 className="text-sm font-semibold">World Lore</h3>
        </div>
        <p className="text-muted-foreground text-xs">
          Ongoing world-building notes — history, factions, evolving lore
        </p>
        <Textarea
          value={frame.worldNotes ?? ''}
          onChange={e => updateFrame({ worldNotes: e.target.value })}
          onBlur={onBlur}
          rows={5}
          placeholder="Record evolving world lore, history, faction developments, and other details that emerge during play..."
        />
      </div>

      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-violet-500" />
          <h3 className="text-sm font-semibold">Setting Distinctions</h3>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <HelpCircle className="text-muted-foreground h-3.5 w-3.5 cursor-help" />
              </TooltipTrigger>
              <TooltipContent side="right" className="max-w-xs">
                <p>
                  What makes your world unique? Magic systems, technology,
                  cultures, or cosmic forces that set it apart.
                </p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
        <EditableDistinctions
          distinctions={frame.distinctions}
          onChange={distinctions => updateFrame({ distinctions })}
          onBlur={onBlur}
        />
      </div>

      <IncitingIncidentCard
        frame={frame}
        updateFrame={updateFrame}
        onBlur={onBlur}
      />
      <CharacterCreationGuidanceCard frame={frame} />
      <PrinciplesCards
        frame={frame}
        updateFrame={updateFrame}
        onBlur={onBlur}
      />
    </TabsContent>
  );
}
