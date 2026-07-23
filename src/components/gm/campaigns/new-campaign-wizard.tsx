import { Link } from '@tanstack/react-router';
import {
  ArrowRight,
  Check,
  FileText,
  Loader2,
  LogIn,
  Map,
  Search,
  Sparkles,
} from 'lucide-react';
import { useMemo, useState } from 'react';

import { FramePreview } from '@/components/campaign-detail/campaign-frame-components';
import { getComplexityInfo } from '@/components/campaign-detail/campaign-utils';
import { GmBackLink } from '@/components/gm/gm-page-shell';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  CAMPAIGN_FRAME_TEMPLATES,
  CAMPAIGN_TEMPLATE_MODULES,
} from '@/lib/data/campaign-frames';
import type { CampaignFrame } from '@/lib/schemas/campaign';
import { cn } from '@/lib/utils';

const FRAME_ACCENTS: Record<string, string> = {
  blank: 'bg-muted-foreground/40',
  witherwild: 'bg-emerald-500',
  'five-banners': 'bg-rose-500',
  'beast-feast': 'bg-amber-500',
  'age-of-umbra': 'bg-violet-500',
  motherboard: 'bg-cyan-500',
  'colossus-drylands': 'bg-orange-500',
};

const FRAME_ICON_BG: Record<string, string> = {
  blank: 'bg-muted text-muted-foreground',
  witherwild: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
  'five-banners': 'bg-rose-500/10 text-rose-600 dark:text-rose-400',
  'beast-feast': 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
  'age-of-umbra': 'bg-violet-500/10 text-violet-600 dark:text-violet-400',
  motherboard: 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400',
  'colossus-drylands': 'bg-orange-500/10 text-orange-600 dark:text-orange-400',
};

function frameModules(frameId: string) {
  const mods = CAMPAIGN_TEMPLATE_MODULES[frameId];
  if (!mods) return [];
  const labels: string[] = [];
  if (mods.beastFeastEnabled) labels.push('Beast Feast');
  if (mods.calendarEnabled) labels.push('Calendar');
  if (mods.shopEnabled) labels.push('Shop');
  return labels;
}

function FramePickCard({
  frame,
  isSelected,
  onSelect,
}: {
  frame: CampaignFrame;
  isSelected: boolean;
  onSelect: () => void;
}) {
  const isBlank = frame.id === 'blank';
  const complexity = getComplexityInfo(frame.complexity);
  const modules = frameModules(frame.id);

  return (
    <button
      type="button"
      onClick={onSelect}
      className={cn(
        'new-campaign-frame-card group relative flex h-full min-h-[8.5rem] flex-col rounded-lg border text-left transition-colors',
        isSelected
          ? 'border-primary bg-primary/5 ring-primary/30 ring-1'
          : 'border-border/40 bg-muted/15 hover:bg-muted/30'
      )}
    >
      <span
        className={cn(
          'absolute top-0 left-0 h-full w-1 rounded-l-lg',
          FRAME_ACCENTS[frame.id] ?? 'bg-primary'
        )}
        aria-hidden
      />
      <div className="flex flex-1 flex-col gap-2 p-3 pl-3.5">
        <div className="flex items-start justify-between gap-2">
          <div
            className={cn(
              'flex size-8 shrink-0 items-center justify-center rounded-md',
              FRAME_ICON_BG[frame.id] ?? 'bg-primary/10 text-primary'
            )}
          >
            {isBlank ? (
              <FileText className="size-4" aria-hidden />
            ) : (
              <Map className="size-4" aria-hidden />
            )}
          </div>
          {isSelected ? (
            <span className="bg-primary flex size-5 shrink-0 items-center justify-center rounded-full">
              <Check className="text-primary-foreground size-3" aria-hidden />
            </span>
          ) : null}
        </div>
        <div className="min-w-0 flex-1">
          <p className="line-clamp-1 text-sm font-semibold">{frame.name}</p>
          {!isBlank ? (
            <Badge
              variant="secondary"
              className={cn('mt-1 text-[10px]', complexity.color)}
            >
              {complexity.label}
            </Badge>
          ) : (
            <p className="text-muted-foreground mt-0.5 text-[11px]">
              Custom frame from scratch
            </p>
          )}
          {!isBlank && frame.pitch ? (
            <p className="text-muted-foreground mt-2 line-clamp-3 text-xs leading-relaxed">
              {frame.pitch}
            </p>
          ) : null}
        </div>
        {!isBlank && (frame.toneAndFeel.length > 0 || modules.length > 0) ? (
          <div className="flex flex-wrap gap-1">
            {modules.map(label => (
              <Badge
                key={label}
                variant="outline"
                className="rounded-full text-[10px]"
              >
                {label}
              </Badge>
            ))}
            {frame.toneAndFeel.slice(0, 2).map(tone => (
              <Badge
                key={tone}
                variant="outline"
                className="text-muted-foreground rounded-full text-[10px]"
              >
                {tone}
              </Badge>
            ))}
          </div>
        ) : null}
      </div>
    </button>
  );
}

