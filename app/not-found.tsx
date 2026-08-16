import Link from "next/link";
import { cookies } from "next/headers";
import { dictionaries, LOCALE_COOKIE } from "@/lib/i18n";
import { WoodPlaceholder } from "@/components/ProductImage";

export default async function NotFound() {
  const store = await cookies();
  const locale = store.get(LOCALE_COOKIE)?.value === "en" ? "en" : "ar";
  const t = dictionaries[locale];
  const ar = locale === "ar";

  return (
    <div className="mx-auto flex max-w-lg flex-col items-center gap-5 px-4 py-24 text-center">
      <WoodPlaceholder slug="lost-404" name="404" className="h-44 w-44" />
      <h1 className="text-4xl">{ar ? "الصفحة غير موجودة" : "Page not found"}</h1>
      <p className="text-ink-soft">
        {ar
          ? "يبدو أن هذه القطعة لم تُنقش بعد. ارجع للرئيسية أو تصفح المنتجات."
          : "Looks like this piece hasn't been engraved yet. Head home or browse the shop."}
      </p>
      <div className="flex gap-3">
        <Link href="/" className="press bg-clay px-6 py-2.5 text-sm font-bold text-paper">
          {t.order.backHome}
        </Link>
        <Link href="/products" className="press border border-burnt/30 px-6 py-2.5 text-sm font-bold hover:border-clay hover:text-clay">
          {t.nav.products}
        </Link>
      </div>
    </div>
  );
}
