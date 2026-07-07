import { ChefHat, Settings2 } from 'lucide-react';

import { Button } from '@/components/ui/button';

export function BeastFeastModuleGate() {
  return (
    <div className="beast-feast-hero flex flex-col items-center justify-center gap-4 px-6 py-14 text-center">
      <div className="beast-feast-stat-icon mx-auto size-14 rounded-2xl">
        <ChefHat className="size-7" aria-hidden />
      </div>
      <div className="max-w-md space-y-2">
        <h3 className="text-lg font-semibold tracking-tight">
          Enable Beast Feast for this campaign
        </h3>
        <p className="text-muted-foreground text-sm leading-relaxed">
          Turn on the module from the campaign menu (⋯) to unlock the kitchen,
          party cookbook, harvest tools, and the full in-tab rulebook.
        </p>
      </div>
      <Button
        type="button"
        variant="secondary"
        className="gap-2"
        onClick={() => {
          document
            .querySelector<HTMLButtonElement>(
              '[aria-label="Campaign menu"], button:has(svg.lucide-more-horizontal)'
            )
            ?.click();
        }}
      >
        <Settings2 className="size-4" />
        Open campaign menu
      </Button>
    </div>
  );
}
