/**
 * Campaign detail — Mechanics tab (custom house rules / moves).
 */
import { Cog } from 'lucide-react';

import { EditableMechanics } from '@/components/campaign-detail/editable-mechanics';
import { MechanicsTemplateImport } from '@/components/campaign-detail/mechanics-template-import';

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
  campaign,
}: FrameTabProps) {
  const storagePrefix = campaign?.id;
  const mechanicCount = frame.mechanics.length;

  return (
    <CampaignStudioSection>
      <CampaignFrameEditBody>
        <CampaignFrameEditSection
          title="Custom mechanics"
          hint="Frame-specific house rules — Wither tokens, faction standing, cooking, etc. Keep steps short and scannable."
          icon={Cog}
          iconClassName="text-violet-500"
          defaultOpen={mechanicCount > 0}
          storageKey={
            storagePrefix ? `${storagePrefix}:frame:mechanics` : undefined
          }
          badge={
            mechanicCount > 0 ? (
              <span className="bg-muted text-muted-foreground rounded-full px-2 py-0.5 text-[10px] font-medium tabular-nums">
                {mechanicCount}
              </span>
            ) : undefined
          }
        >
          <div className="space-y-5">
            <MechanicsTemplateImport frame={frame} onImport={updateFrame} />
            <EditableMechanics
              mechanics={frame.mechanics}
              onChange={mechanics => updateFrame({ mechanics })}
              onBlur={onBlur}
              campaignId={campaign?.id}
            />
          </div>
        </CampaignFrameEditSection>
      </CampaignFrameEditBody>
    </CampaignStudioSection>
  );
}
