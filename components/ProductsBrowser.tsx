"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useLocale } from "./LocaleProvider";
import ProductCard, { type ProductCardData } from "./ProductCard";
import Reveal from "./Reveal";
import { IconSearch } from "./icons";
import { WoodPlaceholder } from "./ProductImage";

type CategoryOption = { slug: string; nameAr: string; nameEn: string };
type Sort = "newest" | "price_asc" | "price_desc";

/** Client-side filtering over server-fetched data. */
export default function ProductsBrowser({
  products,
  categories,
  initialCategory,
}: {
  products: ProductCardData[];
  categories: CategoryOption[];
  initialCategory?: string;
}) {
  const { t, locale } = useLocale();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string>(
    categories.some((c) => c.slug === initialCategory) ? initialCategory! : "all"
  );
  const [sort, setSort] = useState<Sort>("newest");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = products.filter((p) => {
      if (category !== "all" && p.category !== category) return false;
      if (!q) return true;
      return (
        p.nameAr.toLowerCase().includes(q) ||
        p.nameEn.toLowerCase().includes(q) ||
        p.woodType.toLowerCase().includes(q)
      );
    });
    list = [...list].sort((a, b) => {
      if (sort === "price_asc") return a.price - b.price;
      if (sort === "price_desc") return b.price - a.price;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
    return list;
  }, [products, query, category, sort]);

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative max-w-sm flex-1">
          <IconSearch className="pointer-events-none absolute top-1/2 start-3 h-4.5 w-4.5 -translate-y-1/2 text-ink-soft" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.products.searchPlaceholder}
            aria-label={t.products.searchPlaceholder}
            className="hairline w-full bg-paper py-2.5 ps-10 pe-3.5 text-sm"
          />
        </div>
        <label className="flex items-center gap-2 text-sm">
          <span className="sr-only">Sort</span>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as Sort)}
            className="hairline bg-paper px-3 py-2.5 text-sm"
          >
            <option value="newest">{t.products.sortNewest}</option>
            <option value="price_asc">{t.products.sortPriceAsc}</option>
            <option value="price_desc">{t.products.sortPriceDesc}</option>
          </select>
        </label>
      </div>

      <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label={t.categories.title}>
        <FilterChip active={category === "all"} onClick={() => setCategory("all")}>
          {t.products.all}
        </FilterChip>
        {categories.map((c) => (
          <FilterChip
            key={c.slug}
            active={category === c.slug}
            onClick={() => setCategory(c.slug)}
          >
            {locale === "ar" ? c.nameAr : c.nameEn}
          </FilterChip>
        ))}
      </div>

      {filtered.length === 0 ? (
        <Reveal className="mt-16 flex flex-col items-center gap-4 text-center">
          <WoodPlaceholder slug="no-results" name="؟" className="h-36 w-36 opacity-70" />
          <p className="text-xl">{t.products.empty}</p>
          <p className="max-w-sm text-sm text-ink-soft">{t.products.emptyHint}</p>
          <Link
            href="/#custom-order"
            className="press mt-1 bg-clay px-6 py-2.5 text-sm font-bold text-paper"
          >
            {t.products.emptyCta}
          </Link>
        </Reveal>
      ) : (
        <ul className="mt-8 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((p, i) => (
            <Reveal key={p.id} as="li" delay={(i % 4) * 0.06} y={10}>
              <ProductCard product={p} priority={i < 4} />
            </Reveal>
          ))}
        </ul>
      )}
    </div>
  );
}

function FilterChip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      aria-pressed={active}
      className={`press border px-4 py-1.5 text-sm transition-colors ${
        active
          ? "border-clay bg-clay text-paper"
          : "border-burnt/25 bg-paper text-burnt hover:border-clay hover:text-clay"
      }`}
    >
      {children}
    </button>
  );
}
