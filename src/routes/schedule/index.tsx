/**
 * Schedule Landing Page
 *
 * Shows a friendly landing page when users visit /schedule without a share code.
 * Directs them to the GM scheduling tools or explains how scheduling polls work.
 */
import { createFileRoute, useNavigate } from '@tanstack/react-router';
import {
  CalendarCheck,
  Clock,
  Dices,
  Link2,
  Sparkles,
  Users,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardTitle,
} from '@/components/ui/card';

export const Route = createFileRoute('/schedule/')({
  component: ScheduleLandingPage,
});

function FeatureItem({
  icon: Icon,
  title,
  description,
}: {
  icon: React.ElementType;
  title: string;
  description: string;
}) {
  return (
    <div className="bg-muted/40 hover:bg-muted/60 flex items-start gap-3 rounded-xl p-3 transition-colors">
      <div className="bg-primary/10 flex size-8 shrink-0 items-center justify-center rounded-lg">
        <Icon className="text-primary size-4" />
      </div>
      <div>
        <p className="text-sm font-semibold">{title}</p>
        <p className="text-muted-foreground text-xs leading-relaxed">
          {description}
        </p>
      </div>
    </div>
  );
}

function ScheduleLandingPage() {
  const navigate = useNavigate();

  return (
    <div className="container mx-auto max-w-2xl px-4 py-12">
      <div className="mb-10 text-center">
        <div className="bg-primary/10 ring-primary/20 mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-2xl ring-1">
          <CalendarCheck className="text-primary h-10 w-10" />
        </div>
        <h1 className="mb-2 text-3xl font-bold tracking-tight">
          Session Scheduling
        </h1>
        <p className="text-muted-foreground mx-auto max-w-md text-base leading-relaxed">
          Find the perfect time for your next Daggerheart session with
          easy-to-use scheduling polls.
        </p>
      </div>

      <div className="space-y-4">
        <Card className="overflow-hidden border-0 shadow-md">
          <div className="bg-gradient-to-r from-blue-500/10 to-purple-500/10 px-6 py-4">
            <CardTitle className="flex items-center gap-2 text-base">
              <Sparkles className="text-primary h-5 w-5" />
              For Game Masters
            </CardTitle>
            <CardDescription className="mt-0.5">
              Create scheduling polls and share them with your players.
            </CardDescription>
          </div>
          <CardContent className="space-y-4 pt-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <FeatureItem
                icon={Clock}
                title="Create Time Slots"
                description="Propose multiple session times for your players to vote on."
              />
              <FeatureItem
                icon={Link2}
                title="Shareable Links"
                description="Send a simple link—no login required for players to vote."
              />
              <FeatureItem
                icon={Users}
                title="See Availability"
                description="Instantly see which time works best for everyone."
              />
              <FeatureItem
                icon={CalendarCheck}
                title="Confirm & Notify"
                description="Lock in the best slot and let everyone know."
              />
            </div>
            <Button
              className="w-full gap-2"
              size="lg"
              onClick={() => navigate({ to: '/gm/scheduling' })}
            >
              <Dices className="h-4 w-4" />
              Go to GM Scheduling
            </Button>
          </CardContent>
        </Card>

        <Card className="overflow-hidden border-0 shadow-sm">
          <div className="bg-gradient-to-r from-amber-500/10 to-orange-500/10 px-6 py-4">
            <CardTitle className="flex items-center gap-2 text-base">
              <Users className="h-5 w-5 text-amber-500" />
              For Players
            </CardTitle>
            <CardDescription className="mt-0.5">
              Received a scheduling link from your GM?
            </CardDescription>
          </div>
          <CardContent className="pt-4">
            <p className="text-muted-foreground mb-4 text-sm leading-relaxed">
              Just click the link they sent you and mark which times you can
              play. No account needed—you can vote as a guest!
            </p>
            <div className="bg-muted/40 rounded-lg p-4 text-center">
              <p className="text-muted-foreground text-sm">
                Your GM will share a link like:{' '}
                <code className="bg-background rounded-md border px-2 py-1 font-mono text-xs">
                  /schedule/abc123
                </code>
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
