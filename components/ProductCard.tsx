"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { useLocale } from "./LocaleProvider";
import { formatEGP } from "@/lib/money";
import ProductImage from "./ProductImage";

export type ProductCardData = {
  id: string;
  slug: string;
  nameAr: string;
  nameEn: string;
  price: number;
  compareAtPrice: number | null;
  category: string;
  woodType: string;
  images: string[];
  allowsPersonalization: boolean;
  stock: number;
  featured: boolean;
  createdAt: string;
};

export default function ProductCard({
  product,
  priority = false,
}: {
  product: ProductCardData;
  priority?: boolean;
}) {
  const { t, locale } = useLocale();
  const reduced = useReducedMotion();
  const name = locale === "ar" ? product.nameAr : product.nameEn;
  const out = product.stock <= 0;

  return (
    <motion.div
      whileHover={reduced ? undefined : { y: -5 }}
      transition={{ type: "spring", stiffness: 300, damping: 24 }}
    >
      <Link
        href={`/products/${product.slug}`}
        className="group block border border-burnt/15 bg-paper transition-colors duration-300 hover:border-brass"
      >
        <div className="relative">
          <ProductImage
            slug={product.slug}
            name={name}
            images={product.images}
            priority={priority}
            className="aspect-square"
            imgClassName="img-zoom"
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          />
          <div className="absolute top-2.5 start-2.5 flex flex-col gap-1.5">
            {product.compareAtPrice && product.compareAtPrice > product.price && (
              <span className="bg-clay px-2 py-0.5 text-[11px] font-bold text-paper">
                {t.products.sale}
              </span>
            )}
            {product.allowsPersonalization && !out && (
              <span className="bg-palm px-2 py-0.5 text-[11px] font-bold text-paper">
                {t.products.personalizable}
              </span>
            )}
            {out && (
              <span className="bg-burnt px-2 py-0.5 text-[11px] font-bold text-paper">
                {t.products.outOfStock}
              </span>
            )}
          </div>
        </div>
        <div className="border-t border-burnt/10 p-3.5">
          <h3 className="line-clamp-2 min-h-[2.6em] text-[15px] leading-snug font-body font-semibold">
            {name}
          </h3>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-base font-bold text-clay">
              {formatEGP(product.price, locale)}
            </span>
            {product.compareAtPrice && product.compareAtPrice > product.price && (
              <s className="text-xs text-ink-soft">
                {formatEGP(product.compareAtPrice, locale)}
              </s>
            )}
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
