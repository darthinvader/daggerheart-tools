import { Gift } from 'lucide-react';
import { lazy, Suspense, useState } from 'react';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';

import { GmToolCard } from './gm-tool-card';

const LootGeneratorPanel = lazy(
  () => import('@/components/loot-generator/loot-generator')
);

export function LootGeneratorLauncher() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <GmToolCard
        id="loot-generator"
        title="Loot generator"
        hint="Tier-based weapons, armor, consumables, and gold"
        icon={Gift}
        iconClassName="bg-amber-500/10 text-amber-600 dark:text-amber-400"
        defaultOpen={false}
        density="compact"
      >
        <p className="text-muted-foreground mb-3 text-xs leading-relaxed">
          Roll treasure by tier and category. Results copy to clipboard for
          quick improv at the table.
        </p>
        <Button className="w-full" size="sm" onClick={() => setOpen(true)}>
          Open loot generator
        </Button>
      </GmToolCard>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Loot generator</DialogTitle>
            <DialogDescription>
              SRD-aligned tier tables — weapons, armor, consumables, and gold.
            </DialogDescription>
          </DialogHeader>
          <Suspense
            fallback={
              <div className="space-y-3 py-4">
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-32 w-full" />
              </div>
            }
          >
            <LootGeneratorPanel embedded />
          </Suspense>
        </DialogContent>
      </Dialog>
    </>
  );
}
