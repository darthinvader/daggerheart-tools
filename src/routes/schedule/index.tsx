/**
 * Schedule Landing Page
 *
 * Shows a friendly landing page when users visit /schedule without a share code.
 * Directs them to the GM scheduling tools or explains how scheduling polls work.
 */
import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { CalendarCheck, Clock, Link2, Mail, Sparkles } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

export const Route = createFileRoute('/schedule/')({
  component: ScheduleLandingPage,
});

function ScheduleLandingPage() {
  const navigate = useNavigate();

  return (
    <div className="container mx-auto max-w-2xl px-4 py-12">
      <div className="mb-8 text-center">
        <div className="bg-primary/10 mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full">
          <CalendarCheck className="text-primary h-8 w-8" />
        </div>
        <h1 className="mb-2 text-3xl font-bold">Session Scheduling</h1>
        <p className="text-muted-foreground">
          Find the perfect time for your next Daggerheart session with
          easy-to-use scheduling polls.
        </p>
      </div>

      <div className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="text-primary h-5 w-5" />
              For Game Masters
            </CardTitle>
            <CardDescription>
              Create scheduling polls and share them with your players.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="bg-muted/50 flex items-start gap-3 rounded-lg p-3">
                <Clock className="text-muted-foreground mt-0.5 h-4 w-4 shrink-0" />
                <div>
                  <p className="text-sm font-medium">Create Time Slots</p>
                  <p className="text-muted-foreground text-xs">
                    Propose multiple session times for your players to vote on.
                  </p>
                </div>
              </div>
              <div className="bg-muted/50 flex items-start gap-3 rounded-lg p-3">
                <Link2 className="text-muted-foreground mt-0.5 h-4 w-4 shrink-0" />
                <div>
                  <p className="text-sm font-medium">Shareable Links</p>
                  <p className="text-muted-foreground text-xs">
                    Send a simple link—no login required for players to vote.
                  </p>
                </div>
              </div>
              <div className="bg-muted/50 flex items-start gap-3 rounded-lg p-3">
                <Mail className="text-muted-foreground mt-0.5 h-4 w-4 shrink-0" />
                <div>
                  <p className="text-sm font-medium">See Availability</p>
                  <p className="text-muted-foreground text-xs">
                    Instantly see which time works best for everyone.
                  </p>
                </div>
              </div>
              <div className="bg-muted/50 flex items-start gap-3 rounded-lg p-3">
                <CalendarCheck className="text-muted-foreground mt-0.5 h-4 w-4 shrink-0" />
                <div>
                  <p className="text-sm font-medium">Confirm & Notify</p>
                  <p className="text-muted-foreground text-xs">
                    Lock in the best slot and let everyone know.
                  </p>
                </div>
              </div>
            </div>
            <Button
              className="w-full"
              onClick={() => navigate({ to: '/gm/scheduling' })}
            >
              <CalendarCheck className="mr-2 h-4 w-4" />
              Go to GM Scheduling
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="text-primary h-5 w-5" />
              For Players
            </CardTitle>
            <CardDescription>
              Received a scheduling link from your GM?
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground mb-4 text-sm">
              Just click the link they sent you and mark which times you can
              play. No account needed—you can vote as a guest!
            </p>
            <div className="bg-muted/50 rounded-lg p-4 text-center">
              <p className="text-muted-foreground text-sm">
                Your GM will share a link like:{' '}
                <code className="bg-background rounded px-1.5 py-0.5 text-xs">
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
