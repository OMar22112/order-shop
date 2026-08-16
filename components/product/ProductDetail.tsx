"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useLocale } from "../LocaleProvider";
import { useCart } from "@/store/cart";
import { formatEGP } from "@/lib/money";
import ProductImage from "../ProductImage";
import { flyToCart } from "../flyToCart";
import { IconMinus, IconPlus, IconWhatsApp } from "../icons";

export type ProductDetailData = {
  id: string;
  slug: string;
  nameAr: string;
  nameEn: string;
  descriptionAr: string;
  descriptionEn: string;
  price: number;
  compareAtPrice: number | null;
  woodType: string;
  dimensions: string;
  leadTimeDays: number;
  images: string[];
  allowsPersonalization: boolean;
  personalizationFee: number;
  personalizationMax: number;
  stock: number;
};

export default function ProductDetail({ product }: { product: ProductDetailData }) {
  const { t, locale } = useLocale();
  const add = useCart((s) => s.add);
  const openDrawer = useCart((s) => s.openDrawer);
  const [index, setIndex] = useState(0);
  const [persText, setPersText] = useState("");
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const mainRef = useRef<HTMLDivElement>(null);

  const name = locale === "ar" ? product.nameAr : product.nameEn;
  const description = locale === "ar" ? product.descriptionAr : product.descriptionEn;
  const out = product.stock <= 0;
  const trimmedPers = persText.trim().slice(0, product.personalizationMax);
  const unit = product.price + (trimmedPers ? product.personalizationFee : 0);
  const thumbCount = Math.max(product.images.length, 3);

  const onAdd = () => {
    if (out) return;
    add(
      {
        productId: product.id,
        slug: product.slug,
        nameAr: product.nameAr,
        nameEn: product.nameEn,
        basePrice: product.price,
        personalizationFee: product.personalizationFee,
        personalizationText: trimmedPers || undefined,
        maxStock: product.stock,
        image: product.images[0] ?? null,
      },
      qty
    );
    flyToCart(mainRef.current);
    setAdded(true);
    window.setTimeout(() => {
      setAdded(false);
      openDrawer();
    }, 750);
  };

  const waNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "";
  const waText = encodeURIComponent(
    `${t.product.whatsappMessage} "${name}" — ${typeof window !== "undefined" ? window.location.href : ""}`
  );

  return (
    <div className="grid gap-10 lg:grid-cols-2 lg:gap-14">
      {/* ── gallery ── */}
      <div>
        <div ref={mainRef} className="group relative overflow-hidden border border-burnt/15 bg-paper">
          <ProductImage
            slug={product.slug}
            // While the engraving preview is shown over a placeholder, blank
            // the placeholder's own baked-in name so the texts don't overlap.
            name={trimmedPers && product.images.length === 0 ? "" : name}
            images={product.images}
            index={index}
            priority
            className="aspect-square"
            imgClassName="transition-transform duration-700 ease-out group-hover:scale-110"
            sizes="(max-width: 1024px) 100vw, 50vw"
          />
          {/* live engraving preview over the wood */}
          <AnimatePresence>
            {trimmedPers && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="pointer-events-none absolute inset-0 flex items-center justify-center"
                aria-hidden="true"
              >
                <span
                  className="max-w-[70%] -rotate-2 break-words text-center font-display text-2xl font-bold sm:text-3xl"
                  style={{
                    color: "#2b1a0e",
                    mixBlendMode: "multiply",
                    textShadow: "0 1px 0 rgba(255,255,255,0.25)",
                    opacity: 0.85,
                  }}
                >
                  {trimmedPers}
                </span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        <div className="mt-3 grid grid-cols-3 gap-3">
          {Array.from({ length: thumbCount }, (_, i) => (
            <button
              key={i}
              onClick={() => setIndex(i)}
              aria-label={`${name} ${i + 1}`}
              aria-current={index === i}
              className={`press overflow-hidden border transition-colors ${
                index === i ? "border-brass" : "border-burnt/15 hover:border-oak"
              }`}
            >
              <ProductImage
                slug={product.slug}
                name={name}
                images={product.images}
                index={i}
                className="aspect-square"
                sizes="140px"
              />
            </button>
          ))}
        </div>
      </div>

      {/* ── purchase panel ── */}
      <div>
        <h1 className="text-3xl leading-snug sm:text-4xl">{name}</h1>
        <div className="mt-3 flex items-baseline gap-3">
          <span className="text-2xl font-bold text-clay">{formatEGP(unit, locale)}</span>
          {product.compareAtPrice && product.compareAtPrice > product.price && (
            <s className="text-base text-ink-soft">{formatEGP(product.compareAtPrice, locale)}</s>
          )}
        </div>

        <p className="mt-5 leading-relaxed text-ink-soft">{description}</p>

        <dl className="mt-6 grid grid-cols-3 gap-px border border-burnt/15 bg-burnt/15 text-center text-sm">
          {[
            [t.product.wood, t.product.woodTypes[product.woodType] ?? product.woodType],
            [t.product.dimensions, product.dimensions],
            [t.product.leadTime, `${product.leadTimeDays} ${t.product.days}`],
          ].map(([label, value]) => (
            <div key={label} className="bg-paper px-2 py-3">
              <dt className="text-xs text-ink-soft">{label}</dt>
              <dd className="mt-1 font-semibold">{value}</dd>
            </div>
          ))}
        </dl>

        {product.allowsPersonalization && !out && (
          <div className="stitched mt-6 bg-paper p-4">
            <label className="block">
              <span className="flex items-baseline justify-between">
                <span className="text-sm font-bold">{t.product.personalization}</span>
                <span className="text-xs text-ink-soft" aria-live="polite">
                  {trimmedPers.length}/{product.personalizationMax}
                </span>
              </span>
              <input
                value={persText}
                onChange={(e) => setPersText(e.target.value)}
                maxLength={product.personalizationMax}
                placeholder={t.product.personalizationPlaceholder}
                className="hairline mt-2 w-full bg-sand px-3.5 py-2.5 text-sm"
              />
            </label>
            <p className="mt-2 text-xs text-ink-soft">
              {t.product.personalizationHint} ·{" "}
              {t.product.personalizationFee}:{" "}
              <strong>
                {product.personalizationFee > 0
                  ? formatEGP(product.personalizationFee, locale)
                  : t.product.free}
              </strong>
            </p>
          </div>
        )}

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <div className="stitched flex items-center bg-paper">
            <button
              onClick={() => setQty((q) => Math.max(1, q - 1))}
              className="press p-3"
              aria-label={`${t.product.quantity} −`}
              disabled={out}
            >
              <IconMinus className="h-4 w-4" />
            </button>
            <span className="min-w-10 text-center font-bold" aria-live="polite">{qty}</span>
            <button
              onClick={() => setQty((q) => Math.min(product.stock, q + 1))}
              className="press p-3"
              aria-label={`${t.product.quantity} +`}
              disabled={out}
            >
              <IconPlus className="h-4 w-4" />
            </button>
          </div>

          <button
            onClick={onAdd}
            disabled={out}
            className="press flex-1 bg-clay px-8 py-3.5 text-sm font-bold text-paper hover:bg-clay-deep disabled:cursor-not-allowed disabled:opacity-50 sm:flex-none"
          >
            {out ? t.products.outOfStock : added ? t.product.added : t.product.addToCart}
          </button>
        </div>

        {!out && product.stock < 6 && (
          <p className="mt-3 text-sm font-semibold text-clay">
            {product.stock} {t.product.stockLeft}
          </p>
        )}

        <a
          href={`https://wa.me/${waNumber}?text=${waText}`}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-palm underline-offset-4 hover:underline"
        >
          <IconWhatsApp className="h-5 w-5" />
          {t.product.askWhatsapp}
        </a>
      </div>
    </div>
  );
}
