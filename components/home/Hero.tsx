"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { useLocale } from "../LocaleProvider";
import { IconMute, IconSound } from "../icons";

/**
 * Full-bleed hero: the showcase photo (full image, blurred-edge cinematic
 * composite) fills the section edge to edge; a centered headline, subline and
 * CTA pair sit over it, and the 1:1 workshop ad video floats below them in a
 * large rounded card that spills past the photo into the next section.
 */
export default function Hero() {
  const { t } = useLocale();
  const reduced = useReducedMotion();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(true);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    if (reduced) {
      v.pause();
    } else {
      v.play().catch(() => undefined);
    }
  }, [reduced]);

  const rise = (delay: number) => ({
    initial: { opacity: 0, y: reduced ? 0 : 18 },
    animate: { opacity: 1, y: 0 },
    transition: { delay, duration: 0.7, ease: "easeOut" as const },
  });

  const toggleMute = () => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = !v.muted;
    setMuted(v.muted);
  };

  return (
    <section data-bleed className="relative">
      {/* backdrop stops at the section edge; the video card below overflows it */}
      <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
        <Image
          src="/media/hero-showcase.jpg"
          alt=""
          fill
          priority
          quality={95}
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-burnt-deep/60 via-burnt-deep/25 to-burnt-deep/45" />
      </div>

      <div className="relative mx-auto flex w-full max-w-6xl flex-col items-center px-5 pt-32 text-center sm:px-8 sm:pt-40">
        <motion.h1 {...rise(0.1)} className="text-white [text-shadow:0_2px_28px_rgba(36,21,9,0.7)]">
          <span className="block text-[32px] leading-[1.24] sm:text-[48px] lg:text-[64px]">
            {t.hero.title}
            <span className="block">{t.hero.titleLine2}</span>
          </span>
        </motion.h1>

        <motion.p
          {...rise(0.25)}
          className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-white/95 [text-shadow:0_1px_16px_rgba(36,21,9,0.8)] sm:text-lg"
        >
          {t.hero.subtitle}
        </motion.p>

        <motion.div {...rise(0.4)} className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <a
            href="#custom-order"
            className="press inline-flex items-center gap-2 rounded-full bg-white px-8 py-3.5 text-base font-bold text-burnt-deep shadow-lift transition-colors hover:bg-sand"
          >
            {t.hero.ctaCustom}
            <svg
              viewBox="0 0 24 24"
              className="h-4 w-4 rtl:-scale-x-100"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              aria-hidden="true"
            >
              <path d="M4 12h15m0 0-6-6m6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </a>
          <a
            href="#gallery"
            className="press inline-flex items-center rounded-full border border-white/45 bg-white/10 px-8 py-3.5 text-base font-bold text-white backdrop-blur-sm transition-colors hover:bg-white/20"
          >
            {t.hero.ctaGallery}
          </a>
        </motion.div>

        <motion.ul
          {...rise(0.55)}
          className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-white/85 [text-shadow:0_1px_10px_rgba(36,21,9,0.8)]"
        >
          {t.hero.trust.map((item) => (
            <li key={item} className="flex items-center gap-1.5">
              <svg
                viewBox="0 0 24 24"
                className="h-4 w-4 text-white"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.6"
                aria-hidden="true"
              >
                <path d="m5 13 4.5 4.5L19 7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              {item}
            </li>
          ))}
        </motion.ul>

        {/* the ad video floats over the seam between the photo and the next section */}
        <motion.div
          {...rise(0.7)}
          className="relative z-10 -mb-20 mt-10 w-full max-w-[660px] sm:-mb-36 sm:mt-14"
        >
          <div className="relative aspect-square overflow-hidden rounded-2xl bg-burnt-deep shadow-[0_36px_90px_-18px_rgba(36,21,9,0.55)] ring-1 ring-white/25">
            <video
              ref={videoRef}
              src="/media/wood-shop-ad-1x1.mp4"
              autoPlay
              muted={muted}
              loop
              playsInline
              preload="metadata"
              className="block h-full w-full object-cover"
              aria-label={t.story.videoLabel}
            />
            <button
              onClick={toggleMute}
              aria-label={muted ? t.story.unmuteVideo : t.story.muteVideo}
              className="press absolute bottom-4 end-4 flex h-11 w-11 items-center justify-center rounded-full bg-burnt-deep/60 text-paper backdrop-blur-sm transition-colors hover:bg-burnt-deep/80"
            >
              {muted ? <IconMute className="h-5 w-5" /> : <IconSound className="h-5 w-5" />}
            </button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
