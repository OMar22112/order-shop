import { prisma } from "./db";
import { sanitizeText } from "./sanitize";
import { shippingFor, FREE_SHIPPING_THRESHOLD } from "./governorates";
import { resolveImages } from "./productImages";
import type { CartLineInput, PricedCart, PricedLine } from "./types";

/**
 * The single source of truth for money. Client-side numbers are advisory only:
 * every quote and every order is recomputed here from database prices.
 */
export async function priceCart(
  items: CartLineInput[],
  opts: { promoCode?: string; governorate?: string } = {}
): Promise<PricedCart> {
  const ids = [...new Set(items.map((i) => i.productId))];
  const products = await prisma.product.findMany({ where: { id: { in: ids } } });
  const byId = new Map(products.map((p) => [p.id, p]));

  const lines: PricedLine[] = [];
  for (const item of items) {
    const p = byId.get(item.productId);
    if (!p) continue; // product removed — drop the line silently, client re-syncs
    const personalization =
      p.allowsPersonalization && item.personalizationText
        ? sanitizeText(item.personalizationText, p.personalizationMax || 30)
        : undefined;
    const unitPrice = p.price + (personalization ? p.personalizationFee : 0);
    const quantity = Math.min(item.quantity, Math.max(p.stock, 0));
    if (quantity < 1) continue;
    const resolved = resolveImages(p.images);
    lines.push({
      productId: p.id,
      slug: p.slug,
      nameAr: p.nameAr,
      nameEn: p.nameEn,
      unitPrice,
      quantity,
      personalizationText: personalization,
      lineTotal: unitPrice * quantity,
      image: resolved[0] ?? null,
      stock: p.stock,
    });
  }

  const subtotal = lines.reduce((s, l) => s + l.lineTotal, 0);

  let discount = 0;
  let promoCode: string | null = null;
  let promoError: string | null = null;
  if (opts.promoCode) {
    const code = opts.promoCode.trim().toUpperCase();
    const promo = await prisma.promoCode.findUnique({ where: { code } });
    if (!promo || !promo.active) promoError = "invalid";
    else if (promo.expiresAt && promo.expiresAt < new Date()) promoError = "expired";
    else if (promo.usageLimit !== null && promo.usedCount >= promo.usageLimit) promoError = "exhausted";
    else if (subtotal < promo.minOrder) promoError = "min_order";
    else {
      discount =
        promo.type === "percent"
          ? Math.floor((subtotal * promo.value) / 100)
          : Math.min(promo.value, subtotal);
      promoCode = promo.code;
    }
  }

  const afterDiscount = subtotal - discount;
  const shipping = opts.governorate ? shippingFor(opts.governorate, afterDiscount) : 0;

  return {
    lines,
    subtotal,
    shipping,
    discount,
    promoCode,
    promoError,
    total: afterDiscount + shipping,
    freeShippingThreshold: FREE_SHIPPING_THRESHOLD,
  };
}

export function generateOrderNumber(): string {
  const now = new Date();
  const y = now.getFullYear().toString().slice(2);
  const m = (now.getMonth() + 1).toString().padStart(2, "0");
  const d = now.getDate().toString().padStart(2, "0");
  const rand = Math.floor(Math.random() * 46656) // 36^3
    .toString(36)
    .toUpperCase()
    .padStart(3, "0");
  return `NS-${y}${m}${d}-${rand}`;
}
