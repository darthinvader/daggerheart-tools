import { Compass } from 'lucide-react';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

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
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Compass className="h-4 w-4 text-sky-500" />
          GM Principles
        </CardTitle>
        <CardDescription>
          Your north star while running the game
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-1">
        {principles.map(p => (
          <div key={p.title} className="bg-muted/50 rounded-md px-2 py-1.5">
            <p className="text-xs font-semibold">{p.title}</p>
            <p className="text-muted-foreground text-[11px]">{p.desc}</p>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
