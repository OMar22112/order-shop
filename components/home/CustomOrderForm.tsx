"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { useLocale } from "../LocaleProvider";
import Reveal from "../Reveal";
import { IconUpload, IconWhatsApp } from "../icons";

type Status = "idle" | "sending" | "success" | "error" | "rate_limited";

const inputClasses =
  "w-full rounded-lg border border-burnt/15 bg-white px-4 text-sm transition-colors " +
  "placeholder:text-burnt/35 hover:border-burnt/30 focus:border-clay focus:outline-none " +
  "focus:ring-2 focus:ring-clay/25";

export default function CustomOrderForm() {
  const { t } = useLocale();
  const [status, setStatus] = useState<Status>("idle");
  const [fileName, setFileName] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (status === "sending") return;
    setStatus("sending");
    try {
      const fd = new FormData(e.currentTarget);
      const res = await fetch("/api/custom-request", { method: "POST", body: fd });
      if (res.status === 429) {
        setStatus("rate_limited");
        return;
      }
      if (!res.ok) throw new Error(String(res.status));
      setStatus("success");
      formRef.current?.reset();
      setFileName(null);
    } catch {
      setStatus("error");
    }
  };

  const wa = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "";

  return (
    <section id="custom-order" className="scroll-mt-24 border-t border-burnt/10">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 sm:px-6 sm:py-20 md:grid-cols-2 lg:gap-16">
        {/* the Siwa poster, shown whole — it's a designed 1:1 piece, treat it
            like art on a wall, not a dimmed backdrop */}
        <Reveal>
          <div className="relative mx-auto aspect-square w-full max-w-[560px] overflow-hidden rounded-xl shadow-lift ring-1 ring-burnt/10">
            <Image
              src="/media/siwa-oasis-poster.jpg"
              alt=""
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
        </Reveal>

        <Reveal delay={0.12}>
          <p className="mb-2 text-sm font-semibold uppercase tracking-[0.3em] text-clay">
            {t.customCta.kicker}
          </p>
          <h2 className="text-3xl sm:text-4xl lg:text-[44px]">{t.customCta.title}</h2>
          <p className="mt-4 max-w-md leading-relaxed text-ink-soft">{t.customCta.text}</p>

          <form ref={formRef} onSubmit={onSubmit} className="mt-8">
            <div className="grid gap-5">
              {/* honeypot */}
              <input
                type="text"
                name="website"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                className="hidden"
              />
              <div className="grid gap-5 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-2 block text-sm font-semibold">{t.customCta.name}</span>
                  <input
                    name="name"
                    required
                    minLength={2}
                    maxLength={80}
                    className={`h-12 ${inputClasses}`}
                    autoComplete="name"
                  />
                </label>
                <label className="block">
                  <span className="mb-2 block text-sm font-semibold">{t.customCta.phone}</span>
                  <input
                    name="phone"
                    required
                    inputMode="tel"
                    dir="ltr"
                    placeholder="01x xxxx xxxx"
                    className={`h-12 text-start ${inputClasses}`}
                    autoComplete="tel"
                  />
                </label>
              </div>
              <label className="block">
                <span className="mb-2 block text-sm font-semibold">{t.customCta.description}</span>
                <textarea
                  name="description"
                  required
                  minLength={10}
                  maxLength={2000}
                  rows={4}
                  placeholder={t.customCta.descriptionPlaceholder}
                  className={`resize-y py-3 ${inputClasses}`}
                />
              </label>
              <label className="block cursor-pointer">
                <span className="mb-2 block text-sm font-semibold">{t.customCta.reference}</span>
                <span className="flex items-center justify-center gap-2.5 rounded-lg border-2 border-dashed border-burnt/20 bg-sand/60 px-4 py-5 text-sm text-ink-soft transition-colors hover:border-clay hover:text-clay">
                  <IconUpload className="h-5 w-5 shrink-0" />
                  <span className="truncate">{fileName ?? t.customCta.uploadHint}</span>
                </span>
                <input
                  type="file"
                  name="referenceImage"
                  accept="image/jpeg,image/png,image/webp"
                  className="sr-only"
                  onChange={(e) => setFileName(e.target.files?.[0]?.name ?? null)}
                />
              </label>

              <button
                type="submit"
                disabled={status === "sending"}
                className="press h-12 w-full rounded-lg bg-clay text-sm font-bold text-white transition-colors hover:bg-clay-deep disabled:opacity-60"
              >
                {status === "sending" ? t.customCta.submitting : t.customCta.submit}
              </button>

              <div className="flex min-h-6 items-center justify-between gap-3">
                <p aria-live="polite" className="text-sm">
                  {status === "success" && <span className="font-semibold text-palm">{t.customCta.success}</span>}
                  {status === "error" && <span className="font-semibold text-clay">{t.customCta.error}</span>}
                  {status === "rate_limited" && <span className="font-semibold text-clay">{t.customCta.tooMany}</span>}
                </p>
                <a
                  href={`https://wa.me/${wa}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex shrink-0 items-center gap-2 text-sm font-semibold text-palm underline-offset-4 hover:underline"
                >
                  <IconWhatsApp className="h-5 w-5" />
                  {t.footer.whatsapp}
                </a>
              </div>
            </div>
          </form>
        </Reveal>
      </div>
    </section>
  );
}
