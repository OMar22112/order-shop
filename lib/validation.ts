import { z } from "zod";
import { GOVERNORATES } from "./governorates";
import { PAYMENT_METHODS, ORDER_STATUSES } from "./types";

/** Egyptian mobile numbers: 010/011/012/015 + 8 digits. */
export const egyptianPhone = z
  .string()
  .transform((s) => s.replace(/[\s\-()]/g, "").replace(/^\+2/, "").replace(/^002/, ""))
  .pipe(z.string().regex(/^01[0125][0-9]{8}$/, "invalid_phone"));

const governorateIds = GOVERNORATES.map((g) => g.id) as [string, ...string[]];

export const cartLineSchema = z.object({
  productId: z.string().min(1).max(64),
  quantity: z.number().int().min(1).max(50),
  personalizationText: z.string().max(60).optional(),
});

export const cartValidateSchema = z.object({
  items: z.array(cartLineSchema).min(1).max(30),
  promoCode: z.string().trim().max(32).optional(),
  governorate: z.enum(governorateIds).optional(),
});

export const checkoutSchema = z.object({
  customerName: z.string().trim().min(2).max(80),
  phone: egyptianPhone,
  email: z.string().trim().email().max(120).optional().or(z.literal("")),
  governorate: z.enum(governorateIds),
  address: z.string().trim().min(8).max(400),
  notes: z.string().trim().max(500).optional(),
  paymentMethod: z.enum(PAYMENT_METHODS),
  transferReference: z.string().trim().max(80).optional(),
  receiptUrl: z.string().trim().max(300).optional(),
  promoCode: z.string().trim().max(32).optional(),
  items: z.array(cartLineSchema).min(1).max(30),
});
export type CheckoutInput = z.infer<typeof checkoutSchema>;

export const customRequestSchema = z.object({
  name: z.string().trim().min(2).max(80),
  phone: egyptianPhone,
  description: z.string().trim().min(10).max(2000),
  referenceImageUrl: z.string().trim().max(300).optional(),
});

export const promoValidateSchema = z.object({
  code: z.string().trim().min(1).max(32),
  subtotal: z.number().int().min(0),
});

export const adminLoginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1).max(200),
});

export const productUpsertSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(2)
    .max(80)
    .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "kebab-case only"),
  nameAr: z.string().trim().min(1).max(160),
  nameEn: z.string().trim().min(1).max(160),
  descriptionAr: z.string().trim().min(1).max(4000),
  descriptionEn: z.string().trim().min(1).max(4000),
  price: z.number().int().min(1).max(1_000_000),
  compareAtPrice: z.number().int().min(1).max(1_000_000).nullable().optional(),
  category: z.string().trim().min(1).max(60),
  woodType: z.string().trim().min(1).max(60),
  dimensions: z.string().trim().min(1).max(120),
  leadTimeDays: z.number().int().min(0).max(90),
  allowsPersonalization: z.boolean(),
  personalizationFee: z.number().int().min(0).max(100_000),
  personalizationMax: z.number().int().min(0).max(60),
  stock: z.number().int().min(0).max(100_000),
  featured: z.boolean(),
});

export const orderStatusSchema = z.object({
  orderStatus: z.enum(ORDER_STATUSES).optional(),
  paymentStatus: z.enum(["pending", "pending_verification", "paid", "failed"]).optional(),
});

export const requestStatusSchema = z.object({
  status: z.enum(["new", "in_discussion", "accepted", "done", "declined"]),
});
