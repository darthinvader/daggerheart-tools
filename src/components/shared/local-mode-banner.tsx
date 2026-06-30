import { WifiOff } from 'lucide-react';

import { useAuth } from '@/components/providers';

/** Shown when Supabase is unreachable — data is stored in the browser only. */
export function LocalModeBanner() {
  const { isLocalOnly } = useAuth();
  if (!isLocalOnly) return null;

  return (
    <div
      className="border-b border-amber-500/30 bg-amber-500/10 px-3 py-1.5 text-center text-xs text-amber-950 dark:text-amber-50"
      role="status"
    >
      <WifiOff className="mr-1.5 inline size-3.5 align-text-bottom" />
      Offline — changes are saved on this device only. Sign in when you&apos;re
      back online to sync with the cloud.
    </div>
  );
}
