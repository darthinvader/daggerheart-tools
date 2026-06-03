import {
  createFileRoute,
  type ErrorComponentProps,
  Link,
} from '@tanstack/react-router';
import {
  Activity,
  BookOpen,
  ChevronRight,
  Clock,
  Crown,
  Dices,
  FolderOpen,
  FolderPlus,
  MapPin,
  Music,
  Scroll,
  Sparkles,
  Swords,
  Target,
  TrendingUp,
  User,
  Users,
} from 'lucide-react';
import { useEffect, useState } from 'react';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { RouteErrorFallback } from '@/components/ui/route-error-fallback';
import { Skeleton } from '@/components/ui/skeleton';
import { listCampaigns } from '@/features/campaigns/campaign-storage';
import type { Campaign } from '@/lib/schemas/campaign';

export const Route = createFileRoute('/gm/')({
  component: GmDashboard,
  errorComponent: ({ error }: ErrorComponentProps) => (
    <RouteErrorFallback error={error} />
  ),
});

function formatRelativeTime(dateString: string): string {
  const now = Date.now();
  const then = new Date(dateString).getTime();
  const diffMs = now - then;
  const diffMins = Math.floor(diffMs / 60_000);
  const diffHours = Math.floor(diffMs / 3_600_000);
  const diffDays = Math.floor(diffMs / 86_400_000);

  if (diffMins < 1) return 'just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 30) return `${diffDays}d ago`;
  return new Date(dateString).toLocaleDateString();
}

const STATUS_COLORS: Record<string, string> = {
  active: 'bg-green-500/10 text-green-600 dark:text-green-400',
  draft: 'bg-zinc-500/10 text-zinc-500 dark:text-zinc-400',
  paused: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
  completed: 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
};

const STATUS_ICONS: Record<string, React.ReactNode> = {
  active: <Activity className="size-3" />,
  draft: <Scroll className="size-3" />,
  paused: <Clock className="size-3" />,
  completed: <TrendingUp className="size-3" />,
};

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
    <Card className="overflow-hidden">
      <CardContent className="flex items-center gap-3 p-4">
        <div
          className={`flex size-10 shrink-0 items-center justify-center rounded-lg ${accentColor ?? 'bg-muted'}`}
        >
          {icon}
        </div>
        <div className="min-w-0">
          <p className="text-2xl leading-none font-bold tracking-tight">
            {value}
          </p>
          <p className="text-muted-foreground mt-1 text-xs">{label}</p>
        </div>
      </CardContent>
    </Card>
  );
}

function DashboardHeader() {
  return (
    <div className="mb-8">
      <div className="flex items-center gap-3">
        <div className="flex size-10 items-center justify-center rounded-xl bg-amber-500/10">
          <Crown className="size-5 text-amber-500" />
        </div>
        <div>
          <h1 className="text-xl font-bold sm:text-2xl lg:text-3xl">
            GM Tools
          </h1>
          <p className="text-muted-foreground text-sm">
            Manage campaigns, track battles, run sessions
          </p>
        </div>
      </div>
    </div>
  );
}

interface QuickActionItem {
  to: string;
  icon: React.ReactNode;
  iconBg: string;
  iconColor: string;
  accentColor: string;
  title: string;
  description: string;
}

