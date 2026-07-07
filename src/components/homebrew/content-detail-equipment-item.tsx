/**
 * Content Detail Views — equipment + item.
 */
import { Sparkles, Swords } from 'lucide-react';

import { formatLooseDamageDice } from '@/lib/utils/format-damage';

export function EquipmentDetail({ raw }: { raw: unknown }) {
  const equip = raw as {
    name: string;
    tier?: string;
    type?: string;
    trait?: string;
    range?: string;
    burden?: number;
    damage?: {
      diceType?: string;
      count?: number;
      modifier?: number;
      type?: string;
    };
    features?: Array<{ name: string; description: string }>;
    slots?: number;
    baseScore?: number;
  };

  const damageString = formatLooseDamageDice(equip.damage, 'full');

  return (
    <div className="space-y-4">
      {/* Stats Grid */}
      <div className="bg-muted/40 grid grid-cols-2 gap-3 rounded-lg border p-4 text-sm">
        {equip.tier && (
          <div className="rounded-lg border p-3">
            <div className="text-muted-foreground text-xs">Tier</div>
            <div className="font-semibold">{equip.tier}</div>
          </div>
        )}
        {equip.type && (
          <div className="rounded-lg border p-3">
            <div className="text-muted-foreground text-xs">Type</div>
            <div className="font-semibold">{equip.type}</div>
          </div>
        )}
        {equip.trait && (
          <div className="rounded-lg border p-3">
            <div className="text-muted-foreground text-xs">Trait</div>
            <div className="font-semibold">{equip.trait}</div>
          </div>
        )}
        {equip.range && (
          <div className="rounded-lg border p-3">
            <div className="text-muted-foreground text-xs">Range</div>
            <div className="font-semibold">{equip.range}</div>
          </div>
        )}
        {equip.burden != null && (
          <div className="rounded-lg border p-3">
            <div className="text-muted-foreground text-xs">Burden</div>
            <div className="font-semibold">{equip.burden}</div>
          </div>
        )}
        {equip.slots != null && (
          <div className="rounded-lg border p-3">
            <div className="text-muted-foreground text-xs">Slots</div>
            <div className="font-semibold">{equip.slots}</div>
          </div>
        )}
        {equip.baseScore != null && (
          <div className="rounded-lg border p-3">
            <div className="text-muted-foreground text-xs">Base Score</div>
            <div className="font-semibold">{equip.baseScore}</div>
          </div>
        )}
      </div>

      {/* Damage */}
      {damageString && (
        <div className="rounded-lg border border-red-500/30 bg-gradient-to-r from-red-500/10 to-rose-500/10 p-4">
          <div className="mb-2 inline-flex items-center gap-1 rounded-full border border-red-500/30 bg-red-500/10 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-red-700 uppercase dark:text-red-300">
            <Swords className="size-3" />
            Damage
          </div>
          <div className="text-lg font-bold text-red-700 dark:text-red-400">
            {damageString}
          </div>
        </div>
      )}

      {/* Features */}
      {equip.features && equip.features.length > 0 && (
        <div className="bg-card rounded-lg border p-4">
          <div className="mb-2 inline-flex items-center gap-1 rounded-full border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-amber-700 uppercase dark:text-amber-300">
            <Sparkles className="size-3" />
            Features
          </div>
          <div className="space-y-2">
            {equip.features.map((feat, i) => (
              <div
                key={i}
                className="bg-muted/50 rounded border-l-4 border-l-amber-500/50 p-3"
              >
                <div className="font-medium">{feat.name}</div>
                <p className="text-muted-foreground mt-1 text-sm">
                  {feat.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function ItemDetail({ raw }: { raw: unknown }) {
  const item = raw as {
    name: string;
    tier?: string;
    rarity?: string;
    effect?: string;
    features?: Array<{ name: string; description: string }>;
  };

  return (
    <div className="space-y-4">
      {/* Stats */}
      {(item.tier || item.rarity) && (
        <div className="bg-muted/40 flex flex-wrap gap-3 rounded-lg border p-4 text-sm">
          {item.tier && (
            <div className="rounded-lg border p-3">
              <div className="text-muted-foreground text-xs">Tier</div>
              <div className="font-semibold">{item.tier}</div>
            </div>
          )}
          {item.rarity && (
            <div className="rounded-lg border p-3">
              <div className="text-muted-foreground text-xs">Rarity</div>
              <div className="font-semibold capitalize">{item.rarity}</div>
            </div>
          )}
        </div>
      )}

      {/* Effect */}
      {item.effect && (
        <div className="bg-card rounded-lg border p-4">
          <div className="mb-2 inline-flex items-center gap-1 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-cyan-700 uppercase dark:text-cyan-300">
            Effect
          </div>
          <p className="text-sm">{item.effect}</p>
        </div>
      )}

      {/* Features */}
      {item.features && item.features.length > 0 && (
        <div className="bg-card rounded-lg border p-4">
          <div className="mb-2 inline-flex items-center gap-1 rounded-full border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-amber-700 uppercase dark:text-amber-300">
            <Sparkles className="size-3" />
            Features
          </div>
          <div className="space-y-2">
            {item.features.map((feat, i) => (
              <div
                key={i}
                className="bg-muted/50 rounded border-l-4 border-l-amber-500/50 p-3"
              >
                <div className="font-medium">{feat.name}</div>
                <p className="text-muted-foreground mt-1 text-sm">
                  {feat.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
