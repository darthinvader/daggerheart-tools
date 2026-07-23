import { Shield } from 'lucide-react';

import { GmToolCard } from './gm-tool-card';

export function AdversaryTiersCard() {
  const tiers = [
    {
      tier: 'Tier 1 (Minion)',
      hp: '1–6',
      damage: 'd4–d6',
      difficulty: '10–12',
      evasion: '8–10',
      color: 'text-green-600 dark:text-green-400',
    },
    {
      tier: 'Tier 2 (Standard)',
      hp: '6–15',
      damage: 'd6–d10',
      difficulty: '12–15',
      evasion: '10–13',
      color: 'text-blue-600 dark:text-blue-400',
    },
    {
      tier: 'Tier 3 (Elite)',
      hp: '15–30',
      damage: 'd10–d12',
      difficulty: '15–18',
      evasion: '12–16',
      color: 'text-purple-600 dark:text-purple-400',
    },
    {
      tier: 'Tier 4 (Boss)',
      hp: '30–60',
      damage: 'd12–d20',
      difficulty: '18–22',
      evasion: '15–20',
      color: 'text-red-600 dark:text-red-400',
    },
  ];

  return (
    <GmToolCard
      id="adversary-tiers"
      title="Adversary Tiers"
      hint="Quick reference for building encounters"
      icon={Shield}
      iconClassName="text-orange-500"
      defaultOpen={false}
    >
      <div className="space-y-1.5">
        {tiers.map(t => (
          <div key={t.tier} className="bg-muted/50 rounded-md px-2 py-1.5">
            <p className={`text-xs font-bold ${t.color}`}>{t.tier}</p>
            <div className="text-muted-foreground grid grid-cols-2 gap-x-3 text-[11px]">
              <span>HP: {t.hp}</span>
              <span>Damage: {t.damage}</span>
              <span>Difficulty: {t.difficulty}</span>
              <span>Evasion: {t.evasion}</span>
            </div>
          </div>
        ))}
        <div className="bg-muted/50 rounded-md px-2 py-1.5">
          <p className="text-muted-foreground text-[11px]">
            <span className="font-semibold">Damage Thresholds:</span> Minor{' '}
            {'<'}5 · Major 5–9 · Severe 10+
          </p>
        </div>
      </div>
    </GmToolCard>
  );
}
