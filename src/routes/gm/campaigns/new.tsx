import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  LogIn,
  Map,
  Sparkles,
} from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

import {
  FrameCard,
  FramePreview,
} from '@/components/campaign-detail/campaign-frame-components';
import { useAuth } from '@/components/providers';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { createCampaign } from '@/features/campaigns/campaign-storage';
import { CAMPAIGN_FRAME_TEMPLATES } from '@/lib/data/campaign-frames';

export const Route = createFileRoute('/gm/campaigns/new')({
  component: NewCampaignPage,
});

function StepIndicator({
  currentStep,
  steps,
}: {
  currentStep: number;
  steps: string[];
}) {
  return (
    <div className="mb-8">
      <div className="flex items-center justify-between">
        {steps.map((step, index) => {
          const isActive = index + 1 === currentStep;
          const isCompleted = index + 1 < currentStep;
          return (
            <div key={step} className="flex flex-1 items-center">
              <div className="flex flex-col items-center">
                <div
                  className={`flex size-8 items-center justify-center rounded-full text-sm font-semibold transition-colors ${
                    isActive
                      ? 'bg-primary text-primary-foreground'
                      : isCompleted
                        ? 'bg-primary/80 text-primary-foreground'
                        : 'bg-muted text-muted-foreground'
                  }`}
                >
                  {isCompleted ? <Check className="size-4" /> : index + 1}
                </div>
                <span
                  className={`mt-1.5 text-xs font-medium ${
                    isActive
                      ? 'text-foreground'
                      : isCompleted
                        ? 'text-foreground/80'
                        : 'text-muted-foreground'
                  }`}
                >
                  {step}
                </span>
              </div>
              {index < steps.length - 1 && (
                <div
                  className={`mx-2 h-px flex-1 transition-colors ${
                    isCompleted ? 'bg-primary/50' : 'bg-muted'
                  }`}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function NewCampaignPage() {
  const { isAuthenticated, isLoading: isAuthLoading } = useAuth();
  const navigate = useNavigate();
  const [selectedFrameId, setSelectedFrameId] = useState<string | null>(null);
  const [campaignName, setCampaignName] = useState('');
  const [isCreating, setIsCreating] = useState(false);

  const templates = CAMPAIGN_FRAME_TEMPLATES;
  const selectedFrame = templates.find(f => f.id === selectedFrameId);

  // Determine current step
  let currentStep = 1;
  if (campaignName.trim() || selectedFrameId) currentStep = 2;
  if (selectedFrameId) currentStep = 3;

  const handleCreate = async () => {
    if (!selectedFrameId || !isAuthenticated) return;
    setIsCreating(true);
    try {
      const campaign = await createCampaign(
        selectedFrameId,
        campaignName.trim() || undefined
      );
      navigate({
        to: '/gm/campaigns/$id',
        params: { id: campaign.id },
        search: { tab: 'overview' },
      });
    } catch {
      toast.error('Failed to create campaign — please try again');
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <div className="container mx-auto max-w-5xl px-4 py-8">
      {/* Back button */}
      <Button
        variant="ghost"
        size="sm"
        className="mb-6"
        onClick={() => navigate({ to: '/gm/campaigns' })}
      >
        <ArrowLeft className="mr-2 size-4" />
        Back to Campaigns
      </Button>

      {/* Header */}
      <div className="mb-2">
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-xl bg-emerald-500/10">
            <Sparkles className="size-5 text-emerald-500" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Create New Campaign</h1>
            <p className="text-muted-foreground text-sm">
              Choose a campaign frame to get started. You can customize
              everything after creation.
            </p>
          </div>
        </div>
      </div>

      <StepIndicator
        currentStep={currentStep}
        steps={['Name', 'Frame', 'Create']}
      />

      {!isAuthLoading && !isAuthenticated && (
        <Alert className="mb-6 border-amber-200 bg-amber-50 dark:border-amber-900 dark:bg-amber-950">
          <LogIn className="size-4 text-amber-600 dark:text-amber-400" />
          <AlertTitle className="text-amber-800 dark:text-amber-200">
            Account Required
          </AlertTitle>
          <AlertDescription className="text-amber-700 dark:text-amber-300">
            You need to{' '}
            <Link
              to="/login"
              className="font-medium underline hover:no-underline"
            >
              sign in
            </Link>{' '}
            to create and save campaigns. Campaigns created without an account
            cannot be saved.
          </AlertDescription>
        </Alert>
      )}

      <div className="grid gap-6 lg:grid-cols-5">
        {/* Left column: Name + Frame selection */}
        <div className="space-y-6 lg:col-span-3">
          {/* Name section */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <span className="bg-primary text-primary-foreground flex size-6 items-center justify-center rounded-full text-xs font-bold">
                  1
                </span>
                Campaign Name
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <Label htmlFor="campaign-name" className="text-sm font-medium">
                  Name (optional)
                </Label>
                <Input
                  id="campaign-name"
                  placeholder="My Awesome Campaign"
                  value={campaignName}
                  onChange={e => setCampaignName(e.target.value)}
                  className="mt-1.5"
                />
                <p className="text-muted-foreground mt-1.5 text-xs">
                  Leave blank to use the frame name as the campaign name
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Frame selection section */}
          <div>
            <div className="mb-3 flex items-center gap-2">
              <span className="bg-primary text-primary-foreground flex size-6 items-center justify-center rounded-full text-xs font-bold">
                2
              </span>
              <h2 className="text-base font-semibold">
                Select a Campaign Frame
              </h2>
            </div>
            <div className="grid gap-3">
              {templates.map(frame => (
                <FrameCard
                  key={frame.id}
                  frame={frame}
                  isSelected={selectedFrameId === frame.id}
                  onSelect={() => setSelectedFrameId(frame.id)}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Right column: Preview + Create */}
        <div className="lg:col-span-2">
          <div className="lg:sticky lg:top-20">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <span className="bg-primary text-primary-foreground flex size-6 items-center justify-center rounded-full text-xs font-bold">
                    3
                  </span>
                  {selectedFrame ? 'Frame Preview' : 'Preview'}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {selectedFrame ? (
                  <FramePreview frame={selectedFrame} />
                ) : (
                  <div className="flex flex-col items-center justify-center py-12 text-center">
                    <div className="bg-muted mb-4 flex size-16 items-center justify-center rounded-2xl">
                      <Map className="text-muted-foreground size-8" />
                    </div>
                    <h3 className="mb-1 font-semibold">
                      Select a campaign frame
                    </h3>
                    <p className="text-muted-foreground max-w-xs text-sm">
                      Choose a frame from the list to preview its details here
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>

            {selectedFrame && (
              <Button
                className="mt-4 w-full"
                size="lg"
                onClick={handleCreate}
                disabled={isCreating || !isAuthenticated}
              >
                {isCreating ? (
                  <>
                    <Skeleton className="mr-2 size-4 rounded-full" />
                    Creating...
                  </>
                ) : (
                  <>
                    Create Campaign
                    <ArrowRight className="ml-2 size-4" />
                  </>
                )}
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
