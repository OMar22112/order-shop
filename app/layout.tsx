import type { Metadata } from "next";
import { cookies } from "next/headers";
import { Fraunces, Inter, Alexandria, IBM_Plex_Sans_Arabic } from "next/font/google";
import { dictionaries, dirOf, DEFAULT_LOCALE, LOCALE_COOKIE } from "@/lib/i18n";
import type { Locale } from "@/lib/types";
import { LocaleProvider } from "@/components/LocaleProvider";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import CartDrawer from "@/components/CartDrawer";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
});
const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});
const alexandria = Alexandria({
  subsets: ["arabic"],
  variable: "--font-alexandria",
  display: "swap",
});
const plexArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic"],
  weight: ["400", "500", "700"],
  variable: "--font-plex-arabic",
  display: "swap",
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "نقش سيوة | Naqsh Siwa — Hand-engraved wood from Siwa Oasis",
    template: "%s | نقش سيوة Naqsh Siwa",
  },
  description:
    "قطع خشبية محفورة يدويًا في واحة سيوة: ميداليات، قواعد أكواب، ولوحات بالحافة الحية. Hand-engraved wooden keychains, coasters, and live-edge signs from Siwa Oasis, Egypt.",
  openGraph: {
    type: "website",
    siteName: "Naqsh Siwa نقش سيوة",
    images: [{ url: "/media/hero-showcase.jpg", width: 2400, height: 2255 }],
  },
};

async function getLocale(): Promise<Locale> {
  const store = await cookies();
  const v = store.get(LOCALE_COOKIE)?.value;
  return v === "en" ? "en" : DEFAULT_LOCALE;
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const locale = await getLocale();
  const t = dictionaries[locale];

  const orgJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Naqsh Siwa نقش سيوة",
    url: SITE_URL,
    logo: `${SITE_URL}/media/market-stall-keychains.jpg`,
    address: {
      "@type": "PostalAddress",
      addressLocality: "Siwa Oasis",
      addressRegion: "Matrouh",
      addressCountry: "EG",
    },
    sameAs: [
      process.env.NEXT_PUBLIC_INSTAGRAM_URL,
      process.env.NEXT_PUBLIC_FACEBOOK_URL,
    ].filter(Boolean),
  };

  return (
    <html
      lang={locale}
      dir={dirOf(locale)}
      className={`${fraunces.variable} ${inter.variable} ${alexandria.variable} ${plexArabic.variable}`}
    >
      <body className="min-h-screen antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
        />
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-clay focus:px-4 focus:py-2 focus:text-paper"
        >
          {t.common.skipToContent}
        </a>
        <LocaleProvider locale={locale}>
          <Header />
          <main id="main">{children}</main>
          <Footer />
          <CartDrawer />
        </LocaleProvider>
      </body>
    </html>
  );
}
