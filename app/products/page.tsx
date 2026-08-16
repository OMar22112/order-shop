import type { Metadata } from "next";
import { cookies } from "next/headers";
import { prisma } from "@/lib/db";
import { toProductView } from "@/lib/productImages";
import { dictionaries, LOCALE_COOKIE } from "@/lib/i18n";
import ProductsBrowser from "@/components/ProductsBrowser";
import { MashrabiyaDivider } from "@/components/Mashrabiya";

export const metadata: Metadata = {
  title: "المنتجات | Shop",
  description:
    "تصفح ميداليات وقواعد أكواب ولوحات خشبية محفورة يدويًا في سيوة. Browse hand-engraved wooden keychains, coasters and signs made in Siwa.",
};

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const [{ category }, store, products, categories] = await Promise.all([
    searchParams,
    cookies(),
    prisma.product.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.category.findMany({ orderBy: { sort: "asc" } }),
  ]);
  const locale = store.get(LOCALE_COOKIE)?.value === "en" ? "en" : "ar";
  const t = dictionaries[locale];

  const cardData = products.map((p) => {
    const view = toProductView(p);
    return {
      id: p.id,
      slug: p.slug,
      nameAr: p.nameAr,
      nameEn: p.nameEn,
      price: p.price,
      compareAtPrice: p.compareAtPrice,
      category: p.category,
      woodType: p.woodType,
      images: view.images,
      allowsPersonalization: p.allowsPersonalization,
      stock: p.stock,
      featured: p.featured,
      createdAt: p.createdAt.toISOString(),
    };
  });

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
      <p className="mb-2 text-sm font-semibold uppercase tracking-[0.3em] text-clay">
        {t.brand.name}
      </p>
      <h1 className="text-4xl sm:text-5xl">{t.products.title}</h1>
      <p className="mt-3 max-w-lg text-ink-soft">{t.products.subtitle}</p>
      <MashrabiyaDivider className="my-8" />
      <ProductsBrowser
        products={cardData}
        categories={categories.map((c) => ({ slug: c.slug, nameAr: c.nameAr, nameEn: c.nameEn }))}
        initialCategory={category}
      />
    </div>
  );
}
