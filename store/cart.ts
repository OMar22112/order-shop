"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export type CartItem = {
  productId: string;
  slug: string;
  nameAr: string;
  nameEn: string;
  /** base unit price without personalization */
  basePrice: number;
  personalizationFee: number;
  personalizationText?: string;
  quantity: number;
  maxStock: number;
  /** first real image path, or null → wood placeholder */
  image: string | null;
};

export function lineKey(item: Pick<CartItem, "productId" | "personalizationText">): string {
  return `${item.productId}::${item.personalizationText ?? ""}`;
}

export function unitPrice(item: CartItem): number {
  return item.basePrice + (item.personalizationText ? item.personalizationFee : 0);
}

type CartState = {
  items: CartItem[];
  drawerOpen: boolean;
  lastRemoved: CartItem | null;
  promoCode: string | null;
  setPromoCode: (code: string | null) => void;
  add: (item: Omit<CartItem, "quantity">, quantity: number) => void;
  setQuantity: (key: string, quantity: number) => void;
  remove: (key: string) => void;
  undoRemove: () => void;
  clear: () => void;
  openDrawer: () => void;
  closeDrawer: () => void;
  subtotal: () => number;
  count: () => number;
};

export const useCart = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      drawerOpen: false,
      lastRemoved: null,
      promoCode: null,
      setPromoCode: (code) => set({ promoCode: code }),
      add: (item, quantity) =>
        set((s) => {
          const key = lineKey(item);
          const existing = s.items.find((i) => lineKey(i) === key);
          if (existing) {
            return {
              items: s.items.map((i) =>
                lineKey(i) === key
                  ? { ...i, quantity: Math.min(i.quantity + quantity, i.maxStock) }
                  : i
              ),
            };
          }
          return {
            items: [...s.items, { ...item, quantity: Math.min(quantity, item.maxStock) }],
          };
        }),
      setQuantity: (key, quantity) =>
        set((s) => ({
          items: s.items
            .map((i) =>
              lineKey(i) === key
                ? { ...i, quantity: Math.max(1, Math.min(quantity, i.maxStock)) }
                : i
            )
            .filter((i) => i.quantity > 0),
        })),
      remove: (key) =>
        set((s) => ({
          items: s.items.filter((i) => lineKey(i) !== key),
          lastRemoved: s.items.find((i) => lineKey(i) === key) ?? null,
        })),
      undoRemove: () =>
        set((s) =>
          s.lastRemoved
            ? { items: [...s.items, s.lastRemoved], lastRemoved: null }
            : s
        ),
      clear: () => set({ items: [], lastRemoved: null }),
      openDrawer: () => set({ drawerOpen: true }),
      closeDrawer: () => set({ drawerOpen: false }),
      subtotal: () => get().items.reduce((sum, i) => sum + unitPrice(i) * i.quantity, 0),
      count: () => get().items.reduce((sum, i) => sum + i.quantity, 0),
    }),
    {
      name: "naqsh-cart",
      partialize: (s) => ({ items: s.items, promoCode: s.promoCode }),
    }
  )
);
