import Link from "next/link";
import { notFound } from "next/navigation";
import { cookies } from "next/headers";
import { prisma } from "@/lib/db";
import { dictionaries, LOCALE_COOKIE } from "@/lib/i18n";
import { formatEGP } from "@/lib/money";
import { GOVERNORATES } from "@/lib/governorates";
import { MashrabiyaDivider } from "@/components/Mashrabiya";

export const metadata = { title: "Order confirmation | تأكيد الطلب", robots: { index: false } };

export default async function OrderPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [store, order] = await Promise.all([
    cookies(),
    prisma.order.findUnique({ where: { id }, include: { items: true } }),
  ]);
  if (!order) notFound();
  const locale = store.get(LOCALE_COOKIE)?.value === "en" ? "en" : "ar";
  const t = dictionaries[locale];
  const gov = GOVERNORATES.find((g) => g.id === order.governorate);
  const wa = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "";
  const waText = encodeURIComponent(`Order ${order.orderNumber}`);

  return (
    <div className="mx-auto max-w-2xl px-4 py-14 sm:px-6 sm:py-20">
      <div className="text-center">
        <p className="mb-2 text-sm font-semibold uppercase tracking-[0.3em] text-palm">
          {t.order.thanks}
        </p>
        <h1 className="text-4xl sm:text-5xl">{t.order.title}</h1>
        <p className="mt-4 text-lg">
          {t.order.number}: <strong dir="ltr">{order.orderNumber}</strong>
        </p>
      </div>

      <MashrabiyaDivider className="my-10" />

      <dl className="stitched grid grid-cols-2 gap-px bg-burnt/15 text-center text-sm">
        <div className="bg-paper p-4">
          <dt className="text-xs text-ink-soft">{t.order.status}</dt>
          <dd className="mt-1 font-bold">{t.order.statuses[order.orderStatus] ?? order.orderStatus}</dd>
        </div>
        <div className="bg-paper p-4">
          <dt className="text-xs text-ink-soft">{t.order.paymentStatus}</dt>
          <dd className="mt-1 font-bold">
            {t.order.statuses[order.paymentStatus] ?? order.paymentStatus}
          </dd>
        </div>
      </dl>

      {order.paymentStatus === "pending_verification" && (
        <p className="mt-4 border-s-2 border-brass bg-paper p-4 text-sm">{t.order.pendingVerification}</p>
      )}
      {order.paymentMethod === "cod" && (
        <p className="mt-4 border-s-2 border-brass bg-paper p-4 text-sm">{t.order.codNote}</p>
      )}

      <h2 className="mt-10 text-2xl">{t.order.items}</h2>
      <ul className="mt-4 space-y-3">
        {order.items.map((item) => {
          const name = JSON.parse(item.nameSnapshot) as { ar: string; en: string };
          return (
            <li key={item.id} className="flex items-start justify-between gap-4 hairline-b pb-3 text-sm">
              <span>
                <span className="block font-semibold">
                  {locale === "ar" ? name.ar : name.en} × {item.quantity}
                </span>
                {item.personalizationText && (
                  <span className="block text-xs text-ink-soft">
                    {t.cart.engraving}: “{item.personalizationText}”
                  </span>
                )}
              </span>
              <span className="shrink-0 font-bold">
                {formatEGP(item.priceSnapshot * item.quantity, locale)}
              </span>
            </li>
          );
        })}
      </ul>

      <dl className="mt-6 space-y-2 text-sm">
        <div className="flex justify-between">
          <dt>{t.cart.subtotal}</dt>
          <dd className="font-semibold">{formatEGP(order.subtotal, locale)}</dd>
        </div>
        {order.discount > 0 && (
          <div className="flex justify-between text-palm">
            <dt>{order.promoCode}</dt>
            <dd className="font-semibold">−{formatEGP(order.discount, locale)}</dd>
          </div>
        )}
        <div className="flex justify-between">
          <dt>
            {t.cart.shippingEstimate} — {gov ? (locale === "ar" ? gov.ar : gov.en) : order.governorate}
          </dt>
          <dd className="font-semibold">{formatEGP(order.shipping, locale)}</dd>
        </div>
        <div className="flex justify-between border-t border-burnt/20 pt-3 text-lg font-bold">
          <dt>{t.cart.total}</dt>
          <dd>{formatEGP(order.total, locale)}</dd>
        </div>
      </dl>

      <div className="mt-10 grid gap-3 sm:grid-cols-2">
        <a
          href={`https://wa.me/${wa}?text=${waText}`}
          target="_blank"
          rel="noopener noreferrer"
          className="press bg-palm py-3 text-center font-bold text-paper"
        >
          {t.order.trackWhatsapp}
        </a>
        <Link href="/" className="press border border-burnt/30 py-3 text-center font-bold hover:border-clay hover:text-clay">
          {t.order.backHome}
        </Link>
      </div>
    </div>
  );
}
