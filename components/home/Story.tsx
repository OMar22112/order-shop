"use client";

import { useLocale } from "../LocaleProvider";
import Reveal from "../Reveal";
import VideoPlayer from "./VideoPlayer";
import { MashrabiyaMotif } from "../Mashrabiya";

export default function Story() {
  const { t } = useLocale();
  return (
    <section className="relative mx-auto max-w-6xl overflow-hidden px-4 py-20 sm:px-6 sm:py-28">
      <MashrabiyaMotif className="pointer-events-none absolute -top-10 -end-16 h-64 w-64 text-oak/15" />
      <div className="grid items-center gap-12 md:grid-cols-12">
        <div className="md:col-span-6 lg:col-span-5">
          <Reveal>
            <p className="mb-2 text-sm font-semibold uppercase tracking-[0.3em] text-clay">
              {t.story.kicker}
            </p>
            <h2 className="text-3xl leading-snug sm:text-4xl lg:text-5xl">{t.story.title}</h2>
          </Reveal>
          <Reveal delay={0.15}>
            <p className="mt-6 leading-relaxed text-ink-soft">{t.story.p1}</p>
            <p className="mt-4 leading-relaxed text-ink-soft">{t.story.p2}</p>
          </Reveal>
        </div>

        {/* video laid on the bench: offset, slightly rotated, stitched frame */}
        <Reveal delay={0.2} className="md:col-span-6 lg:col-span-7">
          <figure className="relative ms-auto max-w-lg -rotate-1 md:-mt-10 md:me-[-8%] lg:me-[-4%]">
            <div className="stitched bg-paper p-2.5">
              <VideoPlayer />
            </div>
            <figcaption className="mt-3 text-center text-sm text-ink-soft">
              {t.story.videoLabel}
            </figcaption>
          </figure>
        </Reveal>
      </div>
    </section>
  );
}
