import { Dice5 } from 'lucide-react';

import { GmToolCard } from './gm-tool-card';

export function ActionRollResolverCard() {
  return (
    <GmToolCard
      id="action-roll-resolver"
      title="Action Roll Resolver"
      hint="Daggerheart roll outcomes at a glance"
      icon={Dice5}
      iconClassName="text-amber-500"
      defaultOpen={false}
    >
      <div className="grid gap-1.5 sm:grid-cols-2">
        <div className="rounded-md border-l-4 border-yellow-500 bg-yellow-500/5 p-2">
          <p className="text-xs font-bold text-yellow-600 dark:text-yellow-400">
            Critical Success (nat 20)
          </p>
          <p className="text-muted-foreground text-xs">
            Auto-success + bonus. Roll extra damage die.
          </p>
        </div>
        <div className="rounded-md border-l-4 border-sky-500 bg-sky-500/5 p-2">
          <p className="text-xs font-bold text-sky-600 dark:text-sky-400">
            Success with Hope
          </p>
          <p className="text-muted-foreground text-xs">
            &quot;Yes, and...&quot; — They succeed and gain a Hope. Let the
            player describe it.
          </p>
        </div>
        <div className="rounded-md border-l-4 border-purple-500 bg-purple-500/5 p-2">
          <p className="text-xs font-bold text-purple-600 dark:text-purple-400">
            Success with Fear
          </p>
          <p className="text-muted-foreground text-xs">
            &quot;Yes, but...&quot; — They succeed, but you gain a Fear. Make a
            minor GM move.
          </p>
        </div>
        <div className="rounded-md border-l-4 border-orange-500 bg-orange-500/5 p-2">
          <p className="text-xs font-bold text-orange-600 dark:text-orange-400">
            Failure with Hope
          </p>
          <p className="text-muted-foreground text-xs">
            &quot;No, but...&quot; — They fail, but gain a Hope. Offer a silver
            lining.
          </p>
        </div>
        <div className="rounded-md border-l-4 border-red-500 bg-red-500/5 p-2">
          <p className="text-xs font-bold text-red-600 dark:text-red-400">
            Failure with Fear
          </p>
          <p className="text-muted-foreground text-xs">
            &quot;No, and...&quot; — They fail and it gets worse. You gain a
            Fear. Make a hard GM move.
          </p>
        </div>
      </div>
    </GmToolCard>
  );
}
