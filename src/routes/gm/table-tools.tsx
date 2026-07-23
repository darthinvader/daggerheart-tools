import {
  createFileRoute,
  type ErrorComponentProps,
  Link,
} from '@tanstack/react-router';
import { Swords, Wrench } from 'lucide-react';
import { lazy, Suspense, useCallback, useState } from 'react';
import { toast } from 'sonner';

import type { ChecklistItem } from '@/components/campaign-detail/gm-tools/types';
import { CampaignPanelSkeleton } from '@/components/campaign-detail/tab-contents-shared';
import { GmWorkspacePage } from '@/components/gm/gm-workspace-page';
import { Button } from '@/components/ui/button';
import { RouteErrorFallback } from '@/components/ui/route-error-fallback';

const GMToolsPanel = lazy(() =>
  import('@/components/campaign-detail/gm-tools/gm-tools-panel').then(m => ({
    default: m.GMToolsPanel,
  }))
);

const STANDALONE_CHECKLIST_KEY = 'gm-standalone-prep-checklist';

const DEFAULT_CHECKLIST: ChecklistItem[] = [
  { id: 's-1', text: 'Review safety tools & lines/veils', checked: false },
  {
    id: 's-2',
    text: 'Set Fear pool to 0 — refill on PC failures',
    checked: false,
  },
  {
    id: 's-3',
    text: 'Prep spotlight plan and environment features',
    checked: false,
  },
  {
    id: 's-4',
    text: 'Have a backup battle or complication',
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
      description="Prep → play → improv. Timer and dice up top; reference cards below."
      scrollMode="fill"
      bodyClassName="!p-0 flex min-h-0 flex-1 flex-col"
      actions={
        <Button asChild variant="secondary" size="sm">
          <Link to="/gm/battles">
            <Swords className="mr-1.5 size-4" />
            Battles
          </Link>
        </Button>
      }
    >
      <Suspense fallback={<CampaignPanelSkeleton />}>
        <GMToolsPanel
          variant="workspace"
          layoutMode="section-grid"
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
