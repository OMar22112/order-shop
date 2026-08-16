import { NextResponse } from "next/server";
import { cartValidateSchema } from "@/lib/validation";
import { priceCart } from "@/lib/pricing";

/** Server-side price authority: revalidates the client cart from DB prices. */
export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }
  const parsed = cartValidateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "invalid_input", issues: parsed.error.flatten() },
      { status: 400 }
    );
  }
  const cart = await priceCart(parsed.data.items, {
    promoCode: parsed.data.promoCode,
    governorate: parsed.data.governorate,
  });
  return NextResponse.json({ cart });
}
