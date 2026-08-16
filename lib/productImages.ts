import fs from "fs";
import path from "path";
import type { Product } from "@prisma/client";
import type { ProductView } from "./types";

const PUBLIC_DIR = path.join(process.cwd(), "public");

/**
 * The swap-ready placeholder system, server side: a product's `images` column
 * lists the expected paths (/media/products/{slug}-1.jpg …). We check which
 * files actually exist on disk; only those are sent to the client. A product
 * with zero existing files gets the generated wood-plaque placeholder in
 * <ProductImage>. Dropping real files in later makes them appear on the next
 * request with zero code changes.
 */
export function resolveImages(imagesJson: string): string[] {
  let expected: string[] = [];
  try {
    const parsed: unknown = JSON.parse(imagesJson);
    if (Array.isArray(parsed)) expected = parsed.filter((p): p is string => typeof p === "string");
  } catch {
    expected = [];
  }
  return expected.filter((p) => {
    const safe = p.replace(/\.\./g, "");
    return fs.existsSync(path.join(PUBLIC_DIR, safe.replace(/^\//, "")));
  });
}

export function toProductView(product: Product): ProductView {
  return { ...product, images: resolveImages(product.images) };
}
