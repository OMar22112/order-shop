import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { isAdmin } from "@/lib/auth";
import { orderStatusSchema } from "@/lib/validation";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await isAdmin())) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const { id } = await params;
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }
  const parsed = orderStatusSchema.safeParse(body);
  if (!parsed.success || (!parsed.data.orderStatus && !parsed.data.paymentStatus)) {
    return NextResponse.json({ error: "invalid_input" }, { status: 400 });
  }
  const exists = await prisma.order.findUnique({ where: { id } });
  if (!exists) return NextResponse.json({ error: "not_found" }, { status: 404 });

  const order = await prisma.order.update({
    where: { id },
    data: {
      ...(parsed.data.orderStatus ? { orderStatus: parsed.data.orderStatus } : {}),
      ...(parsed.data.paymentStatus ? { paymentStatus: parsed.data.paymentStatus } : {}),
    },
  });
  return NextResponse.json({ order });
}
