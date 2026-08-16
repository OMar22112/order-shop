import { NextResponse } from "next/server";
import { rateLimit, clientIp } from "@/lib/rateLimit";
import { storage, ALLOWED_IMAGE_TYPES, MAX_UPLOAD_BYTES } from "@/lib/storage";

/** Receipt upload for InstaPay / Vodafone Cash manual transfers. */
export async function POST(req: Request) {
  const rl = rateLimit(`receipt:${clientIp(req)}`, { limit: 10, windowMs: 10 * 60_000 });
  if (!rl.ok) {
    return NextResponse.json({ error: "rate_limited" }, { status: 429 });
  }

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.json({ error: "invalid_form" }, { status: 400 });
  }
  const file = form.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return NextResponse.json({ error: "file_required" }, { status: 400 });
  }
  const ext = ALLOWED_IMAGE_TYPES[file.type];
  if (!ext) return NextResponse.json({ error: "bad_image_type" }, { status: 400 });
  if (file.size > MAX_UPLOAD_BYTES) {
    return NextResponse.json({ error: "image_too_large" }, { status: 400 });
  }
  const name = `uploads/receipts/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const url = await storage.save(Buffer.from(await file.arrayBuffer()), name);
  return NextResponse.json({ url }, { status: 201 });
}
