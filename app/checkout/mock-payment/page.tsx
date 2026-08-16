"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useLocale } from "@/components/LocaleProvider";

/**
 * Dev-only Paymob stand-in. Active only while Paymob keys are absent; the
 * backing API refuses to run once the real provider is configured.
 */
export default function MockPaymentPage() {
  return (
    <Suspense fallback={null}>
      <MockPaymentInner />
    </Suspense>
  );
}

function MockPaymentInner() {
  const { locale } = useLocale();
  const router = useRouter();
  const params = useSearchParams();
  const orderId = params.get("order");
  const [busy, setBusy] = useState(false);
  const ar = locale === "ar";

  const decide = async (outcome: "success" | "failure") => {
    if (!orderId || busy) return;
    setBusy(true);
    await fetch("/api/payments/mock/confirm", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderId, outcome }),
    }).catch(() => undefined);
    router.push(`/order/${orderId}`);
  };

  return (
    <div className="mx-auto flex max-w-md flex-col gap-5 px-4 py-24 text-center">
      <p className="text-xs font-bold uppercase tracking-[0.3em] text-ink-soft">
        DEV · Mock Paymob
      </p>
      <h1 className="text-3xl">{ar ? "محاكاة الدفع بالبطاقة" : "Card payment simulator"}</h1>
      <p className="text-sm text-ink-soft">
        {ar
          ? "لا توجد مفاتيح Paymob في البيئة الحالية، لذلك تظهر هذه الصفحة بدلًا من صفحة الدفع الحقيقية."
          : "No Paymob keys are configured, so this page stands in for the real checkout."}
      </p>
      <div className="grid gap-3">
        <button
          onClick={() => decide("success")}
          disabled={busy || !orderId}
          className="press bg-palm py-3.5 font-bold text-paper disabled:opacity-50"
        >
          {ar ? "محاكاة دفع ناجح" : "Simulate successful payment"}
        </button>
        <button
          onClick={() => decide("failure")}
          disabled={busy || !orderId}
          className="press border border-clay py-3.5 font-bold text-clay disabled:opacity-50"
        >
          {ar ? "محاكاة فشل الدفع" : "Simulate failed payment"}
        </button>
      </div>
    </div>
  );
}
