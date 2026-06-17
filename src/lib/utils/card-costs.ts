import type { DomainCard } from '@/lib/schemas/domains';
import type { DomainCardLite } from '@/lib/schemas/loadout';

export interface CardCosts {
  recallCost: number;
  activationCosts: ActivationCost[];
}

export interface ActivationCost {
  amount: number | 'any';
  type: 'Hope' | 'Stress';
}

type CardCostSource = Pick<
  DomainCard | DomainCardLite,
  'description' | 'recallCost' | 'hopeCost' | 'stressCost'
>;

const HOPE_PATTERN =
  /(?:spend|mark|pay|costs?)\s+(?:(\d+)|(?:a|an|any\s+number\s+of))\s+hope/gi;
const STRESS_PATTERN =
  /(?:spend|mark|pay|costs?)\s+(?:(\d+)|(?:a|an))\s+stress/gi;

/** Player-only stress — skip target riders like "they must mark" / "force target to mark". */
function stressMatchIsPlayerCost(
  text: string,
  match: RegExpExecArray
): boolean {
  const start = match.index ?? 0;
  const before = text.slice(Math.max(0, start - 120), start).toLowerCase();
  const after = text
    .slice(start + match[0].length, start + match[0].length + 40)
    .toLowerCase();

  if (/\bmust mark (?:a|\d+) stress\b/.test(match[0].toLowerCase())) {
    return false;
  }

  if (
    /(?:they|them|target|targets|adversary|adversaries|enemy|enemies|creature|opponent)\s+(?:must|to)\s*$/.test(
      before
    )
  ) {
    return false;
  }

  if (
    /forces?\s+(?:them|targets?|adversaries|the target|all enraptured targets)\s+to\s*$/.test(
      before
    )
  ) {
    return false;
  }

  if (
    /force\s+(?:the\s+)?(?:enraptured\s+)?(?:target|targets|all)\s+to\s*$/.test(
      before
    )
  ) {
    return false;
  }

  if (
    after.startsWith(' as well') ||
    after.startsWith(', ending') ||
    after.startsWith(' and the effect ends')
  ) {
    if (/force/.test(before)) return false;
  }

  if (/\byou\b|\byour\b/.test(before.slice(-50))) {
    return true;
  }

  if (
    /^(?:once per[^.]{0,40}, )?mark (?:a|\d+) stress/i.test(
      before.slice(-60).trim()
    )
  ) {
    return true;
  }

  return /^mark (?:a|\d+) stress to/i.test(match[0].toLowerCase());
}

function hopeMatchIsPlayerCost(text: string, match: RegExpExecArray): boolean {
  const start = match.index ?? 0;
  const before = text.slice(Math.max(0, start - 80), start).toLowerCase();
  return !/\bgain a hope\b/.test(before.slice(-20) + match[0].toLowerCase());
}

function extractCostsFromText(text: string): ActivationCost[] {
  const costs: ActivationCost[] = [];

  let match: RegExpExecArray | null;

  while ((match = HOPE_PATTERN.exec(text)) !== null) {
    if (!hopeMatchIsPlayerCost(text, match)) continue;
    const fullMatch = match[0].toLowerCase();
    if (fullMatch.includes('any number')) {
      costs.push({ amount: 'any', type: 'Hope' });
    } else {
      const amount = match[1] ? parseInt(match[1], 10) : 1;
      costs.push({ amount, type: 'Hope' });
    }
  }

  while ((match = STRESS_PATTERN.exec(text)) !== null) {
    if (!stressMatchIsPlayerCost(text, match)) continue;
    const amount = match[1] ? parseInt(match[1], 10) : 1;
    costs.push({ amount, type: 'Stress' });
  }

  HOPE_PATTERN.lastIndex = 0;
  STRESS_PATTERN.lastIndex = 0;

  return costs;
}

export function getCardCosts(card: CardCostSource): CardCosts {
  const recallCost =
    typeof card.recallCost === 'number'
      ? card.recallCost
      : (card.hopeCost ?? 0);
  const activationCosts = extractCostsFromText(card.description);

  const hasHopeCost = activationCosts.some(cost => cost.type === 'Hope');
  if (typeof card.hopeCost === 'number' && card.hopeCost > 0 && !hasHopeCost) {
    activationCosts.push({ amount: card.hopeCost, type: 'Hope' });
  }

  const hasStressCost = activationCosts.some(cost => cost.type === 'Stress');
  if (
    typeof card.stressCost === 'number' &&
    card.stressCost > 0 &&
    !hasStressCost
  ) {
    activationCosts.push({ amount: card.stressCost, type: 'Stress' });
  }

  return { recallCost, activationCosts };
}

export function formatActivationCost(cost: ActivationCost): string {
  if (cost.amount === 'any') {
    return `X ${cost.type}`;
  }
  return `${cost.amount} ${cost.type}`;
}

export function sumActivationCosts(
  costs: ActivationCost[],
  type: ActivationCost['type']
): number | 'variable' {
  const filtered = costs.filter(cost => cost.type === type);
  if (filtered.length === 0) return 0;
  if (filtered.some(cost => cost.amount === 'any')) return 'variable';
  return filtered.reduce((sum, cost) => sum + (cost.amount as number), 0);
}

export function getTotalHopeCost(costs: ActivationCost[]): number | 'variable' {
  return sumActivationCosts(costs, 'Hope');
}

export function getTotalStressCost(
  costs: ActivationCost[]
): number | 'variable' {
  return sumActivationCosts(costs, 'Stress');
}
