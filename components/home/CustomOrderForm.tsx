"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { useLocale } from "../LocaleProvider";
import Reveal from "../Reveal";
import { IconUpload, IconWhatsApp } from "../icons";

type Status = "idle" | "sending" | "success" | "error" | "rate_limited";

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
    <section id="custom-order" className="relative scroll-mt-24 overflow-hidden">
      {/* backdrop: warm crop of the Siwa poster, heavily darkened */}
      <div className="absolute inset-0" aria-hidden="true">
        <Image
          src="/media/siwa-oasis-poster.jpg"
          alt=""
          fill
          sizes="100vw"
          className="object-cover object-[50%_80%]"
        />
        <div className="absolute inset-0 bg-burnt-deep/82" />
      </div>

      <div className="relative mx-auto grid max-w-6xl gap-10 px-4 py-20 sm:px-6 sm:py-24 md:grid-cols-2">
        <Reveal>
          <p className="mb-2 text-sm font-semibold uppercase tracking-[0.3em] text-brass">
            {t.customCta.kicker}
          </p>
          <h2 className="text-3xl text-paper sm:text-4xl lg:text-5xl">{t.customCta.title}</h2>
          <p className="mt-5 max-w-md leading-relaxed text-paper/75">{t.customCta.text}</p>
          <a
            href={`https://wa.me/${wa}`}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 inline-flex items-center gap-2 text-brass underline-offset-4 hover:underline"
          >
            <IconWhatsApp className="h-5 w-5" />
            {t.footer.whatsapp}
          </a>
        </Reveal>

        <Reveal delay={0.15}>
          <form
            ref={formRef}
            onSubmit={onSubmit}
            className="stitched bg-paper/95 p-6 sm:p-8"
          >
            <div className="grid gap-4">
              {/* honeypot */}
              <input
                type="text"
                name="website"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                className="hidden"
              />
              <label className="block">
                <span className="mb-1.5 block text-sm font-semibold">{t.customCta.name}</span>
                <input
                  name="name"
                  required
                  minLength={2}
                  maxLength={80}
                  className="hairline w-full bg-sand px-3.5 py-2.5 text-sm"
                  autoComplete="name"
                />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-sm font-semibold">{t.customCta.phone}</span>
                <input
                  name="phone"
                  required
                  inputMode="tel"
                  dir="ltr"
                  placeholder="01x xxxx xxxx"
                  className="hairline w-full bg-sand px-3.5 py-2.5 text-sm text-start"
                  autoComplete="tel"
                />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-sm font-semibold">{t.customCta.description}</span>
                <textarea
                  name="description"
                  required
                  minLength={10}
                  maxLength={2000}
                  rows={4}
                  placeholder={t.customCta.descriptionPlaceholder}
                  className="hairline w-full resize-y bg-sand px-3.5 py-2.5 text-sm"
                />
              </label>
              <label className="block cursor-pointer">
                <span className="mb-1.5 block text-sm font-semibold">{t.customCta.reference}</span>
                <span className="hairline flex items-center gap-2 bg-sand px-3.5 py-2.5 text-sm text-ink-soft">
                  <IconUpload className="h-4.5 w-4.5 shrink-0" />
                  <span className="truncate">{fileName ?? "JPG / PNG / WebP"}</span>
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
                className="press mt-1 bg-clay py-3 text-sm font-bold text-paper hover:bg-clay-deep disabled:opacity-60"
              >
                {status === "sending" ? t.customCta.submitting : t.customCta.submit}
              </button>

              <p aria-live="polite" className="min-h-5 text-sm">
                {status === "success" && <span className="text-palm">{t.customCta.success}</span>}
                {status === "error" && <span className="text-clay">{t.customCta.error}</span>}
                {status === "rate_limited" && <span className="text-clay">{t.customCta.tooMany}</span>}
              </p>
            </div>
          </form>
        </Reveal>
      </div>
    </section>
  );
}
