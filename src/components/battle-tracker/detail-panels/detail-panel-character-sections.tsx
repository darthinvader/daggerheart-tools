/**
 * Battle tracker detail panel — character collection sections.
 *
 * Leaf presentational sections rendered inside CharacterDetails: equipment,
 * experiences, active loadout cards, vault cards, and inventory items.
 */
import { Backpack, BookOpen, ScrollText, Sword, Users } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

import type { CharacterTracker } from '../types';
import { DomainCardItem } from './detail-panel-domain-blocks';
import { ArmorCard, WeaponCard } from './detail-panel-gear-blocks';

export function CharacterEquipmentSection({
  equipment,
}: {
  equipment?: CharacterTracker['equipment'];
}) {
  const hasEquipment =
    equipment?.primary || equipment?.secondary || equipment?.armor;
  if (!hasEquipment) return null;
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <Sword className="text-muted-foreground size-4" />
        <h4 className="text-sm font-medium">Equipment</h4>
      </div>
      <div className="space-y-2">
        <WeaponCard weapon={equipment?.primary} label="Primary" />
        <WeaponCard weapon={equipment?.secondary} label="Secondary" />
        <ArmorCard armor={equipment?.armor} />
      </div>
    </div>
  );
}

export function CharacterExperiencesSection({
  experiences,
}: {
  experiences?: CharacterTracker['experiences'];
}) {
  if (!experiences || experiences.length === 0) return null;
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <Users className="text-muted-foreground size-4" />
        <h4 className="text-sm font-medium">Experiences</h4>
      </div>
      <div className="flex flex-wrap gap-1">
        {experiences.map(exp => (
          <TooltipProvider key={exp.id}>
            <Tooltip>
              <TooltipTrigger asChild>
                <Badge variant="secondary" className="text-xs">
                  {exp.name} +{exp.value}
                </Badge>
              </TooltipTrigger>
              <TooltipContent>
                <p>+{exp.value} to rolls when this applies</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        ))}
      </div>
    </div>
  );
}

export function CharacterLoadoutSection({
  loadout,
}: {
  loadout?: CharacterTracker['loadout'];
}) {
  if (!loadout || loadout.length === 0) return null;
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <ScrollText className="text-primary size-4" />
        <h4 className="text-sm font-medium">Active Cards ({loadout.length})</h4>
      </div>
      <div className="space-y-1.5">
        {loadout.map((card, index) => (
          <DomainCardItem key={`${card.name}-${index}`} card={card} />
        ))}
      </div>
    </div>
  );
}

export function CharacterVaultSection({
  vaultCards,
}: {
  vaultCards?: CharacterTracker['vaultCards'];
}) {
  if (!vaultCards || vaultCards.length === 0) return null;
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <BookOpen className="text-muted-foreground size-4" />
        <h4 className="text-sm font-medium">Vault ({vaultCards.length})</h4>
      </div>
      <div className="flex flex-wrap gap-1">
        {vaultCards.map((card, index) => (
          <TooltipProvider key={`vault-${card.name}-${index}`}>
            <Tooltip>
              <TooltipTrigger asChild>
                <Badge
                  variant="outline"
                  className="cursor-help text-xs opacity-70"
                >
                  {card.name}
                </Badge>
              </TooltipTrigger>
              <TooltipContent side="left" className="max-w-xs">
                <p className="font-medium">
                  {card.name} (Lv {card.level})
                </p>
                <p className="text-muted-foreground text-xs">
                  {card.domain} · {card.type}
                </p>
                <p className="mt-1 text-sm">{card.description}</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        ))}
      </div>
    </div>
  );
}

export function CharacterInventorySection({
  inventory,
}: {
  inventory?: CharacterTracker['inventory'];
}) {
  if (!inventory || inventory.length === 0) return null;
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <Backpack className="text-muted-foreground size-4" />
        <h4 className="text-sm font-medium">Inventory ({inventory.length})</h4>
      </div>
      <div className="bg-muted/30 rounded-md border p-2">
        <div className="flex flex-wrap gap-x-3 gap-y-1 text-sm">
          {inventory.map((invItem, index) => (
            <TooltipProvider key={`${invItem.name}-${index}`}>
              <Tooltip>
                <TooltipTrigger asChild>
                  <span className="text-muted-foreground hover:text-foreground cursor-help transition-colors">
                    {invItem.name}
                    {invItem.quantity > 1 && (
                      <span className="text-foreground ml-0.5 font-medium">
                        ×{invItem.quantity}
                      </span>
                    )}
                  </span>
                </TooltipTrigger>
                <TooltipContent side="left" className="max-w-xs">
                  <p className="font-medium">{invItem.name}</p>
                  <p className="text-muted-foreground text-xs">
                    {[
                      invItem.category,
                      invItem.tier ? `Tier ${invItem.tier}` : null,
                    ]
                      .filter(Boolean)
                      .join(' · ') || 'Item'}
                    {invItem.quantity > 1 && ` · Qty: ${invItem.quantity}`}
                  </p>
                  {invItem.description && (
                    <p className="mt-1 text-sm">{invItem.description}</p>
                  )}
                  {invItem.features && invItem.features.length > 0 && (
                    <div className="mt-2 space-y-1 border-t pt-2">
                      {invItem.features.map((feature, idx) => (
                        <div key={idx}>
                          <p className="text-xs font-semibold">
                            {feature.name}
                          </p>
                          <p className="text-muted-foreground text-xs">
                            {feature.description}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          ))}
        </div>
      </div>
    </div>
  );
}
