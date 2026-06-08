import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { usePurchaseHandler } from '@/features/shop/use-purchase-handler';
import type { CartEntry } from '@/features/shop/use-shop-cart';
import type { Gold } from '@/lib/schemas/character-state';
import type { AnyItem, InventoryState } from '@/lib/schemas/equipment';

function makeGold(overrides: Partial<Gold> = {}): Gold {
  return {
    handfuls: 0,
    bags: 0,
    chests: 0,
    coins: 0,
    showCoins: false,
    displayDenomination: 'handfuls',
    ...overrides,
  };
}

function makeEntry(name: string, unitPrice: number, quantity = 1): CartEntry {
  return {
    item: {
      name,
      tier: '1',
      rarity: 'Common',
      features: [],
      type: 'Weapon',
      description: '',
    } as AnyItem,
    quantity,
    unitPrice,
  };
}

const emptyInventory: InventoryState = { items: [], maxSlots: 20 };

describe('usePurchaseHandler', () => {
  it('deducts gold and adds items on success', () => {
    const setGold = vi.fn();
    const setInventory = vi.fn();
    const pushUndo = vi.fn();

    const { result } = renderHook(() =>
      usePurchaseHandler({
        gold: makeGold({ handfuls: 10 }),
        inventory: emptyInventory,
        setGold,
        setInventory,
        pushUndo,
      })
    );

    let purchaseResult: { success: boolean; error?: string };
    act(() => {
      purchaseResult = result.current.purchase([makeEntry('Dagger', 3)]);
    });

    expect(purchaseResult!.success).toBe(true);
    expect(pushUndo).toHaveBeenCalledWith('Purchase 1 item');
    expect(setGold).toHaveBeenCalled();
    expect(setInventory).toHaveBeenCalled();

    // Gold should be reduced
    const newGold = setGold.mock.calls[0][0] as Gold;
    expect(newGold.handfuls).toBe(7);

    // Inventory should have 1 new item
    const newInventory = setInventory.mock.calls[0][0] as InventoryState;
    expect(newInventory.items).toHaveLength(1);
    expect(newInventory.items[0].item.name).toBe('Dagger');
  });

  it('fails when insufficient gold', () => {
    const setGold = vi.fn();
    const setInventory = vi.fn();
    const pushUndo = vi.fn();

    const { result } = renderHook(() =>
      usePurchaseHandler({
        gold: makeGold({ handfuls: 2 }),
        inventory: emptyInventory,
        setGold,
        setInventory,
        pushUndo,
      })
    );

    let purchaseResult: { success: boolean; error?: string };
    act(() => {
      purchaseResult = result.current.purchase([makeEntry('Dagger', 5)]);
    });

    expect(purchaseResult!.success).toBe(false);
    expect(purchaseResult!.error).toBe('Insufficient gold');
    expect(pushUndo).not.toHaveBeenCalled();
    expect(setGold).not.toHaveBeenCalled();
  });

  it('fails on empty cart', () => {
    const setGold = vi.fn();
    const setInventory = vi.fn();
    const pushUndo = vi.fn();

    const { result } = renderHook(() =>
      usePurchaseHandler({
        gold: makeGold({ handfuls: 10 }),
        inventory: emptyInventory,
        setGold,
        setInventory,
        pushUndo,
      })
    );

    let purchaseResult: { success: boolean; error?: string };
    act(() => {
      purchaseResult = result.current.purchase([]);
    });

    expect(purchaseResult!.success).toBe(false);
    expect(purchaseResult!.error).toBe('Cart is empty');
  });

  it('handles multiple items in one purchase', () => {
    const setGold = vi.fn();
    const setInventory = vi.fn();
    const pushUndo = vi.fn();

    const { result } = renderHook(() =>
      usePurchaseHandler({
        gold: makeGold({ bags: 1 }), // 10 handfuls
        inventory: emptyInventory,
        setGold,
        setInventory,
        pushUndo,
      })
    );

    act(() => {
      result.current.purchase([
        makeEntry('Dagger', 2, 2), // 2 × 2 = 4
        makeEntry('Shield', 3, 1), // 1 × 3 = 3
      ]);
    });

    expect(pushUndo).toHaveBeenCalledWith('Purchase 3 items');
    const newInventory = setInventory.mock.calls[0][0] as InventoryState;
    expect(newInventory.items).toHaveLength(2);
    expect(
      newInventory.items.find(item => item.item.name === 'Dagger')?.quantity
    ).toBe(2);
    expect(
      newInventory.items.find(item => item.item.name === 'Shield')?.quantity
    ).toBe(1);
  });

  it('fails when inventory is full', () => {
    const setGold = vi.fn();
    const setInventory = vi.fn();
    const pushUndo = vi.fn();
    const fullInventory: InventoryState = {
      items: Array.from({ length: 20 }, (_, index) => ({
        id: `item-${index}`,
        item: {
          name: `Item ${index}`,
          tier: '1',
          rarity: 'Common',
          features: [],
          type: 'Weapon',
          description: '',
          maxQuantity: 1,
        } as AnyItem,
        quantity: 1,
        isEquipped: false,
        location: 'backpack' as const,
      })),
      maxSlots: 20,
    };

    const { result } = renderHook(() =>
      usePurchaseHandler({
        gold: makeGold({ handfuls: 10 }),
        inventory: fullInventory,
        setGold,
        setInventory,
        pushUndo,
      })
    );

    let purchaseResult: { success: boolean; error?: string };
    act(() => {
      purchaseResult = result.current.purchase([makeEntry('Dagger', 1)]);
    });

    expect(purchaseResult!.success).toBe(false);
    expect(purchaseResult!.error).toBe('Inventory is full');
    expect(setGold).not.toHaveBeenCalled();
    expect(setInventory).not.toHaveBeenCalled();
  });

  it('stacks duplicate items instead of creating separate entries', () => {
    const setGold = vi.fn();
    const setInventory = vi.fn();
    const existingInventory: InventoryState = {
      items: [
        {
          id: 'existing-dagger',
          item: makeEntry('Dagger', 1).item,
          quantity: 1,
          isEquipped: false,
          location: 'backpack',
        },
      ],
      maxSlots: 20,
    };

    const { result } = renderHook(() =>
      usePurchaseHandler({
        gold: makeGold({ handfuls: 10 }),
        inventory: existingInventory,
        setGold,
        setInventory,
        pushUndo: vi.fn(),
      })
    );

    act(() => {
      result.current.purchase([makeEntry('Dagger', 2, 2)]);
    });

    const newInventory = setInventory.mock.calls[0][0] as InventoryState;
    expect(newInventory.items).toHaveLength(1);
    expect(newInventory.items[0].quantity).toBe(3);
  });

  it('calls onSuccess callback', () => {
    const onSuccess = vi.fn();

    const { result } = renderHook(() =>
      usePurchaseHandler({
        gold: makeGold({ handfuls: 10 }),
        inventory: emptyInventory,
        setGold: vi.fn(),
        setInventory: vi.fn(),
        pushUndo: vi.fn(),
        onSuccess,
      })
    );

    act(() => {
      result.current.purchase([makeEntry('Dagger', 1)]);
    });

    expect(onSuccess).toHaveBeenCalledOnce();
  });
});
