import { Check } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import type { BeastformDefinition } from '@/lib/data/beastforms';

export function BeastformCard({
  form,
  isSelected,
  onSelect,
  isSpecial,
  showCheckmark,
}: {
  form: BeastformDefinition;
  isSelected: boolean;
  onSelect: () => void;
  isSpecial?: boolean;
  showCheckmark?: boolean;
}) {
  return (
    <Card
      className={`cursor-pointer transition-colors ${
        isSelected
          ? 'border-emerald-500 bg-emerald-950/30'
          : 'hover:border-emerald-500/30 hover:bg-emerald-950/10'
      }`}
      onClick={onSelect}
      role="option"
      aria-selected={isSelected}
      tabIndex={0}
      onKeyDown={e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect();
        }
      }}
    >
      <CardHeader className="p-3 pb-1">
        <CardTitle className="flex items-center gap-2 text-sm">
          {showCheckmark && (
            <Check className="size-4 shrink-0 text-emerald-400" />
          )}
          {form.name}
          {isSpecial && (
            <Badge
              variant="outline"
              className="border-amber-500/50 text-xs text-amber-300"
            >
              Special
            </Badge>
          )}
          {form.traitBonus.value > 0 && (
            <Badge variant="secondary" className="text-xs">
              +{form.traitBonus.value} {form.traitBonus.trait}
            </Badge>
          )}
          {form.evasionBonus > 0 && (
            <Badge variant="outline" className="text-xs">
              +{form.evasionBonus} Evasion
            </Badge>
          )}
        </CardTitle>
        <CardDescription className="text-xs">
          {form.examples.join(', ')}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-2 p-3 pt-0">
        {/* Attack info — only if non-placeholder */}
        {form.attack.damageDice !== 'd0' && (
          <div className="text-muted-foreground text-xs">
            <span className="font-medium">Attack:</span>{' '}
            {form.attack.damageDice} {form.attack.trait} ({form.attack.range})
          </div>
        )}

        {/* Advantages */}
        {form.advantages.length > 0 && (
          <div className="space-y-1">
            <span className="text-muted-foreground text-xs font-medium">
              Advantages:
            </span>
            <div className="flex flex-wrap gap-1">
              {form.advantages.map((adv: string) => (
                <Badge
                  key={adv}
                  variant="outline"
                  className="border-emerald-600/40 text-xs text-emerald-300"
                >
                  {adv}
                </Badge>
              ))}
            </div>
          </div>
        )}

        {/* Features with descriptions */}
        {form.features.length > 0 && (
          <div className="space-y-1">
            {form.features.map((f: { name: string; description: string }) => (
              <div key={f.name} className="text-xs">
                <span className="font-medium text-emerald-400">{f.name}:</span>{' '}
                <span
                  className="text-muted-foreground"
                  style={{ whiteSpace: 'pre-line' }}
                >
                  {f.description}
                </span>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
