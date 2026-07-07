import {
  createFileRoute,
  type ErrorComponentProps,
  Link,
} from '@tanstack/react-router';
import {
  BookOpen,
  ChevronRight,
  Clock,
  Crown,
  Dices,
  FolderOpen,
  FolderPlus,
  MapPin,
  Music,
  Sparkles,
  Swords,
  Target,
  User,
  Users,
  Wrench,
} from 'lucide-react';
import { useEffect, useState } from 'react';

import {
  GmQuickActionCard,
  GmSectionTitle,
} from '@/components/gm/gm-page-shell';
import { GmWorkspacePage } from '@/components/gm/gm-workspace-page';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { RouteErrorFallback } from '@/components/ui/route-error-fallback';
import { Skeleton } from '@/components/ui/skeleton';
import { listCampaigns } from '@/features/campaigns/campaign-storage';
import {
  CAMPAIGN_STATUS_COLORS,
  CAMPAIGN_STATUS_ICONS,
} from '@/lib/campaign-status-config';
import type { Campaign } from '@/lib/schemas/campaign';
import { formatRelativeTime } from '@/lib/utils/date';

export const Route = createFileRoute('/gm/')({
  component: GmDashboard,
  errorComponent: ({ error }: ErrorComponentProps) => (
    <RouteErrorFallback error={error} />
  ),
});

const QUICK_ACTIONS = [
  {
    to: '/gm/campaigns/new',
    icon: FolderPlus,
    tone: 'emerald' as const,
    title: 'New Campaign',
    description: 'Create from a campaign frame template',
  },
  {
    to: '/gm/campaigns',
    icon: FolderOpen,
    tone: 'blue' as const,
    title: 'My Campaigns',
    description: 'View and manage saved campaigns',
  },
  {
    to: '/gm/table-tools',
    icon: Wrench,
    tone: 'violet' as const,
    title: 'Table Tools',
    description: 'Dice, timers, generators, and quick reference',
  },
  {
    to: '/gm/saved-encounters',
    icon: Swords,
    tone: 'rose' as const,
    title: 'Combat Encounters',
    description: 'Manage encounters and adversaries',
  },
  {
    to: '/gm/scheduling',
    icon: Clock,
    tone: 'violet' as const,
    title: 'Session Scheduling',
    description: 'Availability polls and voting links',
  },
  {
    to: '/gm/soundboard',
    icon: Music,
    tone: 'pink' as const,
    title: 'Soundboard',
    description: 'Ambient music, SFX, and audio links',
  },
  {
    to: '/gm/battle-tracker',
    icon: Dices,
    tone: 'orange' as const,
    title: 'Quick Battle',
    description: 'Standalone tracker for quick combat',
  },
];

function StatCard({
  icon,
  label,
  value,
  accentColor,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  accentColor?: string;
}) {
  return (
    <div className="gm-stat-card flex items-center gap-3 p-4">
      <div
        className={`flex size-10 shrink-0 items-center justify-center rounded-lg ${accentColor ?? 'bg-muted'}`}
      >
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-2xl leading-none font-bold tracking-tight tabular-nums">
          {value}
        </p>
        <p className="text-muted-foreground mt-1 text-xs">{label}</p>
      </div>
    </div>
  );
}

function WelcomeCard() {
  return (
    <Card className="border-border/60 relative mb-8 overflow-hidden shadow-sm">
      <div className="pointer-events-none absolute -top-8 -right-8 size-32 opacity-[0.04]">
        <Sparkles className="size-full" />
      </div>
      <CardContent className="space-y-4 p-6">
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-xl bg-amber-500/10">
            <Sparkles className="size-5 text-amber-500" />
          </div>
          <div>
            <p className="font-semibold tracking-tight">Welcome, GM</p>
            <p className="text-muted-foreground text-sm">
              Your command center for campaigns and table tools
            </p>
          </div>
        </div>
        <p className="text-muted-foreground text-sm leading-relaxed">
          Start with a campaign frame — pre-built or blank — then add NPCs,
          locations, quests, and run sessions from the studio.
        </p>
        <Button asChild>
          <Link to="/gm/campaigns/new">
            <FolderPlus className="mr-2 size-4" />
            Create your first campaign
          </Link>
        </Button>
      </CardContent>
    </Card>
  );
}

