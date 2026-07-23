import { describe, expect, it } from 'vitest';

import {
  getActiveGmNavItem,
  getGmNavItemsByGroup,
  isGmCampaignStudioPath,
  isGmWorkspacePath,
} from '@/lib/gm-workspace/nav';

describe('gm-workspace nav', () => {
  it('detects campaign studio paths', () => {
    expect(isGmCampaignStudioPath('/gm/campaigns/abc-123')).toBe(true);
    expect(isGmCampaignStudioPath('/gm/campaigns/abc-123/battle')).toBe(true);
    expect(isGmCampaignStudioPath('/gm/campaigns')).toBe(false);
    expect(isGmCampaignStudioPath('/gm/campaigns/new')).toBe(false);
  });

  it('detects workspace shell paths', () => {
    expect(isGmWorkspacePath('/gm')).toBe(true);
    expect(isGmWorkspacePath('/gm/table-tools')).toBe(true);
    expect(isGmWorkspacePath('/gm/campaigns/abc')).toBe(false);
  });

  it('resolves active nav item for command center', () => {
    expect(getActiveGmNavItem('/gm')?.id).toBe('dashboard');
    expect(getActiveGmNavItem('/gm')?.label).toBe('Command center');
  });

  it('resolves active nav item for table tools', () => {
    expect(getActiveGmNavItem('/gm/table-tools')?.id).toBe('table-tools');
  });

  it('groups nav items without empty groups in config', () => {
    const groups = getGmNavItemsByGroup();
    expect(groups.hub.length).toBeGreaterThan(0);
    expect(groups.campaigns.length).toBeGreaterThan(0);
    expect(groups.table.length).toBeGreaterThan(0);
  });
});
