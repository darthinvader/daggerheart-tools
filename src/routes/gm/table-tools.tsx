import {
  createFileRoute,
  type ErrorComponentProps,
} from '@tanstack/react-router';
import { Wrench } from 'lucide-react';
import { lazy, Suspense, useCallback, useState } from 'react';
import { toast } from 'sonner';

import type { ChecklistItem } from '@/components/campaign-detail/gm-tools/types';
import { CampaignPanelSkeleton } from '@/components/campaign-detail/tab-contents-shared';
import { GmWorkspacePage } from '@/components/gm/gm-workspace-page';
import { RouteErrorFallback } from '@/components/ui/route-error-fallback';

const GMToolsPanel = lazy(() =>
  import('@/components/campaign-detail/gm-tools/gm-tools-panel').then(m => ({
    default: m.GMToolsPanel,
  }))
);

const STANDALONE_CHECKLIST_KEY = 'gm-standalone-prep-checklist';

const DEFAULT_CHECKLIST: ChecklistItem[] = [
  { id: 's-1', text: 'Review safety tools & lines/veils', checked: false },
  { id: 's-2', text: 'Check Fear pool and spotlight plan', checked: false },
  { id: 's-3', text: 'Prep 2–3 sensory scene details', checked: false },
  {
    id: 's-4',
    text: 'Have a backup encounter or complication',
    checked: false,
  },
];

function loadChecklist(): ChecklistItem[] {
  try {
    const raw = localStorage.getItem(STANDALONE_CHECKLIST_KEY);
    if (!raw) return DEFAULT_CHECKLIST;
    const parsed = JSON.parse(raw) as ChecklistItem[];
    return Array.isArray(parsed) && parsed.length > 0
      ? parsed
      : DEFAULT_CHECKLIST;
  } catch {
    return DEFAULT_CHECKLIST;
  }
}

export const Route = createFileRoute('/gm/table-tools')({
  component: TableToolsPage,
  errorComponent: ({ error }: ErrorComponentProps) => (
    <RouteErrorFallback error={error} />
  ),
});

function TableToolsPage() {
  const [checklist, setChecklist] = useState<ChecklistItem[]>(loadChecklist);

  const handleChecklistChange = useCallback((items: ChecklistItem[]) => {
    setChecklist(items);
    try {
      localStorage.setItem(STANDALONE_CHECKLIST_KEY, JSON.stringify(items));
    } catch {
      /* ignore */
    }
  }, []);

  const noopAdd = useCallback(async () => {
    toast.message(
      'Open a campaign studio to save generated NPCs and locations.'
    );
  }, []);

  return (
    <GmWorkspacePage
      icon={Wrench}
      tone="violet"
      title="Table tools"
      description="Everything you need at the table — dice, timers, generators, and quick reference. Link a campaign to save generated content to your world."
      scrollMode="fill"
      bodyClassName="!p-0"
    >
      <Suspense fallback={<CampaignPanelSkeleton />}>
        <GMToolsPanel
          variant="workspace"
          campaignId=""
          battles={[]}
          checklistItems={checklist}
          onChecklistChange={handleChecklistChange}
          onAddNPC={noopAdd}
          onAddLocation={noopAdd}
          onAddQuest={noopAdd}
          onDeleteBattle={async () => {}}
        />
      </Suspense>
    </GmWorkspacePage>
  );
}
