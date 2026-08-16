"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { useLocale } from "@/components/LocaleProvider";
import { useCart } from "@/store/cart";
import { formatEGP } from "@/lib/money";
import { GOVERNORATES } from "@/lib/governorates";
import { IconCheck, IconUpload } from "@/components/icons";
import type { PricedCart } from "@/lib/types";

type Step = 0 | 1 | 2;
type Method = "cod" | "manual_transfer" | "card";

const PHONE_RE = /^01[0125][0-9]{8}$/;

export default function CheckoutPage() {
  const { t, locale } = useLocale();
  const router = useRouter();
  const items = useCart((s) => s.items);
  const promoCode = useCart((s) => s.promoCode);
  const clear = useCart((s) => s.clear);

  const [mounted, setMounted] = useState(false);
  const [step, setStep] = useState<Step>(0);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [governorate, setGovernorate] = useState("");
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [method, setMethod] = useState<Method>("cod");
  const [transferReference, setTransferReference] = useState("");
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [priced, setPriced] = useState<PricedCart | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => setMounted(true), []);

  const cleanPhone = phone.replace(/[\s\-()]/g, "").replace(/^\+2/, "");
  const phoneOk = PHONE_RE.test(cleanPhone);

  const lineInputs = useMemo(
    () =>
      items.map((i) => ({
        productId: i.productId,
        quantity: i.quantity,
        personalizationText: i.personalizationText,
      })),
    [items]
  );

  // Server is the price authority — refresh the quote when inputs change.
  const refreshQuote = useCallback(async () => {
    if (lineInputs.length === 0) return;
    try {
      const res = await fetch("/api/cart/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: lineInputs,
          promoCode: promoCode ?? undefined,
          governorate: governorate || undefined,
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as { cart: PricedCart };
        setPriced(data.cart);
      }
    } catch {
      // keep the previous quote; submission re-validates anyway
    }
  }, [lineInputs, promoCode, governorate]);

  useEffect(() => {
    if (mounted) void refreshQuote();
  }, [mounted, refreshQuote]);

  const stepValid =
    step === 0
      ? name.trim().length >= 2 && phoneOk
      : step === 1
        ? governorate !== "" && address.trim().length >= 8
        : method !== "manual_transfer" || transferReference.trim() !== "" || receiptFile !== null;

  const submit = async () => {
    if (submitting || !stepValid) return;
    setSubmitting(true);
    setError(null);
    try {
      let receiptUrl: string | undefined;
      if (method === "manual_transfer" && receiptFile) {
        const fd = new FormData();
        fd.append("file", receiptFile);
        const up = await fetch("/api/uploads/receipt", { method: "POST", body: fd });
        if (up.ok) {
          receiptUrl = ((await up.json()) as { url: string }).url;
        }
      }
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: name.trim(),
          phone: cleanPhone,
          email: email.trim(),
          governorate,
          address: address.trim(),
          notes: notes.trim() || undefined,
          paymentMethod: method,
          transferReference: transferReference.trim() || undefined,
          receiptUrl,
          promoCode: promoCode ?? undefined,
          items: lineInputs,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        orderId?: string;
        redirectUrl?: string | null;
        error?: string;
      };
      if (!res.ok || !data.ok || !data.orderId) {
        setError(data.error ?? "generic");
        setSubmitting(false);
        return;
      }
      clear();
      if (data.redirectUrl) {
        window.location.assign(data.redirectUrl);
      } else {
        router.push(`/order/${data.orderId}`);
      }
    } catch {
      setError("generic");
      setSubmitting(false);
    }
  };

  if (!mounted) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6">
        <div className="skeleton h-12 w-56" />
        <div className="skeleton mt-8 h-72 w-full" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto flex max-w-5xl flex-col items-center gap-4 px-4 py-24 text-center sm:px-6">
        <p className="text-2xl">{t.checkout.emptyCart}</p>
        <Link href="/products" className="press bg-clay px-8 py-3 font-bold text-paper">
          {t.cart.emptyCta}
        </Link>
      </div>
    );
  }

  const steps = [t.checkout.stepContact, t.checkout.stepShipping, t.checkout.stepPayment];

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16">
      <h1 className="text-4xl sm:text-5xl">{t.checkout.title}</h1>

      {/* step indicator */}
      <ol className="mt-8 flex items-center gap-2 sm:gap-4" aria-label={t.checkout.title}>
        {steps.map((label, i) => (
          <li key={label} className="flex flex-1 items-center gap-2 sm:gap-3">
            <button
              onClick={() => i < step && setStep(i as Step)}
              disabled={i > step}
              aria-current={i === step ? "step" : undefined}
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-sm font-bold transition-colors ${
                i < step
                  ? "border-palm bg-palm text-paper"
                  : i === step
                    ? "border-clay bg-clay text-paper"
                    : "border-burnt/30 text-ink-soft"
              }`}
            >
              {i < step ? <IconCheck className="h-4 w-4" /> : i + 1}
            </button>
            <span className={`text-xs sm:text-sm ${i === step ? "font-bold" : "text-ink-soft"}`}>
              {label}
            </span>
            {i < steps.length - 1 && <span className="hidden h-px flex-1 bg-burnt/20 sm:block" />}
          </li>
        ))}
      </ol>

      <div className="mt-8 grid gap-10 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
              className="stitched bg-paper p-5 sm:p-7"
            >
              {step === 0 && (
                <div className="grid gap-4">
                  <Field label={t.checkout.name}>
                    <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" className="hairline w-full bg-sand px-3.5 py-2.5 text-sm" />
                  </Field>
                  <Field label={t.checkout.phone} hint={t.checkout.phoneHint} error={phone !== "" && !phoneOk ? t.checkout.invalidPhone : undefined}>
                    <input value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" dir="ltr" autoComplete="tel" placeholder="01x xxxx xxxx" className="hairline w-full bg-sand px-3.5 py-2.5 text-sm text-start" />
                  </Field>
                  <Field label={t.checkout.email} hint={t.checkout.emailHint}>
                    <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" dir="ltr" autoComplete="email" className="hairline w-full bg-sand px-3.5 py-2.5 text-sm text-start" />
                  </Field>
                </div>
              )}

              {step === 1 && (
                <div className="grid gap-4">
                  <Field label={t.checkout.governorate}>
                    <select value={governorate} onChange={(e) => setGovernorate(e.target.value)} className="hairline w-full bg-sand px-3.5 py-2.5 text-sm">
                      <option value="" disabled>{t.checkout.selectGovernorate}</option>
                      {GOVERNORATES.map((g) => (
                        <option key={g.id} value={g.id}>{locale === "ar" ? g.ar : g.en}</option>
                      ))}
                    </select>
                  </Field>
                  <Field label={t.checkout.address}>
                    <textarea value={address} onChange={(e) => setAddress(e.target.value)} rows={3} placeholder={t.checkout.addressPlaceholder} autoComplete="street-address" className="hairline w-full resize-y bg-sand px-3.5 py-2.5 text-sm" />
                  </Field>
                  <Field label={t.checkout.notes}>
                    <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} className="hairline w-full resize-y bg-sand px-3.5 py-2.5 text-sm" />
                  </Field>
                </div>
              )}

              {step === 2 && (
                <fieldset className="grid gap-3">
                  <legend className="mb-2 font-bold">{t.checkout.payment}</legend>
                  <PayOption checked={method === "cod"} onSelect={() => setMethod("cod")} title={t.checkout.cod} hint={t.checkout.codHint} />
                  <PayOption checked={method === "manual_transfer"} onSelect={() => setMethod("manual_transfer")} title={t.checkout.manual} hint={t.checkout.manualHint}>
                    {method === "manual_transfer" && (
                      <div className="mt-3 grid gap-3 border-t border-burnt/10 pt-3">
                        <p className="text-sm">{t.checkout.manualInstructions}</p>
                        <div className="grid gap-1.5 text-sm font-semibold" dir="ltr">
                          <span className="hairline bg-sand px-3 py-2">InstaPay: {process.env.NEXT_PUBLIC_INSTAPAY_ADDRESS}</span>
                          <span className="hairline bg-sand px-3 py-2">Vodafone Cash: {process.env.NEXT_PUBLIC_VODAFONE_CASH_NUMBER}</span>
                        </div>
                        <Field label={t.checkout.transferReference}>
                          <input value={transferReference} onChange={(e) => setTransferReference(e.target.value)} dir="ltr" className="hairline w-full bg-sand px-3.5 py-2.5 text-sm text-start" />
                        </Field>
                        <label className="block cursor-pointer">
                          <span className="mb-1.5 block text-sm font-semibold">{t.checkout.receipt}</span>
                          <span className="hairline flex items-center gap-2 bg-sand px-3.5 py-2.5 text-sm text-ink-soft">
                            <IconUpload className="h-4.5 w-4.5 shrink-0" />
                            <span className="truncate">{receiptFile?.name ?? t.checkout.receiptHint}</span>
                          </span>
                          <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(e) => setReceiptFile(e.target.files?.[0] ?? null)} />
                        </label>
                      </div>
                    )}
                  </PayOption>
                  <PayOption checked={method === "card"} onSelect={() => setMethod("card")} title={t.checkout.card} hint={t.checkout.cardHint} />
                </fieldset>
              )}

              <div className="mt-6 flex items-center justify-between gap-3">
                {step > 0 ? (
                  <button onClick={() => setStep((s) => (s - 1) as Step)} className="press border border-burnt/30 px-6 py-2.5 text-sm font-semibold hover:border-clay hover:text-clay">
                    {t.checkout.back}
                  </button>
                ) : <span />}
                {step < 2 ? (
                  <button onClick={() => stepValid && setStep((s) => (s + 1) as Step)} disabled={!stepValid} className="press bg-clay px-8 py-2.5 text-sm font-bold text-paper hover:bg-clay-deep disabled:cursor-not-allowed disabled:opacity-50">
                    {t.checkout.next}
                  </button>
                ) : (
                  <button onClick={submit} disabled={!stepValid || submitting} className="press bg-clay px-8 py-2.5 text-sm font-bold text-paper hover:bg-clay-deep disabled:cursor-not-allowed disabled:opacity-50">
                    {submitting ? t.checkout.placingOrder : t.checkout.placeOrder}
                  </button>
                )}
              </div>
              {error && (
                <p role="alert" className="mt-3 text-sm font-semibold text-clay">
                  {t.checkout.errorGeneric}
                </p>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* sticky order summary */}
        <aside className="h-fit stitched bg-paper p-6 lg:sticky lg:top-24">
          <h2 className="text-xl">{t.checkout.orderSummary}</h2>
          <ul className="mt-4 space-y-2.5 text-sm">
            {(priced?.lines ?? []).map((l) => (
              <li key={`${l.productId}-${l.personalizationText ?? ""}`} className="flex justify-between gap-3">
                <span className="min-w-0">
                  <span className="block truncate">
                    {locale === "ar" ? l.nameAr : l.nameEn} × {l.quantity}
                  </span>
                  {l.personalizationText && (
                    <span className="block truncate text-xs text-ink-soft">“{l.personalizationText}”</span>
                  )}
                </span>
                <span className="shrink-0 font-semibold">{formatEGP(l.lineTotal, locale)}</span>
              </li>
            ))}
          </ul>
          <dl className="mt-4 space-y-2 border-t border-burnt/15 pt-4 text-sm">
            <div className="flex justify-between">
              <dt>{t.cart.subtotal}</dt>
              <dd className="font-semibold">{formatEGP(priced?.subtotal ?? 0, locale)}</dd>
            </div>
            {(priced?.discount ?? 0) > 0 && (
              <div className="flex justify-between text-palm">
                <dt>{priced?.promoCode}</dt>
                <dd className="font-semibold">−{formatEGP(priced?.discount ?? 0, locale)}</dd>
              </div>
            )}
            <div className="flex justify-between">
              <dt>{t.cart.shippingEstimate}</dt>
              <dd className="font-semibold">
                {governorate ? formatEGP(priced?.shipping ?? 0, locale) : t.cart.shippingAtCheckout}
              </dd>
            </div>
            <div className="flex justify-between border-t border-burnt/15 pt-3 text-base font-bold">
              <dt>{t.cart.total}</dt>
              <dd>{formatEGP(priced?.total ?? 0, locale)}</dd>
            </div>
          </dl>
        </aside>
      </div>
    </div>
  );
}

function Field({
  label,
  hint,
  error,
  children,
}: {
  label: string;
  hint?: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-semibold">{label}</span>
      {children}
      {error ? (
        <span className="mt-1 block text-xs font-semibold text-clay">{error}</span>
      ) : hint ? (
        <span className="mt-1 block text-xs text-ink-soft">{hint}</span>
      ) : null}
    </label>
  );
}

function PayOption({
  checked,
  onSelect,
  title,
  hint,
  children,
}: {
  checked: boolean;
  onSelect: () => void;
  title: string;
  hint: string;
  children?: React.ReactNode;
}) {
  return (
    <div
      className={`border p-4 transition-colors ${
        checked ? "border-clay bg-sand" : "border-burnt/20 bg-paper hover:border-oak"
      }`}
    >
      <label className="flex cursor-pointer items-start gap-3">
        <input
          type="radio"
          name="payment-method"
          checked={checked}
          onChange={onSelect}
          className="mt-1 accent-[var(--color-clay)]"
        />
        <span>
          <span className="block font-bold">{title}</span>
          <span className="block text-sm text-ink-soft">{hint}</span>
        </span>
      </label>
      {children}
    </div>
  );
}
