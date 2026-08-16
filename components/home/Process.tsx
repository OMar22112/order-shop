"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useSpring } from "framer-motion";
import { useLocale } from "../LocaleProvider";
import Reveal from "../Reveal";
import { IconBurnPen, IconCheck, IconWoodSlice } from "../icons";

function IconFlame({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M12.2 2.8c1.4 2.5 3.4 4.5 5 6.7 1.7 2.4 1.9 5.2.4 7.7-1.5 2.6-4 3.9-6.9 3.6-2.8-.3-5-2-5.9-4.7-.9-2.7-.1-5.2 1.7-7.4.9 1 1.5 2 1.8 3.2 1.7-2.7 2.6-5.7 2-9.1Z" />
      <path d="M12 20.7c-1.9-.4-3-1.6-3.2-3.4" />
    </svg>
  );
}

/**
 * Four steps laid horizontally on desktop, with a hand-drawn line that
 * draws itself as the section scrolls into view.
 */
export default function Process() {
  const { t } = useLocale();
  const reduced = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 0.85", "end 0.55"],
  });
  const pathLength = useSpring(scrollYProgress, { stiffness: 60, damping: 20 });

  const icons = [IconWoodSlice, IconBurnPen, IconFlame, IconCheck];

  return (
    <section ref={ref} className="wood-band relative py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <Reveal>
          <p className="mb-2 text-sm font-semibold uppercase tracking-[0.3em] text-brass">
            {t.process.kicker}
          </p>
          <h2 className="max-w-2xl text-3xl text-paper sm:text-4xl lg:text-5xl">
            {t.process.title}
          </h2>
        </Reveal>

        <div className="relative mt-14">
          {/* the burning line — wobbly, hand-drawn, draws on scroll */}
          <svg
            viewBox="0 0 1000 60"
            preserveAspectRatio="none"
            className="absolute inset-x-0 top-7 hidden h-14 w-full md:block rtl:-scale-x-100"
            aria-hidden="true"
          >
            <motion.path
              d="M10 30 C 120 8, 200 52, 330 30 S 560 10, 660 34 S 880 50, 990 24"
              fill="none"
              stroke="var(--color-brass)"
              strokeWidth="1.6"
              strokeDasharray="0.01 0"
              style={{ pathLength: reduced ? 1 : pathLength }}
            />
          </svg>

          <ol className="relative grid gap-10 md:grid-cols-4 md:gap-6">
            {t.process.steps.map((step, i) => {
              const Icon = icons[i];
              return (
                <Reveal key={step.title} as="li" delay={i * 0.12} className="md:text-center">
                  <div className="flex items-center gap-4 md:flex-col md:gap-5">
                    <span className="relative flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-brass/50 bg-burnt-deep text-brass">
                      <Icon className="h-7 w-7" />
                      <span className="absolute -top-1.5 -end-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-brass text-[11px] font-bold text-burnt-deep">
                        {i + 1}
                      </span>
                    </span>
                    <div>
                      <h3 className="text-lg text-paper">{step.title}</h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-paper/65">{step.text}</p>
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
