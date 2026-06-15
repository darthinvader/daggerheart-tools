import type { AnyItem } from '@/lib/schemas/equipment';

export interface CartEntry {
  item: AnyItem;
  quantity: number;
  unitPrice: number; // in handfuls
}
