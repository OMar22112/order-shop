import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cookies } from "next/headers";
import { prisma } from "@/lib/db";
import { toProductView } from "@/lib/productImages";
import { dictionaries, LOCALE_COOKIE } from "@/lib/i18n";
import ProductDetail from "@/components/product/ProductDetail";
import ProductCard from "@/components/ProductCard";
import { MashrabiyaDivider } from "@/components/Mashrabiya";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await prisma.product.findUnique({ where: { slug } });
  if (!product) return {};
  const view = toProductView(product);
  return {
    title: `${product.nameAr} | ${product.nameEn}`,
    description: product.descriptionEn.slice(0, 160),
    openGraph: {
      title: `${product.nameAr} — ${product.nameEn}`,
      description: product.descriptionEn.slice(0, 200),
      images: view.images.length > 0 ? [{ url: view.images[0] }] : undefined,
    },
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [store, product] = await Promise.all([
    cookies(),
    prisma.product.findUnique({ where: { slug } }),
  ]);
  if (!product) notFound();
  const locale = store.get(LOCALE_COOKIE)?.value === "en" ? "en" : "ar";
  const t = dictionaries[locale];
  const view = toProductView(product);

  const related = await prisma.product.findMany({
    where: { category: product.category, id: { not: product.id }, stock: { gt: 0 } },
    take: 4,
    orderBy: { featured: "desc" },
  });

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.nameEn,
    alternateName: product.nameAr,
    description: product.descriptionEn,
    image: view.images.map((i) => `${SITE_URL}${i}`),
    material: product.woodType,
    brand: { "@type": "Brand", name: "Naqsh Siwa" },
    offers: {
      "@type": "Offer",
      url: `${SITE_URL}/products/${product.slug}`,
      priceCurrency: "EGP",
      price: product.price,
      availability:
        product.stock > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
    },
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ProductDetail
        product={{
          id: product.id,
          slug: product.slug,
          nameAr: product.nameAr,
          nameEn: product.nameEn,
          descriptionAr: product.descriptionAr,
          descriptionEn: product.descriptionEn,
          price: product.price,
          compareAtPrice: product.compareAtPrice,
          woodType: product.woodType,
          dimensions: product.dimensions,
          leadTimeDays: product.leadTimeDays,
          images: view.images,
          allowsPersonalization: product.allowsPersonalization,
          personalizationFee: product.personalizationFee,
          personalizationMax: product.personalizationMax,
          stock: product.stock,
        }}
      />

      {related.length > 0 && (
        <section className="mt-20">
          <MashrabiyaDivider className="mb-10" />
          <h2 className="text-2xl sm:text-3xl">{t.product.related}</h2>
          <ul className="mt-6 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {related.map((p) => {
              const rv = toProductView(p);
              return (
                <li key={p.id}>
                  <ProductCard
                    product={{
                      id: p.id,
                      slug: p.slug,
                      nameAr: p.nameAr,
                      nameEn: p.nameEn,
                      price: p.price,
                      compareAtPrice: p.compareAtPrice,
                      category: p.category,
                      woodType: p.woodType,
                      images: rv.images,
                      allowsPersonalization: p.allowsPersonalization,
                      stock: p.stock,
                      featured: p.featured,
                      createdAt: p.createdAt.toISOString(),
                    }}
                  />
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </div>
  );
}
