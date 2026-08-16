import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { toProductView } from "@/lib/productImages";

export async function GET() {
  const products = await prisma.product.findMany({
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ products: products.map(toProductView) });
}
