"use client";

import Image from "next/image";
import { useLocale } from "../LocaleProvider";
import Reveal from "../Reveal";
import { IconBurnPen, IconPalm, IconWoodSlice } from "../icons";

const POINT_ICONS = [IconBurnPen, IconPalm, IconWoodSlice];

export default function Story() {
  const { t } = useLocale();
  return (
    <section className="mx-auto max-w-6xl px-4 pb-16 pt-40 sm:px-6 sm:pb-20 sm:pt-60">
      <div className="grid items-center gap-10 md:grid-cols-2 lg:gap-16">
        {/* workshop photo — the ad video lives in the hero now */}
        <Reveal className="order-first">
          <figure className="mx-auto w-full max-w-[560px]">
            <div className="relative aspect-square overflow-hidden rounded-xl shadow-lift ring-1 ring-burnt/10">
              <Image
                src="/media/showcase-coffee-mug.jpg"
                alt={t.story.photoCaption}
                fill
                sizes="(min-width: 768px) 560px, 100vw"
                className="object-cover"
              />
            </div>
            <figcaption className="mt-3 text-center text-sm text-ink-soft">
              {t.story.photoCaption}
            </figcaption>
          </figure>
        </Reveal>

        <div className="md:order-first">
          <Reveal>
            <p className="mb-2 text-sm font-semibold uppercase tracking-[0.3em] text-clay">
              {t.story.kicker}
            </p>
            <h2 className="text-3xl leading-snug sm:text-4xl lg:text-[44px]">{t.story.title}</h2>
          </Reveal>
          <Reveal delay={0.12}>
            <p className="mt-6 leading-relaxed text-ink-soft">{t.story.p1}</p>
            <p className="mt-4 leading-relaxed text-ink-soft">{t.story.p2}</p>
          </Reveal>

          <Reveal delay={0.2}>
            <ul className="mt-8 grid gap-4 border-t border-burnt/10 pt-8 sm:grid-cols-3">
              {t.story.points.map((point, i) => {
                const Icon = POINT_ICONS[i] ?? IconWoodSlice;
                return (
                  <li key={point.title} className="flex gap-3 sm:flex-col">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-sand text-clay">
                      <Icon className="h-6 w-6" />
                    </span>
                    <div>
                      <h3 className="text-sm font-bold">{point.title}</h3>
                      <p className="mt-1 text-sm leading-snug text-ink-soft">{point.text}</p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
