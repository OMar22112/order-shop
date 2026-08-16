import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { isAdmin } from "@/lib/auth";
import { storage, ALLOWED_IMAGE_TYPES, MAX_UPLOAD_BYTES } from "@/lib/storage";
import { resolveImages } from "@/lib/productImages";

/**
 * Admin image upload. Writes files to public/media/products/{slug}-{n}.jpg —
 * the exact naming convention the placeholder system watches — so uploading
 * here is the normal way to replace placeholders with real photos.
 */
export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await isAdmin())) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const { id } = await params;
  const product = await prisma.product.findUnique({ where: { id } });
  if (!product) return NextResponse.json({ error: "not_found" }, { status: 404 });

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.json({ error: "invalid_form" }, { status: 400 });
  }
  const file = form.get("file");
  const slotRaw = form.get("slot");
  const slot = Number(slotRaw);
  if (!(file instanceof File) || file.size === 0) {
    return NextResponse.json({ error: "file_required" }, { status: 400 });
  }
  if (!Number.isInteger(slot) || slot < 1 || slot > 3) {
    return NextResponse.json({ error: "bad_slot" }, { status: 400 });
  }
  if (!ALLOWED_IMAGE_TYPES[file.type]) {
    return NextResponse.json({ error: "bad_image_type" }, { status: 400 });
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return NextResponse.json({ error: "image_too_large" }, { status: 400 });
  }

  // Always store as .jpg-named files per the convention, regardless of the
  // uploaded container: browsers and next/image go by content sniffing, and a
  // single extension keeps the convention predictable for hand-copied files.
  const relPath = `media/products/${product.slug}-${slot}.jpg`;
  const url = await storage.save(Buffer.from(await file.arrayBuffer()), relPath);

  // Ensure the path is listed in the product's images JSON.
  let list: string[] = [];
  try {
    const parsed: unknown = JSON.parse(product.images);
    if (Array.isArray(parsed)) list = parsed.filter((p): p is string => typeof p === "string");
  } catch {
    list = [];
  }
  if (!list.includes(url)) {
    list.push(url);
    list.sort();
    await prisma.product.update({ where: { id }, data: { images: JSON.stringify(list) } });
  }

  return NextResponse.json({ url, images: resolveImages(JSON.stringify(list)) }, { status: 201 });
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await isAdmin())) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const { id } = await params;
  const product = await prisma.product.findUnique({ where: { id } });
  if (!product) return NextResponse.json({ error: "not_found" }, { status: 404 });

  const { searchParams } = new URL(req.url);
  const slot = Number(searchParams.get("slot"));
  if (!Number.isInteger(slot) || slot < 1 || slot > 3) {
    return NextResponse.json({ error: "bad_slot" }, { status: 400 });
  }
  await storage.remove(`media/products/${product.slug}-${slot}.jpg`);
  return NextResponse.json({ ok: true, images: resolveImages(product.images) });
}