function WorldAtAGlanceSection({ campaigns }: { campaigns: Campaign[] }) {
  const stats = {
    campaigns: campaigns.length,
    npcs: campaigns.reduce((sum, c) => sum + (c.npcs?.length ?? 0), 0),
    locations: campaigns.reduce(
      (sum, c) => sum + (c.locations?.length ?? 0),
      0
    ),
    quests: campaigns.reduce((sum, c) => sum + (c.quests?.length ?? 0), 0),
    sessions: campaigns.reduce((sum, c) => sum + (c.sessions?.length ?? 0), 0),
    battles: campaigns.reduce((sum, c) => sum + (c.battles?.length ?? 0), 0),
  };

  return (
    <>
      <GmSectionTitle
        title="Your world at a glance"
        action={
          <Button asChild variant="ghost" size="sm">
            <Link to="/gm/campaigns">View all</Link>
          </Button>
        }
      />
      <div className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <StatCard
          icon={<FolderOpen className="size-4 text-blue-500" />}
          label="Campaigns"
          value={stats.campaigns}
          accentColor="bg-blue-500/10"
        />
        <StatCard
          icon={<User className="size-4 text-indigo-500" />}
          label="NPCs"
          value={stats.npcs}
          accentColor="bg-indigo-500/10"
        />
        <StatCard
          icon={<MapPin className="size-4 text-rose-500" />}
          label="Locations"
          value={stats.locations}
          accentColor="bg-rose-500/10"
        />
        <StatCard
          icon={<Target className="size-4 text-orange-500" />}
          label="Quests"
          value={stats.quests}
          accentColor="bg-orange-500/10"
        />
        <StatCard
          icon={<BookOpen className="size-4 text-amber-500" />}
          label="Sessions"
          value={stats.sessions}
          accentColor="bg-amber-500/10"
        />
        <StatCard
          icon={<Swords className="size-4 text-red-500" />}
          label="Battles"
          value={stats.battles}
          accentColor="bg-red-500/10"
        />
      </div>
    </>
  );
}

