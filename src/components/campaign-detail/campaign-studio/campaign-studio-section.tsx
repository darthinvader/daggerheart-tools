import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

/** Replaces Radix `TabsContent` inside the campaign studio shell. */
export function CampaignStudioSection({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('campaign-studio-section w-full space-y-6', className)}>
      {children}
    </div>
  );
}
