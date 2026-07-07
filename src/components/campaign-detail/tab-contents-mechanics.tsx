/**
 * Campaign detail — Mechanics tab (custom house rules / moves).
 */
import { Cog } from 'lucide-react';

import { EditableMechanics } from '@/components/campaign-detail/editable-mechanics';

import {
  CampaignFrameEditBody,
  CampaignFrameEditSection,
} from './campaign-studio/campaign-frame-edit-section';
import { CampaignStudioSection } from './campaign-studio/campaign-studio-section';
import type { FrameTabProps } from './tab-contents-shared';

export function MechanicsTabContent({
  frame,
  updateFrame,
  onBlur,
}: FrameTabProps) {
  return (
    <CampaignStudioSection>
      <CampaignFrameEditBody>
        <CampaignFrameEditSection
          title="Custom mechanics"
          hint="House rules, custom moves, or unique systems for this campaign. Keep players informed!"
          icon={Cog}
          iconClassName="text-violet-500"
        >
          <p className="text-muted-foreground text-sm">
            Special rules unique to this campaign — track triggers, costs, and
            examples so the table stays aligned.
          </p>
          <EditableMechanics
            mechanics={frame.mechanics}
            onChange={mechanics => updateFrame({ mechanics })}
            onBlur={onBlur}
          />
        </CampaignFrameEditSection>
      </CampaignFrameEditBody>
    </CampaignStudioSection>
  );
}