function getCampaignInitials(name: string): string {
  return name
    .split(' ')
    .map(w => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

function CampaignRow({ campaign }: { campaign: Campaign }) {
  const avatarColors = [
    'bg-blue-500/10 text-blue-600',
    'bg-emerald-500/10 text-emerald-600',
    'bg-violet-500/10 text-violet-600',
    'bg-rose-500/10 text-rose-600',
    'bg-amber-500/10 text-amber-600',
  ];
  const colorIndex = campaign.name.charCodeAt(0) % avatarColors.length;

  return (
    <Link
      to="/gm/campaigns/$id"
      params={{ id: campaign.id }}
      search={{ tab: 'overview' }}
      className="group block"
    >
      <div className="gm-stat-card flex items-center gap-3 p-3 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
        <div
          className={`flex size-9 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${avatarColors[colorIndex]}`}
        >
          {getCampaignInitials(campaign.name)}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate font-medium">{campaign.name}</p>
          <div className="text-muted-foreground flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
            <span>{campaign.sessions?.length ?? 0} sessions</span>
            <span className="hidden sm:inline">·</span>
            <span className="hidden sm:inline">
              {campaign.npcs?.length ?? 0} NPCs
            </span>
            <span className="hidden sm:inline">·</span>
            <span className="hidden sm:inline">
              {campaign.quests?.length ?? 0} quests
            </span>
          </div>
        </div>
        <div className="ml-2 flex shrink-0 items-center gap-2">
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${CAMPAIGN_STATUS_COLORS[campaign.status] ?? CAMPAIGN_STATUS_COLORS.draft}`}
          >
            {CAMPAIGN_STATUS_ICONS[campaign.status]}
            <span className="capitalize">{campaign.status}</span>
          </span>
          <span className="text-muted-foreground hidden items-center gap-1 text-xs whitespace-nowrap sm:flex">
            <Clock className="size-3" />
            {formatRelativeTime(campaign.updatedAt)}
          </span>
          <ChevronRight className="text-muted-foreground size-4 opacity-0 transition-opacity group-hover:opacity-100" />
        </div>
      </div>
    </Link>
  );
}

function GmDashboard() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    listCampaigns()
      .then(setCampaigns)
      .catch(err => {
        console.error(
          'Failed to load campaigns:',
          err instanceof Error ? err.message : err
        );
      })
      .finally(() => setIsLoading(false));
  }, []);

  return (
    <GmWorkspacePage
      icon={Crown}
      tone="amber"
      title="GM command center"
      description="Manage campaigns, track battles, and run sessions from one workspace."
    >
      <GmSectionTitle title="Quick actions" />
      {isLoading ? (
        <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-xl" />
          ))}
        </div>
      ) : (
        <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {QUICK_ACTIONS.map(action => (
            <GmQuickActionCard key={action.to} {...action} />
          ))}
        </div>
      )}

      {isLoading ? (
        <div className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-20 rounded-xl" />
          ))}
        </div>
      ) : campaigns.length === 0 ? (
        <WelcomeCard />
      ) : (
        <WorldAtAGlanceSection campaigns={campaigns} />
      )}

      {!isLoading && campaigns.length > 0 ? (
        <>
          <GmSectionTitle
            title="Recent campaigns"
            action={
              <Button asChild variant="ghost" size="sm">
                <Link to="/gm/campaigns">View all</Link>
              </Button>
            }
          />
          <div className="mb-8 space-y-2">
            {[...campaigns]
              .sort(
                (a, b) =>
                  new Date(b.updatedAt).getTime() -
                  new Date(a.updatedAt).getTime()
              )
              .slice(0, 5)
              .map(campaign => (
                <CampaignRow key={campaign.id} campaign={campaign} />
              ))}
          </div>
        </>
      ) : null}

      <GmSectionTitle title="What you can do" />
      <div className="grid gap-4 md:grid-cols-2">
        <Link to="/gm/campaigns/new" className="block">
          <div className="gm-stat-card border-l-4 border-l-amber-500 p-5 transition-all hover:-translate-y-0.5 hover:shadow-md">
            <div className="mb-3 flex items-center gap-2">
              <div className="flex size-8 items-center justify-center rounded-lg bg-amber-500/10">
                <Crown className="size-4 text-amber-500" />
              </div>
              <p className="font-semibold">Campaign frames</p>
            </div>
            <ul className="text-muted-foreground space-y-1 text-sm">
              <li>Pre-built frames (Witherwild, Five Banners, …)</li>
              <li>Pitch, themes, distinctions, and mechanics</li>
              <li>Character guidance and session zero questions</li>
            </ul>
          </div>
        </Link>
        <Link to="/gm/scheduling" className="block">
          <div className="gm-stat-card border-l-4 border-l-violet-500 p-5 transition-all hover:-translate-y-0.5 hover:shadow-md">
            <div className="mb-3 flex items-center gap-2">
              <div className="flex size-8 items-center justify-center rounded-lg bg-violet-500/10">
                <Users className="size-4 text-violet-500" />
              </div>
              <p className="font-semibold">Player management</p>
            </div>
            <ul className="text-muted-foreground space-y-1 text-sm">
              <li>Invite players via shareable links</li>
              <li>Track character sheets and roster</li>
              <li>Schedule sessions with availability polls</li>
            </ul>
          </div>
        </Link>
      </div>
    </GmWorkspacePage>
  );
}
