import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { isAdmin } from "@/lib/auth";
import { productUpsertSchema } from "@/lib/validation";

export async function POST(req: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }
  const parsed = productUpsertSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "invalid_input", issues: parsed.error.flatten() },
      { status: 400 }
    );
  }
  const exists = await prisma.product.findUnique({ where: { slug: parsed.data.slug } });
  if (exists) return NextResponse.json({ error: "slug_taken" }, { status: 409 });

  const product = await prisma.product.create({
    data: {
      ...parsed.data,
      compareAtPrice: parsed.data.compareAtPrice ?? null,
      // Standard naming convention so real photos slot in automatically.
      images: JSON.stringify([1, 2, 3].map((n) => `/media/products/${parsed.data.slug}-${n}.jpg`)),
    },
  });
  return NextResponse.json({ product }, { status: 201 });
}
