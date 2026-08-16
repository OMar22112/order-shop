import type { Locale } from "./types";

/** Prices are whole EGP integers. */
export function formatEGP(amount: number, locale: Locale): string {
  if (locale === "ar") {
    return `${amount.toLocaleString("ar-EG", { maximumFractionDigits: 0 })} ج.م`;
  }
  return `EGP ${amount.toLocaleString("en-EG", { maximumFractionDigits: 0 })}`;
}
