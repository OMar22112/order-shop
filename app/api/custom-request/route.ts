import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { customRequestSchema } from "@/lib/validation";
import { sanitizeText } from "@/lib/sanitize";
import { rateLimit, clientIp } from "@/lib/rateLimit";
import { storage, ALLOWED_IMAGE_TYPES, MAX_UPLOAD_BYTES } from "@/lib/storage";

export async function POST(req: Request) {
  const rl = rateLimit(`custom:${clientIp(req)}`, { limit: 5, windowMs: 10 * 60_000 });
  if (!rl.ok) {
    return NextResponse.json(
      { error: "rate_limited" },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds) } }
    );
  }

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.json({ error: "invalid_form" }, { status: 400 });
  }

  // Honeypot: bots fill every field.
  if (typeof form.get("website") === "string" && form.get("website") !== "") {
    return NextResponse.json({ ok: true });
  }

  let referenceImageUrl: string | undefined;
  const file = form.get("referenceImage");
  if (file instanceof File && file.size > 0) {
    const ext = ALLOWED_IMAGE_TYPES[file.type];
    if (!ext) return NextResponse.json({ error: "bad_image_type" }, { status: 400 });
    if (file.size > MAX_UPLOAD_BYTES)
      return NextResponse.json({ error: "image_too_large" }, { status: 400 });
    const name = `uploads/requests/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    referenceImageUrl = await storage.save(Buffer.from(await file.arrayBuffer()), name);
  }

  const parsed = customRequestSchema.safeParse({
    name: form.get("name"),
    phone: form.get("phone"),
    description: form.get("description"),
    referenceImageUrl,
  });
  if (!parsed.success) {
    return NextResponse.json(
      { error: "invalid_input", issues: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const request = await prisma.customRequest.create({
    data: {
      name: sanitizeText(parsed.data.name, 80),
      phone: parsed.data.phone,
      description: sanitizeText(parsed.data.description, 2000),
      referenceImageUrl: parsed.data.referenceImageUrl,
    },
  });

  return NextResponse.json({ ok: true, id: request.id }, { status: 201 });
}
