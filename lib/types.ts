import type { Product } from "@prisma/client";

export type Locale = "ar" | "en";

/** Product with its images JSON parsed and resolved against the filesystem. */
export type ProductView = Omit<Product, "images"> & {
  /** Paths that actually exist under public/. Empty → render wood placeholder. */
  images: string[];
};

export type CartLineInput = {
  productId: string;
  quantity: number;
  personalizationText?: string;
};

export type PricedLine = {
  productId: string;
  slug: string;
  nameAr: string;
  nameEn: string;
  unitPrice: number;
  quantity: number;
  personalizationText?: string;
  lineTotal: number;
  image: string | null;
  stock: number;
};

export type PricedCart = {
  lines: PricedLine[];
  subtotal: number;
  shipping: number;
  discount: number;
  promoCode: string | null;
  promoError: string | null;
  total: number;
  freeShippingThreshold: number;
};

export const ORDER_STATUSES = [
  "pending",
  "confirmed",
  "engraving",
  "shipped",
  "delivered",
  "cancelled",
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const PAYMENT_METHODS = ["cod", "manual_transfer", "card"] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];
