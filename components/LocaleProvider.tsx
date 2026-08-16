"use client";

import { createContext, useContext, useMemo } from "react";
import { useRouter } from "next/navigation";
import { dictionaries, dirOf, LOCALE_COOKIE, type Dict } from "@/lib/i18n";
import type { Locale } from "@/lib/types";

type LocaleContextValue = {
  locale: Locale;
  dir: "rtl" | "ltr";
  t: Dict;
  switchLocale: () => void;
};

const LocaleContext = createContext<LocaleContextValue | null>(null);

export function LocaleProvider({
  locale,
  children,
}: {
  locale: Locale;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const value = useMemo<LocaleContextValue>(
    () => ({
      locale,
      dir: dirOf(locale),
      t: dictionaries[locale],
      switchLocale: () => {
        const next: Locale = locale === "ar" ? "en" : "ar";
        document.cookie = `${LOCALE_COOKIE}=${next};path=/;max-age=31536000;samesite=lax`;
        router.refresh();
      },
    }),
    [locale, router]
  );
  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useLocale(): LocaleContextValue {
  const ctx = useContext(LocaleContext);
  if (!ctx) throw new Error("useLocale must be used inside <LocaleProvider>");
  return ctx;
}
