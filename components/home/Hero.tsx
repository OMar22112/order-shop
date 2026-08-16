"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useLocale } from "../LocaleProvider";

/**
 * Full-bleed hero over the real market-stall photo. The brand name does a
 * one-time "burn-in": brass strokes draw like a wood-burning pen tracing the
 * letters, then the fill settles in. Repeat visits (same session) skip it.
 */
export default function Hero() {
  const { t } = useLocale();
  const reduced = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", reduced ? "0%" : "18%"]);

  const [burned] = useState<boolean>(() => {
    if (typeof window === "undefined") return true;
    if (window.sessionStorage.getItem("naqsh-burned")) return true;
    window.sessionStorage.setItem("naqsh-burned", "1");
    return false;
  });
  const skipBurn = burned || !!reduced;

  return (
    <section ref={ref} className="relative flex min-h-[92svh] items-end overflow-hidden">
      <motion.div style={{ y }} className="absolute inset-0" aria-hidden="true">
        <Image
          src="/media/market-stall-keychains.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
          className="scale-110 object-cover object-[50%_62%]"
        />
      </motion.div>
      <div
        className="absolute inset-0 bg-gradient-to-t from-burnt-deep/85 via-burnt-deep/35 to-burnt-deep/10"
        aria-hidden="true"
      />

      <div className="relative mx-auto w-full max-w-6xl px-4 pb-20 pt-40 sm:px-6">
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: skipBurn ? 0.1 : 1.4, duration: 0.7 }}
          className="mb-4 text-sm font-semibold uppercase tracking-[0.3em] text-brass"
        >
          {t.hero.kicker}
        </motion.p>

        <h1 className="max-w-3xl text-paper">
          <BurnInTitle skip={skipBurn} line1={t.hero.title} line2={t.hero.titleLine2} />
        </h1>

        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: skipBurn ? 0.25 : 1.8, duration: 0.7 }}
          className="mt-5 max-w-xl text-base leading-relaxed text-paper/85 sm:text-lg"
        >
          {t.hero.subtitle}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: skipBurn ? 0.4 : 2.1, duration: 0.7 }}
          className="mt-8 flex flex-wrap gap-3"
        >
          <Link
            href="/products"
            className="press bg-clay px-7 py-3.5 text-sm font-bold text-paper hover:bg-clay-deep"
          >
            {t.hero.ctaShop}
          </Link>
          <Link
            href="/#custom-order"
            className="press border border-paper/60 px-7 py-3.5 text-sm font-bold text-paper hover:border-brass hover:text-brass"
          >
            {t.hero.ctaCustom}
          </Link>
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: skipBurn ? 1 : 2.6, duration: 1 }}
        className="absolute bottom-5 start-1/2 flex -translate-x-1/2 flex-col items-center gap-1.5 text-paper/70 rtl:translate-x-1/2"
        aria-hidden="true"
      >
        <span className="text-[11px] tracking-[0.25em]">{t.hero.scrollCue}</span>
        <motion.span
          animate={reduced ? {} : { y: [0, 7, 0] }}
          transition={{ repeat: Infinity, duration: 1.8, ease: "easeInOut" }}
          className="block h-8 w-px bg-gradient-to-b from-brass to-transparent"
        />
      </motion.div>
    </section>
  );
}

function BurnInTitle({ skip, line1, line2 }: { skip: boolean; line1: string; line2: string }) {
  if (skip) {
    return (
      <span className="block text-[44px] leading-[1.15] sm:text-[64px] lg:text-[84px]">
        {line1}
        <span className="block text-brass">{line2}</span>
      </span>
    );
  }
  return (
    <span className="block text-[44px] leading-[1.15] sm:text-[64px] lg:text-[84px]">
      <motion.span
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1.6, ease: "easeOut" }}
        className="block"
        style={{
          WebkitTextStroke: "1px var(--color-brass)",
        }}
      >
        <motion.span
          initial={{ color: "rgba(247,240,227,0)", textShadow: "0 0 18px rgba(201,162,39,0.9)" }}
          animate={{ color: "rgba(247,240,227,1)", textShadow: "0 0 0px rgba(201,162,39,0)" }}
          transition={{ delay: 0.7, duration: 1.1 }}
        >
          {line1}
        </motion.span>
      </motion.span>
      <motion.span
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5, duration: 1.4 }}
        className="block"
      >
        <motion.span
          initial={{ color: "rgba(201,162,39,0)", textShadow: "0 0 18px rgba(201,162,39,0.9)" }}
          animate={{ color: "rgba(201,162,39,1)", textShadow: "0 0 0px rgba(201,162,39,0)" }}
          transition={{ delay: 1.1, duration: 1.1 }}
        >
          {line2}
        </motion.span>
      </motion.span>
    </span>
  );
}
