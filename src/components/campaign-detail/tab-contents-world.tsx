/**
 * Campaign detail — World tab (lore, distinctions, inciting incident,
 * character-creation guidance, principles).
 */
import { BookOpen, Scroll, Sparkles, Users, Zap } from 'lucide-react';

import { EditableDistinctions } from '@/components/campaign-detail/editable-distinctions';
import { EditablePrinciples } from '@/components/campaign-detail/editable-principles';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import type { CampaignFrame, CampaignGuidance } from '@/lib/schemas/campaign';

import {
  CampaignFrameEditBody,
  CampaignFrameEditSection,
} from './campaign-studio/campaign-frame-edit-section';
import { CampaignStudioSection } from './campaign-studio/campaign-studio-section';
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
      <h4 className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
        {title}
      </h4>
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
            {item.questions.length > 0 ? (
              <div className="space-y-1 pt-1">
                <span className="text-muted-foreground text-xs font-medium">
                  Character questions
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
            ) : null}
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

export function WorldTabContent({ frame, updateFrame, onBlur }: FrameTabProps) {
  const incident = frame.incitingIncident;
  const hooks = incident?.hooks ?? [];
  const hasGuidance =
    frame.communityGuidance.length > 0 ||
    frame.ancestryGuidance.length > 0 ||
    frame.classGuidance.length > 0;

  return (
    <CampaignStudioSection>
      <CampaignFrameEditBody>
        <CampaignFrameEditSection
          title="World lore"
          hint="Ongoing world-building notes — history, factions, and evolving lore from play."
          icon={Scroll}
          iconClassName="text-amber-500"
        >
          <Textarea
            value={frame.worldNotes ?? ''}
            onChange={e => updateFrame({ worldNotes: e.target.value })}
            onBlur={onBlur}
            rows={6}
            placeholder="Record evolving world lore, history, faction developments, and other details that emerge during play..."
            className="bg-background"
          />
        </CampaignFrameEditSection>

        <CampaignFrameEditSection
          title="Setting distinctions"
          hint="What makes your world unique? Magic systems, technology, cultures, or cosmic forces that set it apart."
          icon={Sparkles}
          iconClassName="text-violet-500"
        >
          <EditableDistinctions
            distinctions={frame.distinctions}
            onChange={distinctions => updateFrame({ distinctions })}
            onBlur={onBlur}
          />
        </CampaignFrameEditSection>

        <CampaignFrameEditSection
          title="Inciting incident"
          hint="The catalyst that brings the party together and kicks off the adventure. What disrupts the status quo?"
          icon={Zap}
          iconClassName="text-yellow-500"
        >
          <div className="space-y-4">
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
                className="bg-background mt-1"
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
                className="bg-background mt-1"
              />
            </div>
            {hooks.length > 0 ? (
              <div>
                <Label className="text-xs">Adventure hooks</Label>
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
            ) : null}
          </div>
        </CampaignFrameEditSection>

        {hasGuidance ? (
          <CampaignFrameEditSection
            title="Character creation guidance"
            hint="Frame-specific guidance for communities, ancestries, and classes to help players build fitting characters."
            icon={Users}
            iconClassName="text-teal-500"
          >
            <GuidanceSection
              title="Community guidance"
              items={frame.communityGuidance}
            />
            <GuidanceSection
              title="Ancestry guidance"
              items={frame.ancestryGuidance}
            />
            <GuidanceSection
              title="Class guidance"
              items={frame.classGuidance}
            />
          </CampaignFrameEditSection>
        ) : null}

        <CampaignFrameEditSection
          title="Player principles"
          hint="Guidelines for players: how to engage with the world, collaborate, and embody the campaign's spirit."
          icon={Users}
          iconClassName="text-blue-500"
        >
          <EditablePrinciples
            principles={frame.playerPrinciples}
            onChange={playerPrinciples => updateFrame({ playerPrinciples })}
            onBlur={onBlur}
            target="player"
          />
        </CampaignFrameEditSection>

        <CampaignFrameEditSection
          title="GM principles"
          hint="Reminders for yourself: pacing, tone, when to be generous or challenging, storytelling goals."
          icon={BookOpen}
          iconClassName="text-orange-500"
        >
          <EditablePrinciples
            principles={frame.gmPrinciples}
            onChange={gmPrinciples => updateFrame({ gmPrinciples })}
            onBlur={onBlur}
            target="gm"
          />
        </CampaignFrameEditSection>
      </CampaignFrameEditBody>
    </CampaignStudioSection>
  );
}