const QUICK_ACTIONS: QuickActionItem[] = [
  {
    to: '/gm/campaigns/new',
    icon: <FolderPlus className="size-5" />,
    iconBg: 'bg-emerald-500/10',
    iconColor: 'text-emerald-500',
    accentColor: 'border-t-emerald-500',
    title: 'New Campaign',
    description: 'Create from a campaign frame template',
  },
  {
    to: '/gm/campaigns',
    icon: <FolderOpen className="size-5" />,
    iconBg: 'bg-blue-500/10',
    iconColor: 'text-blue-500',
    accentColor: 'border-t-blue-500',
    title: 'My Campaigns',
    description: 'View and manage saved campaigns',
  },
  {
    to: '/gm/saved-encounters',
    icon: <Swords className="size-5" />,
    iconBg: 'bg-red-500/10',
    iconColor: 'text-red-500',
    accentColor: 'border-t-red-500',
    title: 'Combat Encounters',
    description: 'Manage encounters and adversaries',
  },
  {
    to: '/gm/scheduling',
    icon: <Clock className="size-5" />,
    iconBg: 'bg-violet-500/10',
    iconColor: 'text-violet-500',
    accentColor: 'border-t-violet-500',
    title: 'Session Scheduling',
    description: 'Availability polls and voting links',
  },
  {
    to: '/gm/soundboard',
    icon: <Music className="size-5" />,
    iconBg: 'bg-pink-500/10',
    iconColor: 'text-pink-500',
    accentColor: 'border-t-pink-500',
    title: 'Soundboard',
    description: 'Ambient music, SFX, and audio links',
  },
  {
    to: '/gm/battle-tracker',
    icon: <Dices className="size-5" />,
    iconBg: 'bg-orange-500/10',
    iconColor: 'text-orange-500',
    accentColor: 'border-t-orange-500',
    title: 'Quick Battle',
    description: 'Standalone tracker for quick combat',
  },
];

function QuickActionsSection() {
  return (
    <>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold sm:text-xl">Quick Actions</h2>
      </div>
      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {QUICK_ACTIONS.map(action => (
          <Link key={action.to} to={action.to} className="group block">
            <Card
              className={`h-full cursor-pointer border-t-4 ${action.accentColor} transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg`}
            >
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between">
                  <div
                    className={`flex size-10 items-center justify-center rounded-lg ${action.iconBg} ${action.iconColor}`}
                  >
                    {action.icon}
                  </div>
                  <ChevronRight className="text-muted-foreground size-4 opacity-0 transition-opacity group-hover:opacity-100" />
                </div>
                <CardTitle className="mt-2 text-base">{action.title}</CardTitle>
                <CardDescription className="line-clamp-2 text-xs">
                  {action.description}
                </CardDescription>
              </CardHeader>
            </Card>
          </Link>
        ))}
      </div>
    </>
  );
}

function QuickActionsSkeleton() {
  return (
    <div className="mb-8">
      <Skeleton className="mb-4 h-7 w-40" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="rounded-xl border p-4">
            <div className="flex items-start justify-between">
              <Skeleton className="size-10 rounded-lg" />
            </div>
            <Skeleton className="mt-3 h-5 w-32" />
            <Skeleton className="mt-2 h-4 w-full" />
          </div>
        ))}
      </div>
    </div>
  );
}

