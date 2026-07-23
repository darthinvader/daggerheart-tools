import { Link } from '@tanstack/react-router';
import { ArrowRight, HelpCircle } from 'lucide-react';

import { Button } from '@/components/ui/button';

import { GmToolCard } from './gm-tool-card';

const ESSENTIAL_REFS = [
  {
    title: 'Fear & Hope',
    body: 'Higher Fear → GM Fear move. Higher Hope → success with Hope.',
  },
  {
    title: 'Action tokens',
    body: 'Spend to act; pass tokens between GM and players each turn.',
  },
  {
    title: 'Difficulty',
    body: 'Easy 5 · Mod 10 · Hard 15 · Very Hard 20 · Legendary 30',
  },
  {
    title: 'Rests',
    body: 'Short Rest: clear some Stress, reset armor. Long Rest: clear all.',
  },
  {
    title: 'Range bands',
    body: 'Melee → Very Close → Close → Far → Very Far',
  },
  {
    title: 'Combat flow',
    body: 'Fear to 0 · place tokens · players act · GM turn when tokens spent.',
  },
] as const;

export function QuickReferenceCard() {
  return (
    <GmToolCard
      id="quick-reference"
      title="Quick reference"
      hint="Table-side reminders — full rules in the guide"
      icon={HelpCircle}
      iconClassName="text-blue-500"
      defaultOpen={false}
    >
      <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
        {ESSENTIAL_REFS.map(ref => (
          <div key={ref.title} className="bg-muted/40 rounded-md px-2.5 py-2">
            <p className="text-xs font-semibold">{ref.title}</p>
            <p className="text-muted-foreground text-[11px] leading-snug">
              {ref.body}
            </p>
          </div>
        ))}
      </div>
      <Button variant="ghost" size="sm" className="mt-3 w-full" asChild>
        <Link to="/rules">
          Open rules guide
          <ArrowRight className="ml-1.5 size-3.5" />
        </Link>
      </Button>
    </GmToolCard>
  );
}
