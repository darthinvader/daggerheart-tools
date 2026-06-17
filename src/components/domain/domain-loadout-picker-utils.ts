import type { DomainCard } from '@/lib/schemas/domains';

export type DomainPickTarget = 'active' | 'vault' | 'both';

type ChooseContext = {
  activeCardNames: Set<string>;
  vaultCardNames: Set<string>;
  isActiveFull: boolean;
  isVaultFull: boolean;
  removeActive: (name: string) => void;
  removeVault: (name: string) => void;
  toggleActive: (card: DomainCard) => void;
  toggleVault: (card: DomainCard) => void;
};

export function chooseCardForTarget(
  card: DomainCard,
  pickTarget: DomainPickTarget,
  ctx: ChooseContext
) {
  if (ctx.activeCardNames.has(card.name)) {
    ctx.removeActive(card.name);
    return;
  }
  if (ctx.vaultCardNames.has(card.name)) {
    ctx.removeVault(card.name);
    return;
  }

  const tryVault = () => {
    if (!ctx.isVaultFull) ctx.toggleVault(card);
    else if (!ctx.isActiveFull) ctx.toggleActive(card);
  };
  const tryActive = () => {
    if (!ctx.isActiveFull) ctx.toggleActive(card);
    else if (!ctx.isVaultFull) ctx.toggleVault(card);
  };

  if (pickTarget === 'vault') tryVault();
  else if (pickTarget === 'active') tryActive();
  else tryActive();
}

export function getDomainChooseState(
  card: DomainCard,
  pickTarget: DomainPickTarget,
  ctx: Pick<
    ChooseContext,
    'activeCardNames' | 'vaultCardNames' | 'isActiveFull' | 'isVaultFull'
  >
): { label: string; disabled: boolean } {
  if (ctx.activeCardNames.has(card.name)) {
    return { label: 'Remove from active loadout', disabled: false };
  }
  if (ctx.vaultCardNames.has(card.name)) {
    return { label: 'Remove from vault', disabled: false };
  }
  if (pickTarget === 'vault') {
    return { label: 'Add to vault', disabled: ctx.isVaultFull };
  }
  if (pickTarget === 'active') {
    return { label: 'Add to active loadout', disabled: ctx.isActiveFull };
  }
  return {
    label: 'Add to loadout',
    disabled: ctx.isActiveFull && ctx.isVaultFull,
  };
}

export function setDomainSelection(
  domains: string[],
  selectedDomains: string[],
  onToggle: (domain: string) => void,
  select: boolean
) {
  for (const domain of domains) {
    const isSelected = selectedDomains.includes(domain);
    if (select && !isSelected) onToggle(domain);
    if (!select && isSelected) onToggle(domain);
  }
}
