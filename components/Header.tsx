"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { useLocale } from "./LocaleProvider";
import { useCart } from "@/store/cart";
import BrandMark from "./BrandMark";
import { IconCart, IconClose, IconGlobe, IconMenu } from "./icons";

/**
 * Floating pill navigation: a white rounded-full bar detached from the top of
 * the viewport, holding the brand, links, language switcher, cart, and one
 * solid CTA. The mobile menu drops down as a rounded card under the pill.
 */
export default function Header() {
  const { t, switchLocale } = useLocale();
  const openDrawer = useCart((s) => s.openDrawer);
  const items = useCart((s) => s.items);
  const [mounted, setMounted] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => setMounted(true), []);
  useEffect(() => setMenuOpen(false), [pathname]);

  const count = mounted ? items.reduce((n, i) => n + i.quantity, 0) : 0;

  const links = [
    { href: "/", label: t.nav.home },
    { href: "/products", label: t.nav.products },
  ];

  return (
    <header className="fixed inset-x-0 top-0 z-40 px-2 pt-3 sm:px-3">
      <div className="relative mx-auto max-w-6xl">
        <div className="flex items-center justify-between gap-2 rounded-full bg-white px-3 py-2 shadow-md ring-1 ring-burnt/10 sm:px-5">
          <Link href="/" className="shrink-0" aria-label={t.brand.name}>
            <BrandMark className="h-11 w-auto sm:h-12" />
          </Link>

          <nav aria-label="Main" className="hidden items-center gap-7 md:flex">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className={`text-sm font-semibold tracking-wide transition-colors hover:text-clay ${
                  pathname === l.href ? "text-clay" : "text-burnt"
                }`}
              >
                {l.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-1 sm:gap-2">
            <button
              onClick={switchLocale}
              className="press flex items-center gap-1.5 rounded-full px-2 py-2 text-sm hover:text-clay"
              aria-label={t.nav.switchLocale}
            >
              <IconGlobe className="h-5 w-5" />
              <span className="hidden sm:inline">{t.nav.switchLocale}</span>
              <span className="sm:hidden">{t.nav.switchLocaleShort}</span>
            </button>

            <button
              id="cart-target"
              onClick={openDrawer}
              className="press relative rounded-full p-2 hover:text-clay"
              aria-label={`${t.nav.cart}${count ? ` (${count})` : ""}`}
            >
              <IconCart className="h-6 w-6" />
              <AnimatePresence>
                {count > 0 && (
                  <motion.span
                    key={count}
                    initial={{ scale: 0.4 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                    transition={{ type: "spring", stiffness: 500, damping: 18 }}
                    className="absolute -top-0.5 -end-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-clay px-1 text-[11px] font-bold text-white"
                  >
                    {count}
                  </motion.span>
                )}
              </AnimatePresence>
            </button>

            <Link
              href="/#custom-order"
              className="press hidden rounded-full bg-clay px-5 py-2.5 text-sm font-bold text-white hover:bg-clay-deep md:inline-block"
            >
              {t.nav.custom}
            </Link>

            <button
              onClick={() => setMenuOpen((v) => !v)}
              className="press rounded-full p-2 hover:text-clay md:hidden"
              aria-label={menuOpen ? t.nav.close : t.nav.menu}
              aria-expanded={menuOpen}
            >
              {menuOpen ? <IconClose className="h-6 w-6" /> : <IconMenu className="h-6 w-6" />}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {menuOpen && (
            <motion.nav
              aria-label="Mobile"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="absolute inset-x-0 top-full z-40 mt-2 overflow-hidden rounded-2xl bg-white p-2 shadow-md ring-1 ring-burnt/10 md:hidden"
            >
              <div className="flex flex-col gap-1">
                {[...links, { href: "/#custom-order", label: t.nav.custom }].map((l) => (
                  <Link
                    key={l.href}
                    href={l.href}
                    className="rounded-xl px-4 py-3 text-sm font-semibold hover:bg-sand"
                    onClick={() => setMenuOpen(false)}
                  >
                    {l.label}
                  </Link>
                ))}
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}
