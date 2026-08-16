import { NextResponse } from "next/server";
import { adminLoginSchema } from "@/lib/validation";
import { checkCredentials, createSessionToken, adminCookie } from "@/lib/auth";
import { rateLimit, clientIp } from "@/lib/rateLimit";

export async function POST(req: Request) {
  const rl = rateLimit(`admin-login:${clientIp(req)}`, { limit: 10, windowMs: 15 * 60_000 });
  if (!rl.ok) {
    return NextResponse.json({ error: "rate_limited" }, { status: 429 });
  }
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }
  const parsed = adminLoginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "invalid_input" }, { status: 400 });
  }
  if (!checkCredentials(parsed.data.email, parsed.data.password)) {
    return NextResponse.json({ error: "bad_credentials" }, { status: 401 });
  }
  const res = NextResponse.json({ ok: true });
  res.cookies.set(adminCookie.name, createSessionToken(), adminCookie.options);
  return res;
}
