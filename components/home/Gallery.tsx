"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useLocale } from "../LocaleProvider";
import Reveal from "../Reveal";
import { MashrabiyaDivider } from "../Mashrabiya";
import { IconClose } from "../icons";

type Shot = { src: string; altAr: string; altEn: string; ratio: string; pos: string; rot: string };

/**
 * Masonry of the few real photos — each appears once full and once as a
 * tight detail crop, so the wall feels rich without repeating itself.
 */
const SHOTS: Shot[] = [
  {
    src: "/media/market-stall-keychains.jpg",
    altAr: "ميداليات خشبية محفورة على طاولة العرض في سيوة",
    altEn: "Engraved wooden keychains on the market table in Siwa",
    ratio: "aspect-[4/5]", pos: "object-[50%_75%]", rot: "rotate-[0.7deg]",
  },
  {
    src: "/media/live-edge-sign-workbench.jpg",
    altAr: "لوحة خشبية بحافة حية على طاولة الورشة أثناء التشطيب",
    altEn: "A live-edge wooden sign on the workbench during finishing",
    ratio: "aspect-[3/4]", pos: "object-[45%_50%]", rot: "-rotate-[0.6deg]",
  },
  {
    src: "/media/siwa-oasis-poster.jpg",
    altAr: "ملصق فني لواحة سيوة وقلعة شالي",
    altEn: "Art poster of Siwa Oasis and Shali Fortress",
    ratio: "aspect-square", pos: "object-[50%_30%]", rot: "rotate-[0.5deg]",
  },
  {
    src: "/media/market-stall-keychains.jpg",
    altAr: "أساور مضفورة ملونة بجانب شرائح الخشب الخام",
    altEn: "Colourful braided bracelets beside raw wood slices",
    ratio: "aspect-[3/4]", pos: "object-[88%_35%]", rot: "-rotate-[0.8deg]",
  },
  {
    src: "/media/live-edge-sign-workbench.jpg",
    altAr: "تفاصيل الحواف المحروقة وحبيبات خشب الأرز",
    altEn: "Detail of scorched edges and cedar grain",
    ratio: "aspect-[4/3]", pos: "object-[70%_75%]", rot: "rotate-[0.4deg]",
  },
  {
    src: "/media/market-stall-keychains.jpg",
    altAr: "سلة شرائح الخشب الخام قبل الحفر",
    altEn: "A basket of raw wood slices before engraving",
    ratio: "aspect-square", pos: "object-[12%_30%]", rot: "-rotate-[0.5deg]",
  },
];

export default function Gallery() {
  const { t, locale } = useLocale();
  const [openIdx, setOpenIdx] = useState<number | null>(null);

  const close = useCallback(() => setOpenIdx(null), []);

  useEffect(() => {
    if (openIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") setOpenIdx((i) => (i === null ? null : (i + 1) % SHOTS.length));
      if (e.key === "ArrowLeft") setOpenIdx((i) => (i === null ? null : (i - 1 + SHOTS.length) % SHOTS.length));
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [openIdx, close]);

  return (
    <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-28">
      <MashrabiyaDivider className="mb-14" />
      <Reveal>
        <p className="mb-2 text-sm font-semibold uppercase tracking-[0.3em] text-clay">
          {t.gallery.kicker}
        </p>
        <h2 className="text-3xl sm:text-4xl lg:text-5xl">{t.gallery.title}</h2>
      </Reveal>

      <div className="mt-10 columns-2 gap-4 md:columns-3">
        {SHOTS.map((shot, i) => {
          const alt = locale === "ar" ? shot.altAr : shot.altEn;
          return (
            <Reveal key={i} delay={(i % 3) * 0.08} className="mb-4 break-inside-avoid">
              <button
                onClick={() => setOpenIdx(i)}
                aria-label={`${t.gallery.viewImage}: ${alt}`}
                className={`group relative block w-full overflow-hidden ${shot.ratio} ${shot.rot}`}
              >
                <Image
                  src={shot.src}
                  alt={alt}
                  fill
                  sizes="(max-width: 768px) 50vw, 33vw"
                  className={`img-zoom object-cover ${shot.pos}`}
                />
                <span className="absolute inset-0 border border-brass/0 transition-colors group-hover:border-brass/70" />
              </button>
            </Reveal>
          );
        })}
      </div>

      <AnimatePresence>
        {openIdx !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            role="dialog"
            aria-modal="true"
            aria-label={locale === "ar" ? SHOTS[openIdx].altAr : SHOTS[openIdx].altEn}
            className="fixed inset-0 z-50 flex items-center justify-center bg-burnt-deep/90 p-4"
            onClick={close}
          >
            <button
              onClick={close}
              aria-label={t.gallery.close}
              className="press absolute top-4 end-4 z-10 p-2 text-paper hover:text-brass"
            >
              <IconClose className="h-7 w-7" />
            </button>
            <motion.div
              initial={{ scale: 0.94, y: 10 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.96 }}
              className="relative h-[82vh] w-full max-w-4xl"
              onClick={(e) => e.stopPropagation()}
            >
              <Image
                src={SHOTS[openIdx].src}
                alt={locale === "ar" ? SHOTS[openIdx].altAr : SHOTS[openIdx].altEn}
                fill
                sizes="100vw"
                className="object-contain"
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
