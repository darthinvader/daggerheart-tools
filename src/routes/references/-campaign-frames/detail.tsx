import { getComplexityInfo } from '@/components/campaign-detail/campaign-utils';
import {
  CompactMechanicBlock,
  FrameGuidanceSection,
} from '@/components/campaign-detail/frame-content-blocks';
import {
  DetailBody,
  DetailProse,
  DetailSection,
  MetaBadge,
} from '@/components/references/browser';
import { Badge } from '@/components/ui/badge';

import { defaultAccent, frameAccents } from './constants';
import type { CampaignFrameTemplate } from './helpers';

export function CampaignFrameDetailMeta({
  frame,
}: {
  frame: CampaignFrameTemplate;
}) {
  const complexity = getComplexityInfo(frame.complexity);
  const accent = frameAccents[frame.id] ?? defaultAccent;

  return (
    <MetaBadge
      hint={complexity.description}
      variant="outline"
      className={`${accent.bg} ${accent.text} ${accent.border}`}
    >
      {complexity.label} complexity
    </MetaBadge>
  );
}

export function CampaignFrameDetail({
  frame,
}: {
  frame: CampaignFrameTemplate;
}) {
  const accent = frameAccents[frame.id] ?? defaultAccent;
  const hasGuidance =
    frame.communityGuidance.length > 0 ||
    frame.ancestryGuidance.length > 0 ||
    frame.classGuidance.length > 0;

  return (
    <DetailBody>
      {frame.pitch ? (
        <DetailSection title="Pitch">
          <DetailProse>{frame.pitch}</DetailProse>
        </DetailSection>
      ) : null}

      {frame.toneAndFeel.length > 0 ? (
        <DetailSection title="Tone & feel">
          <div className="flex flex-wrap gap-1.5">
            {frame.toneAndFeel.map(tone => (
              <Badge
                key={tone}
                variant="secondary"
                className="rounded-full text-xs"
              >
                {tone}
              </Badge>
            ))}
          </div>
        </DetailSection>
      ) : null}

      {frame.themes.length > 0 ? (
        <DetailSection title="Themes">
          <div className="flex flex-wrap gap-1.5">
            {frame.themes.map(theme => (
              <Badge
                key={theme}
                variant="outline"
                className={`rounded-full text-xs ${accent.border}`}
              >
                {theme}
              </Badge>
            ))}
          </div>
        </DetailSection>
      ) : null}

      {frame.touchstones.length > 0 ? (
        <DetailSection title="Touchstones">
          <ul className="text-muted-foreground list-inside list-disc space-y-1 text-sm">
            {frame.touchstones.map(touchstone => (
              <li key={touchstone}>{touchstone}</li>
            ))}
          </ul>
        </DetailSection>
      ) : null}

      {frame.overview ? (
        <DetailSection title="Overview">
          <DetailProse>{frame.overview}</DetailProse>
        </DetailSection>
      ) : null}

      {frame.distinctions.length > 0 ? (
        <DetailSection title="Setting distinctions">
          <ul className="space-y-3">
            {frame.distinctions.map(distinction => (
              <li key={distinction.id}>
                <p className="text-sm font-semibold">{distinction.title}</p>
                <DetailProse className="mt-1">
                  {distinction.description}
                </DetailProse>
              </li>
            ))}
          </ul>
        </DetailSection>
      ) : null}

      {hasGuidance ? (
        <DetailSection title="Character creation guidance">
          <FrameGuidanceSection
            communityGuidance={frame.communityGuidance}
            ancestryGuidance={frame.ancestryGuidance}
            classGuidance={frame.classGuidance}
          />
        </DetailSection>
      ) : null}

      {frame.mechanics.length > 0 ? (
        <DetailSection title="Custom mechanics">
          <div className="space-y-2">
            {frame.mechanics.map(mechanic => (
              <CompactMechanicBlock key={mechanic.id} mechanic={mechanic} />
            ))}
          </div>
        </DetailSection>
      ) : null}

      {frame.playerPrinciples.length > 0 ? (
        <DetailSection title="Player principles">
          <ul className="space-y-2">
            {frame.playerPrinciples.map(principle => (
              <li key={principle.id}>
                <p className="text-sm font-medium">{principle.title}</p>
                <DetailProse className="mt-0.5 text-sm">
                  {principle.description}
                </DetailProse>
              </li>
            ))}
          </ul>
        </DetailSection>
      ) : null}

      {frame.gmPrinciples.length > 0 ? (
        <DetailSection title="GM principles">
          <ul className="space-y-2">
            {frame.gmPrinciples.map(principle => (
              <li key={principle.id}>
                <p className="text-sm font-medium">{principle.title}</p>
                <DetailProse className="mt-0.5 text-sm">
                  {principle.description}
                </DetailProse>
              </li>
            ))}
          </ul>
        </DetailSection>
      ) : null}
    </DetailBody>
  );
}