export function NewCampaignWizard({
  isAuthenticated,
  isAuthLoading,
  campaignName,
  onCampaignNameChange,
  selectedFrameId,
  onSelectFrame,
  isCreating,
  onCreate,
}: {
  isAuthenticated: boolean;
  isAuthLoading: boolean;
  campaignName: string;
  onCampaignNameChange: (value: string) => void;
  selectedFrameId: string | null;
  onSelectFrame: (id: string) => void;
  isCreating: boolean;
  onCreate: () => void;
}) {
  const [query, setQuery] = useState('');

  const templates = CAMPAIGN_FRAME_TEMPLATES;
  const selectedFrame = templates.find(f => f.id === selectedFrameId) ?? null;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return templates;
    return templates.filter(
      frame =>
        frame.name.toLowerCase().includes(q) ||
        frame.pitch.toLowerCase().includes(q) ||
        frame.toneAndFeel.some(t => t.toLowerCase().includes(q)) ||
        frame.themes.some(t => t.toLowerCase().includes(q))
    );
  }, [query, templates]);

  const canCreate = Boolean(selectedFrameId && isAuthenticated && !isCreating);

  return (
    <div className="new-campaign-wizard space-y-3">
      <GmBackLink to="/gm/campaigns" label="Back to campaigns" />

      {!isAuthLoading && !isAuthenticated ? (
        <div className="flex items-start gap-2 rounded-lg border border-amber-500/30 bg-amber-500/8 px-3 py-2.5 text-sm">
          <LogIn className="mt-0.5 size-4 shrink-0 text-amber-600 dark:text-amber-400" />
          <p className="text-amber-900 dark:text-amber-100">
            <Link
              to="/login"
              className="font-medium underline hover:no-underline"
            >
              Sign in
            </Link>{' '}
            to save campaigns to your account.
          </p>
        </div>
      ) : null}

      <div className="grid gap-3 xl:grid-cols-[minmax(0,1.2fr)_minmax(18rem,0.8fr)]">
        <div className="space-y-3">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <div className="relative min-w-0 flex-1">
              <Search className="text-muted-foreground absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2" />
              <Input
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Search frames by name, tone, or theme…"
                className="bg-muted/30 h-9 border-0 pl-8 shadow-none"
                aria-label="Search campaign frames"
              />
            </div>
            <p className="text-muted-foreground shrink-0 text-xs tabular-nums">
              {filtered.length} frame{filtered.length === 1 ? '' : 's'}
            </p>
          </div>

          <div className="new-campaign-frame-grid grid grid-cols-1 gap-2 sm:grid-cols-2 2xl:grid-cols-3">
            {filtered.map(frame => (
              <FramePickCard
                key={frame.id}
                frame={frame}
                isSelected={selectedFrameId === frame.id}
                onSelect={() => onSelectFrame(frame.id)}
              />
            ))}
          </div>

          {filtered.length === 0 ? (
            <p className="text-muted-foreground py-8 text-center text-sm">
              No frames match your search.
            </p>
          ) : null}
        </div>

        <aside className="new-campaign-sidebar flex flex-col gap-3 xl:sticky xl:top-2 xl:self-start">
          <section className="bg-muted/15 overflow-hidden rounded-lg">
            <header className="border-border/30 flex items-center gap-2 border-b px-3 py-2">
              <Sparkles className="size-3.5 text-emerald-500" aria-hidden />
              <h2 className="text-sm font-medium">Campaign details</h2>
            </header>
            <div className="space-y-3 p-3">
              <div>
                <Label htmlFor="new-campaign-name" className="text-xs">
                  Campaign name
                </Label>
                <Input
                  id="new-campaign-name"
                  placeholder={
                    selectedFrame?.name ?? 'Name your campaign (optional)'
                  }
                  value={campaignName}
                  onChange={e => onCampaignNameChange(e.target.value)}
                  className="mt-1.5 h-9"
                />
                <p className="text-muted-foreground mt-1 text-[11px]">
                  Leave blank to use the frame name.
                </p>
              </div>

              {selectedFrame ? (
                <div className="text-muted-foreground flex flex-wrap gap-2 text-[11px]">
                  <span className="bg-muted/40 rounded-full px-2 py-0.5">
                    {selectedFrame.sessionZeroQuestions.length} session-zero
                    prompts
                  </span>
                  <span className="bg-muted/40 rounded-full px-2 py-0.5">
                    {selectedFrame.mechanics.length} custom mechanics
                  </span>
                  {frameModules(selectedFrame.id).map(label => (
                    <span
                      key={label}
                      className="bg-primary/10 text-primary rounded-full px-2 py-0.5"
                    >
                      {label} module
                    </span>
                  ))}
                </div>
              ) : null}
            </div>
          </section>

          <section className="bg-muted/15 flex min-h-[14rem] flex-1 flex-col overflow-hidden rounded-lg">
            <header className="border-border/30 border-b px-3 py-2">
              <h2 className="text-sm font-medium">
                {selectedFrame ? selectedFrame.name : 'Frame preview'}
              </h2>
              <p className="text-muted-foreground text-[11px]">
                {selectedFrame
                  ? 'SRD pitch, themes, and mechanics'
                  : 'Pick a frame to see the full pitch'}
              </p>
            </header>
            <div className="min-h-0 flex-1 overflow-y-auto p-3">
              {selectedFrame ? (
                <FramePreview frame={selectedFrame} />
              ) : (
                <div className="flex h-full flex-col items-center justify-center py-8 text-center">
                  <div className="bg-muted mb-3 flex size-12 items-center justify-center rounded-xl">
                    <Map className="text-muted-foreground size-6" />
                  </div>
                  <p className="text-sm font-medium">Choose a campaign frame</p>
                  <p className="text-muted-foreground mt-1 max-w-xs text-xs leading-relaxed">
                    Official SRD frames ship with pitch, themes, distinctions,
                    and mechanics — or start blank.
                  </p>
                </div>
              )}
            </div>
          </section>

          <Button
            className="h-10 w-full"
            size="lg"
            disabled={!canCreate}
            onClick={onCreate}
          >
            {isCreating ? (
              <>
                <Loader2 className="mr-2 size-4 animate-spin" />
                Creating…
              </>
            ) : (
              <>
                Create campaign
                <ArrowRight className="ml-2 size-4" />
              </>
            )}
          </Button>
        </aside>
      </div>
    </div>
  );
}