function StatsLoadingSkeleton() {
  return (
    <div className="mb-8">
      <Skeleton className="mb-4 h-7 w-48" />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="rounded-xl border p-4">
            <div className="flex items-center gap-3">
              <Skeleton className="size-10 rounded-lg" />
              <div className="space-y-2">
                <Skeleton className="h-6 w-8" />
                <Skeleton className="h-3 w-16" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function WelcomeCard() {
  return (
    <Card className="relative mb-8 overflow-hidden">
      <div className="pointer-events-none absolute -top-8 -right-8 size-32 opacity-[0.03]">
        <Sparkles className="size-full" />
      </div>
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-xl bg-amber-500/10">
            <Sparkles className="size-5 text-amber-500" />
          </div>
          <CardTitle>Welcome, GM!</CardTitle>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-muted-foreground text-sm leading-relaxed">
          Start by creating a Campaign Frame — choose a pre-built setting or
          build your own from scratch. Then add NPCs, locations, quests, and run
          sessions to bring your world to life.
        </p>
        <Button asChild>
          <Link to="/gm/campaigns/new">
            <FolderPlus className="mr-2 size-4" />
            Create Your First Campaign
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
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold sm:text-xl">
          Your World at a Glance
        </h2>
        <Button asChild variant="ghost" size="sm">
          <Link to="/gm/campaigns">View All</Link>
        </Button>
      </div>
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

function CampaignStatsSection({
  campaigns,
  isLoading,
}: {
  campaigns: Campaign[];
  isLoading: boolean;
}) {
  if (isLoading) {
    return <StatsLoadingSkeleton />;
  }

  if (campaigns.length === 0) {
    return <WelcomeCard />;
  }

  return <WorldAtAGlanceSection campaigns={campaigns} />;
}

function getCampaignInitials(name: string): string {
  return name
    .split(' ')
    .map(w => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

function CampaignAvatar({ name, color }: { name: string; color: string }) {
  return (
    <div
      className={`flex size-9 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${color}`}
    >
      {getCampaignInitials(name)}
    </div>
  );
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
      <Card className="transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
        <CardContent className="flex items-center gap-3 py-3">
          <CampaignAvatar
            name={campaign.name}
            color={avatarColors[colorIndex]}
          />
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
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS_COLORS[campaign.status] ?? STATUS_COLORS.draft}`}
            >
              {STATUS_ICONS[campaign.status]}
              <span className="capitalize">{campaign.status}</span>
            </span>
            <span className="text-muted-foreground hidden items-center gap-1 text-xs whitespace-nowrap sm:flex">
              <Clock className="size-3" />
              {formatRelativeTime(campaign.updatedAt)}
            </span>
            <ChevronRight className="text-muted-foreground size-4 opacity-0 transition-opacity group-hover:opacity-100" />
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}

function RecentCampaignsSection({
  campaigns,
  isLoading,
}: {
  campaigns: Campaign[];
  isLoading: boolean;
}) {
  if (isLoading || campaigns.length === 0) {
    return null;
  }

  const recentCampaigns = [...campaigns]
    .sort(
      (a, b) =>
        new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    )
    .slice(0, 5);

  return (
    <>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold sm:text-xl">Recent Campaigns</h2>
        <Button asChild variant="ghost" size="sm">
          <Link to="/gm/campaigns">View All</Link>
        </Button>
      </div>
      <div className="mb-8 space-y-2">
        {recentCampaigns.map(campaign => (
          <CampaignRow key={campaign.id} campaign={campaign} />
        ))}
      </div>
    </>
  );
}

function FeaturesSection() {
  return (
    <>
      <h2 className="mb-4 text-lg font-semibold sm:text-xl">Features</h2>
      <div className="grid gap-4 md:grid-cols-2">
        <Link to="/gm/campaigns/new" className="block">
          <Card className="h-full overflow-hidden border-l-4 border-l-amber-500 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg">
            <CardHeader>
              <div className="flex items-center gap-2">
                <div className="flex size-8 items-center justify-center rounded-lg bg-amber-500/10">
                  <Crown className="size-4 text-amber-500" />
                </div>
                <CardTitle className="text-base">Campaign Frames</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <ul className="text-muted-foreground list-inside list-disc space-y-1 text-sm">
                <li>Pre-built frames (Witherwild, Five Banners)</li>
                <li>Customize pitch, themes, tones, distinctions</li>
                <li>Define campaign mechanics and principles</li>
                <li>Create session zero discussion questions</li>
              </ul>
            </CardContent>
          </Card>
        </Link>

        <Link to="/gm/scheduling" className="block">
          <Card className="h-full overflow-hidden border-l-4 border-l-violet-500 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg">
            <CardHeader>
              <div className="flex items-center gap-2">
                <div className="flex size-8 items-center justify-center rounded-lg bg-violet-500/10">
                  <Users className="size-4 text-violet-500" />
                </div>
                <CardTitle className="text-base">Player Management</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <ul className="text-muted-foreground list-inside list-disc space-y-1 text-sm">
                <li>Invite players via shareable links</li>
                <li>Track character sheets and progression</li>
                <li>Schedule sessions with availability polls</li>
              </ul>
            </CardContent>
          </Card>
        </Link>
      </div>
    </>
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
    <div className="relative">
      {/* Decorative gradient header */}
      <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-64 bg-gradient-to-b from-amber-500/5 via-orange-500/3 to-transparent" />

      <div className="container mx-auto px-4 py-8">
        <DashboardHeader />
        {isLoading ? <QuickActionsSkeleton /> : <QuickActionsSection />}
        <CampaignStatsSection campaigns={campaigns} isLoading={isLoading} />
        <RecentCampaignsSection campaigns={campaigns} isLoading={isLoading} />
        <FeaturesSection />
      </div>
    </div>
  );
}
