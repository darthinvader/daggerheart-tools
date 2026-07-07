/**
 * Campaign detail route — loading + not-found states.
 */
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

export function CampaignLoadingState() {
  return (
    <div className="container mx-auto space-y-4 px-4 py-4">
      {/* Header skeleton */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="bg-muted h-8 w-8 animate-pulse rounded-lg" />
          <div className="bg-muted h-8 w-60 animate-pulse rounded-lg" />
          <div className="bg-muted h-5 w-16 animate-pulse rounded-full" />
        </div>
        <div className="bg-muted h-9 w-28 animate-pulse rounded-lg" />
      </div>
      {/* Tab bar skeleton */}
      <div className="flex gap-1 overflow-hidden">
        {Array.from({ length: 8 }).map((_, i) => (
          <div
            key={i}
            className="bg-muted h-9 w-20 animate-pulse rounded-lg"
            style={{ animationDelay: `${i * 50}ms` }}
          />
        ))}
      </div>
      {/* Content skeleton */}
      <div className="space-y-4">
        <div className="bg-muted h-32 animate-pulse rounded-xl" />
        <div className="grid gap-4 md:grid-cols-2">
          <div className="bg-muted h-40 animate-pulse rounded-xl" />
          <div className="bg-muted h-40 animate-pulse rounded-xl" />
        </div>
      </div>
    </div>
  );
}

export function CampaignNotFoundState({ onBack }: { onBack: () => void }) {
  return (
    <div className="container mx-auto px-4 py-4">
      <Card>
        <CardContent className="py-12 text-center">
          <p className="text-muted-foreground">Campaign not found</p>
          <Button variant="outline" className="mt-4" onClick={onBack}>
            Back to Campaigns
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
