"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useLocale } from "./LocaleProvider";
import { useCart, lineKey, unitPrice } from "@/store/cart";
import { formatEGP } from "@/lib/money";
import { WoodPlaceholder } from "./ProductImage";
import { IconClose, IconMinus, IconPlus, IconTrash } from "./icons";
import { FREE_SHIPPING_THRESHOLD } from "@/lib/governorates";

export default function CartDrawer() {
  const { t, locale, dir } = useLocale();
  const open = useCart((s) => s.drawerOpen);
  const close = useCart((s) => s.closeDrawer);
  const items = useCart((s) => s.items);
  const setQuantity = useCart((s) => s.setQuantity);
  const remove = useCart((s) => s.remove);
  const undoRemove = useCart((s) => s.undoRemove);
  const lastRemoved = useCart((s) => s.lastRemoved);
  const panelRef = useRef<HTMLDivElement>(null);

  const subtotal = items.reduce((s, i) => s + unitPrice(i) * i.quantity, 0);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    panelRef.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, close]);

  const offscreen = dir === "rtl" ? "-100%" : "100%";

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.button
            aria-label={t.nav.close}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={close}
            className="fixed inset-0 z-50 bg-burnt-deep/50 cursor-default"
          />
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label={t.cart.title}
            tabIndex={-1}
            initial={{ x: offscreen }}
            animate={{ x: 0 }}
            exit={{ x: offscreen }}
            transition={{ type: "spring", stiffness: 320, damping: 34 }}
            className="fixed inset-y-0 end-0 z-50 flex w-full max-w-md flex-col bg-sand shadow-lift"
          >
            <div className="hairline-b flex items-center justify-between px-5 py-4">
              <h2 className="text-xl">{t.cart.title}</h2>
              <button onClick={close} className="press p-1.5 hover:text-clay" aria-label={t.nav.close}>
                <IconClose className="h-5 w-5" />
              </button>
            </div>

            {lastRemoved && (
              <div className="mx-5 mt-3 flex items-center justify-between stitched bg-paper px-3 py-2 text-sm">
                <span>{t.cart.removed}</span>
                <button onClick={undoRemove} className="press font-bold text-clay underline underline-offset-2">
                  {t.cart.undo}
                </button>
              </div>
            )}

            {items.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
                <WoodPlaceholder slug="empty-cart" name="؟" className="h-28 w-28 opacity-60" />
                <p className="text-lg">{t.cart.empty}</p>
                <p className="text-sm text-ink-soft">{t.cart.emptyHint}</p>
                <Link
                  href="/products"
                  onClick={close}
                  className="press mt-2 bg-clay px-6 py-2.5 text-sm font-semibold text-paper"
                >
                  {t.cart.emptyCta}
                </Link>
              </div>
            ) : (
              <>
                <ul className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
                  {items.map((item) => {
                    const key = lineKey(item);
                    const name = locale === "ar" ? item.nameAr : item.nameEn;
                    return (
                      <li key={key} className="flex gap-3 hairline-b pb-4">
                        <Link href={`/products/${item.slug}`} onClick={close} className="shrink-0">
                          {item.image ? (
                            <span className="relative block h-20 w-20 overflow-hidden">
                              <Image src={item.image} alt={name} fill sizes="80px" className="object-cover" />
                            </span>
                          ) : (
                            <WoodPlaceholder slug={item.slug} name="" className="h-20 w-20" />
                          )}
                        </Link>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <Link href={`/products/${item.slug}`} onClick={close} className="text-sm font-semibold hover:text-clay">
                              {name}
                            </Link>
                            <button
                              onClick={() => remove(key)}
                              className="press shrink-0 p-1 text-ink-soft hover:text-clay"
                              aria-label={`${t.cart.remove}: ${name}`}
                            >
                              <IconTrash className="h-4 w-4" />
                            </button>
                          </div>
                          {item.personalizationText && (
                            <p className="mt-0.5 truncate text-xs text-ink-soft">
                              {t.cart.engraving}: “{item.personalizationText}”
                            </p>
                          )}
                          <div className="mt-2 flex items-center justify-between">
                            <div className="stitched flex items-center bg-paper">
                              <button
                                onClick={() => setQuantity(key, item.quantity - 1)}
                                className="press p-1.5"
                                aria-label={`${t.cart.quantity} −`}
                              >
                                <IconMinus className="h-3.5 w-3.5" />
                              </button>
                              <span className="min-w-7 text-center text-sm font-semibold" aria-live="polite">
                                {item.quantity}
                              </span>
                              <button
                                onClick={() => setQuantity(key, item.quantity + 1)}
                                className="press p-1.5"
                                aria-label={`${t.cart.quantity} +`}
                              >
                                <IconPlus className="h-3.5 w-3.5" />
                              </button>
                            </div>
                            <span className="text-sm font-bold">
                              {formatEGP(unitPrice(item) * item.quantity, locale)}
                            </span>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>

                <div className="hairline-b border-t border-burnt/15 px-5 py-4">
                  <div className="flex items-center justify-between text-sm">
                    <span>{t.cart.subtotal}</span>
                    <span className="text-lg font-bold">{formatEGP(subtotal, locale)}</span>
                  </div>
                  <p className="mt-1 text-xs text-ink-soft">
                    {t.cart.shippingEstimate}: {t.cart.shippingAtCheckout}
                    {subtotal < FREE_SHIPPING_THRESHOLD &&
                      ` · ${t.cart.freeShippingAt} ${formatEGP(FREE_SHIPPING_THRESHOLD, locale)}`}
                  </p>
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <Link
                      href="/cart"
                      onClick={close}
                      className="press stitched bg-paper px-4 py-2.5 text-center text-sm font-semibold"
                    >
                      {t.cart.viewCart}
                    </Link>
                    <Link
                      href="/checkout"
                      onClick={close}
                      className="press bg-clay px-4 py-2.5 text-center text-sm font-semibold text-paper hover:bg-clay-deep"
                    >
                      {t.cart.checkout}
                    </Link>
                  </div>
                </div>
              </>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
