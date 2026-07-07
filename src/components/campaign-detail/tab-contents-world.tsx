/**
 * Campaign detail — World tab (lore, distinctions, inciting incident,
 * character-creation guidance, principles).
 */
import { BookOpen, Scroll, Sparkles, Users, Zap } from 'lucide-react';

import { EditableDistinctions } from '@/components/campaign-detail/editable-distinctions';
import { EditableGuidanceGroup } from '@/components/campaign-detail/editable-guidance';
import { EditablePrinciples } from '@/components/campaign-detail/editable-principles';
import { GuidanceTemplateImport } from '@/components/campaign-detail/guidance-template-import';
import { TagInput } from '@/components/campaign-detail/tag-input';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import type { CampaignFrame } from '@/lib/schemas/campaign';

import {
  CampaignFrameEditBody,
  CampaignFrameEditSection,
} from './campaign-studio/campaign-frame-edit-section';
import { CampaignStudioSection } from './campaign-studio/campaign-studio-section';
import type { FrameTabProps } from './tab-contents-shared';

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

export function WorldTabContent({
  frame,
  updateFrame,
  onBlur,
  campaign,
}: FrameTabProps) {
  const incident = frame.incitingIncident;
  const hooks = incident?.hooks ?? [];
  const guidanceCount =
    frame.communityGuidance.length +
    frame.ancestryGuidance.length +
    frame.classGuidance.length;
  const storagePrefix = campaign?.id;

  return (
    <CampaignStudioSection>
      <CampaignFrameEditBody>
        <CampaignFrameEditSection
          title="World lore"
          hint="Ongoing world-building notes — history, factions, and evolving lore from play."
          icon={Scroll}
          iconClassName="text-amber-500"
          storageKey={
            storagePrefix ? `${storagePrefix}:frame:world-notes` : undefined
          }
        >
          <Textarea
            value={frame.worldNotes ?? ''}
            onChange={e => updateFrame({ worldNotes: e.target.value })}
            onBlur={onBlur}
            rows={6}
            placeholder="Record evolving world lore, history, faction developments, and other details that emerge during play..."
            className="bg-background/80 min-h-[10rem] w-full resize-y leading-relaxed"
          />
        </CampaignFrameEditSection>

        <CampaignFrameEditSection
          title="Setting distinctions"
          hint="What makes your world unique? Magic systems, technology, cultures, or cosmic forces that set it apart."
          icon={Sparkles}
          iconClassName="text-violet-500"
          storageKey={
            storagePrefix ? `${storagePrefix}:frame:distinctions` : undefined
          }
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
          storageKey={
            storagePrefix ? `${storagePrefix}:frame:incident` : undefined
          }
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
            <div>
              <Label className="text-xs">Adventure hooks</Label>
              <p className="text-muted-foreground mb-2 text-[11px]">
                Optional one-line prompts you can drop into play or session
                zero.
              </p>
              <TagInput
                tags={hooks}
                onChange={nextHooks =>
                  updateFrame({
                    incitingIncident: buildIncidentUpdate(incident, {
                      hooks: nextHooks,
                    }),
                  })
                }
                onBlur={onBlur}
                placeholder="Add a hook and press Enter…"
                variant="sky"
              />
            </div>
          </div>
        </CampaignFrameEditSection>

        <CampaignFrameEditSection
          title="Character creation guidance"
          hint="Frame-specific notes for communities, ancestries, and classes — share with players during session zero or character building."
          icon={Users}
          iconClassName="text-teal-500"
          defaultOpen={guidanceCount > 0}
          storageKey={
            storagePrefix ? `${storagePrefix}:frame:guidance` : undefined
          }
          badge={
            guidanceCount > 0 ? (
              <span className="bg-muted text-muted-foreground rounded-full px-2 py-0.5 text-[10px] font-medium tabular-nums">
                {guidanceCount}
              </span>
            ) : undefined
          }
        >
          <div className="space-y-6">
            <GuidanceTemplateImport frame={frame} onImport={updateFrame} />
            <EditableGuidanceGroup
              type="community"
              label="Community guidance"
              items={frame.communityGuidance}
              onChange={communityGuidance => updateFrame({ communityGuidance })}
              onBlur={onBlur}
              campaignId={campaign?.id}
            />
            <EditableGuidanceGroup
              type="ancestry"
              label="Ancestry guidance"
              items={frame.ancestryGuidance}
              onChange={ancestryGuidance => updateFrame({ ancestryGuidance })}
              onBlur={onBlur}
              campaignId={campaign?.id}
            />
            <EditableGuidanceGroup
              type="class"
              label="Class guidance"
              items={frame.classGuidance}
              onChange={classGuidance => updateFrame({ classGuidance })}
              onBlur={onBlur}
              campaignId={campaign?.id}
            />
          </div>
        </CampaignFrameEditSection>

        <CampaignFrameEditSection
          title="Player principles"
          hint="Guidelines for players: how to engage with the world, collaborate, and embody the campaign's spirit."
          icon={Users}
          iconClassName="text-blue-500"
          storageKey={
            storagePrefix
              ? `${storagePrefix}:frame:player-principles`
              : undefined
          }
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
          storageKey={
            storagePrefix ? `${storagePrefix}:frame:gm-principles` : undefined
          }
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
