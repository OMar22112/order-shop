"use client";

import Image from "next/image";
import Link from "next/link";
import { useLocale } from "../LocaleProvider";
import Reveal from "../Reveal";
import { MashrabiyaDivider } from "../Mashrabiya";
import { IconArrow } from "../icons";

export type CategoryTile = {
  slug: string;
  nameAr: string;
  nameEn: string;
  image: string;
};

/**
 * Asymmetric editorial grid: four tiles of unequal size, each a different
 * crop of the few real photos so they never read as repeats.
 */
const TILE_STYLES = [
  { span: "sm:col-span-7 sm:row-span-2", h: "h-64 sm:h-full", pos: "object-[50%_70%]", rot: "sm:rotate-[0.6deg]" },
  { span: "sm:col-span-5", h: "h-52 sm:h-64", pos: "object-[30%_45%]", rot: "sm:-rotate-[0.8deg]" },
  { span: "sm:col-span-5", h: "h-52 sm:h-72", pos: "object-[75%_30%]", rot: "" },
  { span: "sm:col-span-12", h: "h-44 sm:h-56", pos: "object-[50%_22%]", rot: "sm:rotate-[0.4deg]" },
];

export default function Categories({ categories }: { categories: CategoryTile[] }) {
  const { t, locale } = useLocale();
  return (
    <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6 sm:pb-28">
      <MashrabiyaDivider className="mb-14" />
      <Reveal>
        <p className="mb-2 text-sm font-semibold uppercase tracking-[0.3em] text-clay">
          {t.categories.kicker}
        </p>
        <h2 className="text-3xl sm:text-4xl lg:text-5xl">{t.categories.title}</h2>
      </Reveal>

      <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-12 sm:grid-rows-2">
        {categories.slice(0, 4).map((cat, i) => {
          const s = TILE_STYLES[i % TILE_STYLES.length];
          const name = locale === "ar" ? cat.nameAr : cat.nameEn;
          const href = cat.slug === "custom" ? "/#custom-order" : `/products?category=${cat.slug}`;
          return (
            <Reveal key={cat.slug} delay={i * 0.08} className={`${s.span}`}>
              <Link
                href={href}
                className={`group relative block overflow-hidden ${s.h} ${s.rot}`}
              >
                <Image
                  src={cat.image}
                  alt={name}
                  fill
                  sizes="(max-width: 640px) 100vw, 50vw"
                  className={`img-zoom object-cover ${s.pos}`}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-burnt-deep/75 via-transparent to-transparent" />
                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-4 sm:p-5">
                  <span className="text-xl text-paper sm:text-2xl heading">{name}</span>
                  <span className="flex items-center gap-1.5 border-b border-brass/0 pb-0.5 text-sm text-brass transition-all group-hover:border-brass">
                    {t.categories.browse}
                    <IconArrow className="h-4 w-4 rtl:-scale-x-100" />
                  </span>
                </div>
              </Link>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}
