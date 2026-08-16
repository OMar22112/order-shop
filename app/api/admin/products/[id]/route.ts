import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { isAdmin } from "@/lib/auth";
import { productUpsertSchema } from "@/lib/validation";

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
  const parsed = productUpsertSchema.partial().safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "invalid_input", issues: parsed.error.flatten() },
      { status: 400 }
    );
  }
  const existing = await prisma.product.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ error: "not_found" }, { status: 404 });

  if (parsed.data.slug && parsed.data.slug !== existing.slug) {
    const taken = await prisma.product.findUnique({ where: { slug: parsed.data.slug } });
    if (taken) return NextResponse.json({ error: "slug_taken" }, { status: 409 });
  }

  const product = await prisma.product.update({
    where: { id },
    data: {
      ...parsed.data,
      compareAtPrice:
        parsed.data.compareAtPrice === undefined ? undefined : parsed.data.compareAtPrice,
    },
  });
  return NextResponse.json({ product });
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await isAdmin())) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const { id } = await params;
  const inOrders = await prisma.orderItem.count({ where: { productId: id } });
  if (inOrders > 0) {
    // Keep order history intact: zero the stock instead of deleting.
    await prisma.product.update({ where: { id }, data: { stock: 0, featured: false } });
    return NextResponse.json({ ok: true, archived: true });
  }
  await prisma.product.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
