import { Compass } from 'lucide-react';

import { GmToolCard } from './gm-tool-card';

export function GmPrinciplesCard() {
  const principles = [
    {
      title: 'Be a Fan of the Players',
      desc: 'Root for their success. Make their victories feel earned.',
    },
    {
      title: 'Address the Characters',
      desc: 'Speak to characters, not players. Keep the fiction alive.',
    },
    {
      title: 'Begin and End with Fiction',
      desc: 'Frame rules in the story. Start with what happens, not mechanics.',
    },
    {
      title: 'Ask Questions',
      desc: 'Build on answers. Let players shape the world with you.',
    },
    {
      title: 'Make the World Feel Real',
      desc: 'NPCs have motives. Environments react. Consequences flow naturally.',
    },
    {
      title: 'Telegraph Danger',
      desc: 'Show threats before they strike. Give players a chance to act.',
    },
    {
      title: 'Think Off-Screen',
      desc: "The world moves even when players aren't looking. Advance threats and allies.",
    },
  ];

  return (
    <GmToolCard
      id="gm-principles"
      title="GM Principles"
      hint="Your north star while running the game"
      icon={Compass}
      iconClassName="text-sky-500"
    >
      <div className="grid gap-1 sm:grid-cols-2">
        {principles.map(p => (
          <div key={p.title} className="bg-muted/30 rounded px-2 py-1.5">
            <p className="text-[11px] leading-tight font-semibold">{p.title}</p>
            <p className="text-muted-foreground text-[10px] leading-snug">
              {p.desc}
            </p>
          </div>
        ))}
      </div>
    </GmToolCard>
  );
}
