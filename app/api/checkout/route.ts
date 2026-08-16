import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { checkoutSchema } from "@/lib/validation";
import { priceCart, generateOrderNumber } from "@/lib/pricing";
import { sanitizeText } from "@/lib/sanitize";
import { rateLimit, clientIp } from "@/lib/rateLimit";
import { getPaymentProvider } from "@/lib/payments";
import { sendOrderConfirmation } from "@/lib/mail";

export async function POST(req: Request) {
  const rl = rateLimit(`checkout:${clientIp(req)}`, { limit: 8, windowMs: 10 * 60_000 });
  if (!rl.ok) {
    return NextResponse.json(
      { error: "rate_limited" },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds) } }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }
  const parsed = checkoutSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "invalid_input", issues: parsed.error.flatten() },
      { status: 400 }
    );
  }
  const data = parsed.data;

  if (data.paymentMethod === "manual_transfer" && !data.transferReference && !data.receiptUrl) {
    return NextResponse.json({ error: "transfer_proof_required" }, { status: 400 });
  }

  // Server is the price authority — client totals are ignored.
  const cart = await priceCart(data.items, {
    promoCode: data.promoCode,
    governorate: data.governorate,
  });
  if (cart.lines.length === 0) {
    return NextResponse.json({ error: "empty_cart" }, { status: 400 });
  }

  const paymentStatus =
    data.paymentMethod === "manual_transfer" ? "pending_verification" : "pending";

  const order = await prisma.$transaction(async (tx) => {
    // Re-check and decrement stock atomically.
    for (const line of cart.lines) {
      const updated = await tx.product.updateMany({
        where: { id: line.productId, stock: { gte: line.quantity } },
        data: { stock: { decrement: line.quantity } },
      });
      if (updated.count === 0) {
        throw new Error(`out_of_stock:${line.slug}`);
      }
    }
    if (cart.promoCode) {
      await tx.promoCode.update({
        where: { code: cart.promoCode },
        data: { usedCount: { increment: 1 } },
      });
    }
    return tx.order.create({
      data: {
        orderNumber: generateOrderNumber(),
        customerName: sanitizeText(data.customerName, 80),
        phone: data.phone,
        email: data.email || null,
        governorate: data.governorate,
        address: sanitizeText(data.address, 400),
        subtotal: cart.subtotal,
        shipping: cart.shipping,
        discount: cart.discount,
        promoCode: cart.promoCode,
        total: cart.total,
        paymentMethod: data.paymentMethod,
        paymentStatus,
        orderStatus: "pending",
        transferReference: data.transferReference
          ? sanitizeText(data.transferReference, 80)
          : null,
        receiptUrl: data.receiptUrl || null,
        notes: data.notes ? sanitizeText(data.notes, 500) : null,
        items: {
          create: cart.lines.map((l) => ({
            productId: l.productId,
            nameSnapshot: JSON.stringify({ ar: l.nameAr, en: l.nameEn }),
            priceSnapshot: l.unitPrice,
            quantity: l.quantity,
            personalizationText: l.personalizationText ?? null,
          })),
        },
      },
      include: { items: true },
    });
  }).catch((err: unknown) => {
    if (err instanceof Error && err.message.startsWith("out_of_stock:")) {
      return err.message;
    }
    throw err;
  });

  if (typeof order === "string") {
    return NextResponse.json(
      { error: "out_of_stock", slug: order.split(":")[1] },
      { status: 409 }
    );
  }

  let redirectUrl: string | null = null;
  if (data.paymentMethod === "card") {
    try {
      const provider = getPaymentProvider();
      redirectUrl = (await provider.createPayment(order)).redirectUrl;
    } catch (err) {
      console.error("[checkout] payment provider failed:", err);
      await prisma.order.update({
        where: { id: order.id },
        data: { paymentStatus: "failed" },
      });
      return NextResponse.json({ error: "payment_init_failed", orderId: order.id }, { status: 502 });
    }
  }

  await sendOrderConfirmation(order);

  return NextResponse.json(
    { ok: true, orderId: order.id, orderNumber: order.orderNumber, redirectUrl },
    { status: 201 }
  );
}
