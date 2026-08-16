import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { verifyPaymobHmac } from "@/lib/payments/paymob";

/**
 * Paymob transaction-processed webhook. Verifies the HMAC signature, then
 * marks the matching order paid/failed. The order is found through
 * merchant_order_id, which we set to our orderNumber via special_reference.
 */
export async function POST(req: Request) {
  const url = new URL(req.url);
  const hmac = url.searchParams.get("hmac") ?? "";

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }

  const payload = body as { type?: string; obj?: Record<string, unknown> };
  if (payload.type !== "TRANSACTION" || !payload.obj) {
    return NextResponse.json({ ok: true }); // not a transaction event — ack
  }

  if (!verifyPaymobHmac(payload.obj, hmac)) {
    return NextResponse.json({ error: "bad_signature" }, { status: 401 });
  }

  const obj = payload.obj as {
    success?: boolean;
    order?: { id?: number; merchant_order_id?: string };
  };
  const orderNumber = obj.order?.merchant_order_id;
  if (!orderNumber) {
    return NextResponse.json({ error: "no_order_ref" }, { status: 400 });
  }

  const order = await prisma.order.findUnique({ where: { orderNumber } });
  if (!order) {
    return NextResponse.json({ error: "order_not_found" }, { status: 404 });
  }

  await prisma.order.update({
    where: { id: order.id },
    data: obj.success
      ? { paymentStatus: "paid", orderStatus: order.orderStatus === "pending" ? "confirmed" : order.orderStatus }
      : { paymentStatus: "failed" },
  });

  return NextResponse.json({ ok: true });
}
