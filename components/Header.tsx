"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { useLocale } from "./LocaleProvider";
import { useCart } from "@/store/cart";
import BrandMark from "./BrandMark";
import { IconCart, IconClose, IconGlobe, IconMenu } from "./icons";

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
    { href: "/#custom-order", label: t.nav.custom },
  ];

  return (
    <header className="sticky top-0 z-40 bg-sand/90 backdrop-blur-sm hairline-b">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-2 sm:px-6">
        <Link href="/" className="shrink-0" aria-label={t.brand.name}>
          <BrandMark className="h-14 w-auto sm:h-16" />
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-8 md:flex">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`text-sm tracking-wide transition-colors hover:text-clay ${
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
            className="press flex items-center gap-1.5 rounded-sm px-2 py-2 text-sm hover:text-clay"
            aria-label={t.nav.switchLocale}
          >
            <IconGlobe className="h-5 w-5" />
            <span className="hidden sm:inline">{t.nav.switchLocale}</span>
            <span className="sm:hidden">{t.nav.switchLocaleShort}</span>
          </button>

          <button
            id="cart-target"
            onClick={openDrawer}
            className="press relative rounded-sm p-2 hover:text-clay"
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
                  className="absolute -top-0.5 -end-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-clay px-1 text-[11px] font-bold text-paper"
                >
                  {count}
                </motion.span>
              )}
            </AnimatePresence>
          </button>

          <button
            onClick={() => setMenuOpen((v) => !v)}
            className="press rounded-sm p-2 hover:text-clay md:hidden"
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
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="overflow-hidden md:hidden"
          >
            <div className="flex flex-col gap-1 px-4 pb-4">
              {links.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  className="stitched bg-paper px-4 py-3 text-sm"
                  onClick={() => setMenuOpen(false)}
                >
                  {l.label}
                </Link>
              ))}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
