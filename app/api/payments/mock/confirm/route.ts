import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getPaymentProvider } from "@/lib/payments";

const schema = z.object({
  orderId: z.string().min(1).max(64),
  outcome: z.enum(["success", "failure"]),
});

/** Dev-only endpoint backing the mock payment simulator page. */
export async function POST(req: Request) {
  if (getPaymentProvider().name !== "mock") {
    return NextResponse.json({ error: "not_available" }, { status: 403 });
  }
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "invalid_input" }, { status: 400 });
  }
  const order = await prisma.order.findUnique({ where: { id: parsed.data.orderId } });
  if (!order || order.paymentMethod !== "card") {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }
  await prisma.order.update({
    where: { id: order.id },
    data:
      parsed.data.outcome === "success"
        ? { paymentStatus: "paid", orderStatus: "confirmed" }
        : { paymentStatus: "failed" },
  });
  return NextResponse.json({ ok: true });
}
