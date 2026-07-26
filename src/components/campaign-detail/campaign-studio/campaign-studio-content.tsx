import { getCampaignSectionGuide } from '@/lib/campaign-studio/section-guides';
import { getCampaignStudioSection } from '@/lib/campaign-studio/sections';
import { cn } from '@/lib/utils';
import type { TabValue } from '@/routes/gm/campaigns/-campaign-detail/tab-config';

import { CampaignStudioSectionGuide } from './campaign-studio-section-guide';
import { CampaignStudioSectionNav } from './campaign-studio-section-nav';
import {
  type CampaignStudioContentProps,
  CampaignStudioTabContent,
} from './campaign-studio-tab-content';
import { CampaignStudioTabHeader } from './campaign-studio-tab-header';

const FRAME_TABS = new Set<TabValue>([
  'overview',
  'world',
  'mechanics',
  'session-zero',
]);

export function CampaignStudioContent(props: CampaignStudioContentProps) {
  const { tab, campaign, onNavigateTab, focusMode = false } = props;
  const section = getCampaignStudioSection(tab);
  const isFrameTab = FRAME_TABS.has(tab);
  const entityCount = section?.getCount?.(campaign);
  const guide = section && !focusMode ? getCampaignSectionGuide(tab) : null;

  return (
    <div
      key={tab}
      className={cn(
        'campaign-studio-pane w-full min-w-0',
        section && `campaign-studio-pane--${section.group}`
      )}
    >
      {section && !focusMode ? (
        <>
          <CampaignStudioTabHeader
            section={section}
            count={entityCount}
            nav={
              <CampaignStudioSectionNav
                campaign={campaign}
                activeTab={tab}
                onNavigate={onNavigateTab}
              />
            }
            className={isFrameTab ? undefined : 'mb-5'}
          />
          {guide ? (
            <CampaignStudioSectionGuide
              campaignId={campaign.id}
              tab={tab}
              guide={guide}
              className="mb-5"
            />
          ) : null}
        </>
      ) : null}
      <CampaignStudioTabContent {...props} />
    </div>
  );
}
