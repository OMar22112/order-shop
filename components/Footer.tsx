"use client";

import Link from "next/link";
import Image from "next/image";
import { useLocale } from "./LocaleProvider";
import BrandMark from "./BrandMark";
import { MashrabiyaBand } from "./Mashrabiya";
import { IconClock, IconFacebook, IconInstagram, IconPin, IconWhatsApp } from "./icons";

export default function Footer() {
  const { t, locale } = useLocale();
  const wa = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "";
  const waHref = `https://wa.me/${wa}`;

  return (
    <footer className="wood-band mt-24">
      {/* photo detail band — tight crop of the workbench shot */}
      <div className="relative h-24 w-full overflow-hidden sm:h-32" aria-hidden="true">
        <Image
          src="/media/live-edge-sign-workbench.jpg"
          alt=""
          fill
          sizes="100vw"
          className="object-cover object-[50%_38%] opacity-90"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-burnt-deep/80" />
      </div>

      <MashrabiyaBand className="h-6 w-full text-brass/70" />

      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-3">
        <div>
          <BrandMark tone="light" className="h-20 w-auto" />
          <p className="mt-3 max-w-xs text-sm leading-relaxed text-paper/70">{t.brand.tagline}</p>
          <p className="mt-4 text-xs text-brass">{t.footer.madeIn}</p>
        </div>

        <div>
          <h2 className="mb-4 text-lg text-brass">{t.footer.contact}</h2>
          <ul className="space-y-3 text-sm text-paper/85">
            <li>
              <a href={waHref} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2.5 hover:text-brass">
                <IconWhatsApp className="h-5 w-5 shrink-0" />
                {t.footer.whatsapp}: <span dir="ltr">0{wa.slice(2)}</span>
              </a>
            </li>
            <li className="flex items-center gap-2.5">
              <IconPin className="h-5 w-5 shrink-0" />
              {t.footer.location}
            </li>
            <li className="flex items-center gap-2.5">
              <IconClock className="h-5 w-5 shrink-0" />
              {t.footer.hours}
            </li>
          </ul>
          <div className="mt-5 flex items-center gap-3">
            <span className="text-xs uppercase tracking-widest text-paper/60">{t.footer.followUs}</span>
            <a
              href={process.env.NEXT_PUBLIC_INSTAGRAM_URL ?? "#"}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              className="press p-1 hover:text-brass"
            >
              <IconInstagram className="h-5 w-5" />
            </a>
            <a
              href={process.env.NEXT_PUBLIC_FACEBOOK_URL ?? "#"}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook"
              className="press p-1 hover:text-brass"
            >
              <IconFacebook className="h-5 w-5" />
            </a>
          </div>
        </div>

        <div>
          <h2 className="mb-4 text-lg text-brass">{t.footer.quickLinks}</h2>
          <ul className="space-y-2.5 text-sm text-paper/85">
            <li><Link href="/products" className="hover:text-brass">{t.nav.products}</Link></li>
            <li><Link href="/#custom-order" className="hover:text-brass">{t.nav.custom}</Link></li>
            <li><Link href="/cart" className="hover:text-brass">{t.nav.cart}</Link></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-paper/10 py-4 text-center text-xs text-paper/50">
        © {new Date().getFullYear()} {t.brand.name} — {t.footer.rights}
      </div>
    </footer>
  );
}
