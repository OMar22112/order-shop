"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { useLocale } from "@/components/LocaleProvider";
import { useCart, lineKey, unitPrice } from "@/store/cart";
import { formatEGP } from "@/lib/money";
import { WoodPlaceholder } from "@/components/ProductImage";
import { MashrabiyaDivider } from "@/components/Mashrabiya";
import { IconMinus, IconPlus, IconTrash } from "@/components/icons";
import { FREE_SHIPPING_THRESHOLD } from "@/lib/governorates";

export default function CartPage() {
  const { t, locale } = useLocale();
  const items = useCart((s) => s.items);
  const setQuantity = useCart((s) => s.setQuantity);
  const remove = useCart((s) => s.remove);
  const undoRemove = useCart((s) => s.undoRemove);
  const lastRemoved = useCart((s) => s.lastRemoved);
  const promoCode = useCart((s) => s.promoCode);
  const setPromoCode = useCart((s) => s.setPromoCode);

  const [mounted, setMounted] = useState(false);
  const [promoInput, setPromoInput] = useState("");
  const [promoState, setPromoState] = useState<
    { kind: "idle" } | { kind: "checking" } | { kind: "applied"; discount: number } | { kind: "error"; code: string }
  >({ kind: "idle" });

  useEffect(() => {
    setMounted(true);
    if (promoCode) setPromoInput(promoCode);
  }, [promoCode]);

  const subtotal = items.reduce((s, i) => s + unitPrice(i) * i.quantity, 0);

  // Re-validate the applied promo server-side whenever the cart changes.
  useEffect(() => {
    if (!mounted || !promoCode || items.length === 0) return;
    void applyPromo(promoCode, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mounted, subtotal]);

  async function applyPromo(code: string, silent = false) {
    if (!code.trim() || items.length === 0) return;
    if (!silent) setPromoState({ kind: "checking" });
    try {
      const res = await fetch("/api/cart/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((i) => ({
            productId: i.productId,
            quantity: i.quantity,
            personalizationText: i.personalizationText,
          })),
          promoCode: code.trim(),
        }),
      });
      if (!res.ok) throw new Error(String(res.status));
      const data = (await res.json()) as {
        cart: { discount: number; promoCode: string | null; promoError: string | null };
      };
      if (data.cart.promoCode) {
        setPromoCode(data.cart.promoCode);
        setPromoState({ kind: "applied", discount: data.cart.discount });
      } else {
        setPromoCode(null);
        setPromoState({ kind: "error", code: data.cart.promoError ?? "invalid" });
      }
    } catch {
      setPromoState({ kind: "error", code: "invalid" });
    }
  }

  const discount = promoState.kind === "applied" ? promoState.discount : 0;

  const promoErrorText = (code: string) =>
    code === "expired"
      ? t.cart.promoExpired
      : code === "min_order"
        ? t.cart.promoMinOrder
        : t.cart.promoInvalid;

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16">
      <h1 className="text-4xl sm:text-5xl">{t.cart.title}</h1>
      <MashrabiyaDivider className="my-8" />

      {!mounted ? (
        <div className="space-y-4">
          {Array.from({ length: 2 }, (_, i) => (
            <div key={i} className="flex gap-4">
              <div className="skeleton h-24 w-24" />
              <div className="flex-1 space-y-2 py-2">
                <div className="skeleton h-4 w-1/2" />
                <div className="skeleton h-4 w-1/4" />
              </div>
            </div>
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="flex flex-col items-center gap-4 py-16 text-center">
          <WoodPlaceholder slug="empty-cart" name="؟" className="h-36 w-36 opacity-60" />
          <p className="text-2xl">{t.cart.empty}</p>
          <p className="text-ink-soft">{t.cart.emptyHint}</p>
          <Link href="/products" className="press mt-2 bg-clay px-8 py-3 font-bold text-paper">
            {t.cart.emptyCta}
          </Link>
        </div>
      ) : (
        <div className="grid gap-10 lg:grid-cols-3">
          <div className="lg:col-span-2">
            {lastRemoved && (
              <div className="mb-4 flex items-center justify-between stitched bg-paper px-4 py-2.5 text-sm">
                <span>{t.cart.removed}</span>
                <button onClick={undoRemove} className="press font-bold text-clay underline underline-offset-2">
                  {t.cart.undo}
                </button>
              </div>
            )}
            <ul className="space-y-5">
              {items.map((item) => {
                const key = lineKey(item);
                const name = locale === "ar" ? item.nameAr : item.nameEn;
                return (
                  <li key={key} className="flex gap-4 hairline-b pb-5">
                    <Link href={`/products/${item.slug}`} className="shrink-0">
                      {item.image ? (
                        <span className="relative block h-24 w-24 overflow-hidden sm:h-28 sm:w-28">
                          <Image src={item.image} alt={name} fill sizes="112px" className="object-cover" />
                        </span>
                      ) : (
                        <WoodPlaceholder slug={item.slug} name="" className="h-24 w-24 sm:h-28 sm:w-28" />
                      )}
                    </Link>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <Link href={`/products/${item.slug}`} className="font-semibold hover:text-clay">
                            {name}
                          </Link>
                          {item.personalizationText && (
                            <p className="mt-1 text-sm text-ink-soft">
                              {t.cart.engraving}: “{item.personalizationText}”
                            </p>
                          )}
                        </div>
                        <button
                          onClick={() => remove(key)}
                          className="press p-1.5 text-ink-soft hover:text-clay"
                          aria-label={`${t.cart.remove}: ${name}`}
                        >
                          <IconTrash className="h-5 w-5" />
                        </button>
                      </div>
                      <div className="mt-3 flex items-center justify-between">
                        <div className="stitched flex items-center bg-paper">
                          <button onClick={() => setQuantity(key, item.quantity - 1)} className="press p-2" aria-label={`${t.cart.quantity} −`}>
                            <IconMinus className="h-4 w-4" />
                          </button>
                          <span className="min-w-9 text-center font-semibold" aria-live="polite">{item.quantity}</span>
                          <button onClick={() => setQuantity(key, item.quantity + 1)} className="press p-2" aria-label={`${t.cart.quantity} +`}>
                            <IconPlus className="h-4 w-4" />
                          </button>
                        </div>
                        <span className="font-bold">{formatEGP(unitPrice(item) * item.quantity, locale)}</span>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>

          <aside className="h-fit stitched bg-paper p-6 lg:sticky lg:top-24">
            <h2 className="text-xl">{t.checkout.orderSummary}</h2>

            <form
              className="mt-5 flex gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                void applyPromo(promoInput);
              }}
            >
              <input
                value={promoInput}
                onChange={(e) => setPromoInput(e.target.value)}
                placeholder={t.cart.promoPlaceholder}
                aria-label={t.cart.promoPlaceholder}
                className="hairline min-w-0 flex-1 bg-sand px-3 py-2 text-sm uppercase"
              />
              <button
                type="submit"
                disabled={promoState.kind === "checking"}
                className="press border border-burnt/30 px-4 py-2 text-sm font-semibold hover:border-clay hover:text-clay disabled:opacity-50"
              >
                {t.cart.promoApply}
              </button>
            </form>
            <p aria-live="polite" className="mt-1.5 min-h-5 text-xs">
              {promoState.kind === "applied" && <span className="text-palm">{t.cart.promoApplied}</span>}
              {promoState.kind === "error" && <span className="text-clay">{promoErrorText(promoState.code)}</span>}
            </p>

            <dl className="mt-3 space-y-2.5 text-sm">
              <div className="flex justify-between">
                <dt>{t.cart.subtotal}</dt>
                <dd className="font-semibold">{formatEGP(subtotal, locale)}</dd>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-palm">
                  <dt>{promoCode}</dt>
                  <dd className="font-semibold">−{formatEGP(discount, locale)}</dd>
                </div>
              )}
              <div className="flex justify-between text-ink-soft">
                <dt>{t.cart.shippingEstimate}</dt>
                <dd>{t.cart.shippingAtCheckout}</dd>
              </div>
              <div className="flex justify-between border-t border-burnt/15 pt-3 text-base font-bold">
                <dt>{t.cart.total}</dt>
                <dd>{formatEGP(subtotal - discount, locale)}</dd>
              </div>
            </dl>
            {subtotal - discount < FREE_SHIPPING_THRESHOLD && (
              <p className="mt-2 text-xs text-ink-soft">
                {t.cart.freeShippingAt} {formatEGP(FREE_SHIPPING_THRESHOLD, locale)}
              </p>
            )}

            <Link
              href="/checkout"
              className="press mt-5 block bg-clay py-3 text-center font-bold text-paper hover:bg-clay-deep"
            >
              {t.cart.checkout}
            </Link>
            <Link href="/products" className="mt-3 block text-center text-sm text-ink-soft hover:text-clay">
              {t.cart.continueShopping}
            </Link>
          </aside>
        </div>
      )}
    </div>
  );
}
