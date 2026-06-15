import { Coins, HandMetal, Package, Trophy } from '@/lib/icons';

export type GoldDenomination = 'coins' | 'handfuls' | 'bags' | 'chests';

export const GOLD_DENOM_ORDER: GoldDenomination[] = [
  'coins',
  'handfuls',
  'bags',
  'chests',
];

export const GOLD_DENOM_META: Record<
  GoldDenomination,
  {
    label: string;
    short: string;
    Icon: typeof Coins;
    tone: string;
    factor: string;
    max: number;
  }
> = {
  coins: {
    label: 'Coins',
    short: 'C',
    Icon: Coins,
    tone: 'coin',
    factor: '10 = 1 handful',
    max: 10,
  },
  handfuls: {
    label: 'Handfuls',
    short: 'H',
    Icon: HandMetal,
    tone: 'handful',
    factor: '10 = 1 bag',
    max: 10,
  },
  bags: {
    label: 'Bags',
    short: 'B',
    Icon: Package,
    tone: 'bag',
    factor: '10 = 1 chest',
    max: 10,
  },
  chests: {
    label: 'Chests',
    short: 'Ch',
    Icon: Trophy,
    tone: 'chest',
    factor: 'top tier',
    max: 10,
  },
};

export function getActiveGoldDenoms(showCoins: boolean): GoldDenomination[] {
  return showCoins
    ? GOLD_DENOM_ORDER
    : GOLD_DENOM_ORDER.filter(d => d !== 'coins');
}
