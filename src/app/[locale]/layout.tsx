import type { Metadata } from "next";
import { Inter, Alexandria, IBM_Plex_Sans_Arabic, Changa } from "next/font/google";
import { NextIntlClientProvider, hasLocale } from "next-intl";
import { getMessages, getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { cookies } from "next/headers";
import { routing } from "@/i18n/routing";
import { ThemeProvider } from "@/components/ThemeProvider";
import { ThemeCookieSync } from "@/components/ThemeCookieSync";
import { LocaleTransitionEnd } from "@/components/LocaleTransitionEnd";
import { SITE_URL } from "@/config/site";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";

// Latin faces are unchanged. Arabic faces follow Sayed's pick (7 Dec 2026):
// Alexandria for display type, IBM Plex Sans Arabic for body copy.
const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
});

const alexandria = Alexandria({
  variable: "--font-arabic-display",
  subsets: ["arabic"],
  weight: ["400", "600", "700", "800"],
});

const plexArabic = IBM_Plex_Sans_Arabic({
  variable: "--font-arabic-sans",
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
});

// Changa (ExtraBold) is the wide Arabic display face for the hero headline
// ONLY (Sayed, 8 Dec 2026): the Arabic headline words are much narrower
// than the English ones, so Alexandria left the hero looking sparse. Changa
// is loaded at 700 + 800 (it tops out at 800; the yellow line's font-black
// 900 renders at 800). It is scoped to the hero h1 via .hero-headline in
// globals.css — no other Arabic text uses it.
const changa = Changa({
  variable: "--font-arabic-hero",
  subsets: ["arabic"],
  weight: ["700", "800"],
});

export const dynamicParams = false;

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();

  const t = await getTranslations({ locale, namespace: "meta" });
  const isArabic = locale === "ar";
  const canonicalPath = isArabic ? "/ar" : "/";

  return {
    metadataBase: new URL(SITE_URL),
    alternates: {
      canonical: canonicalPath,
      languages: {
        en: "/",
        ar: "/ar",
        "x-default": "/",
      },
    },
    title: {
      default: t("title"),
      template: t("titleTemplate"),
    },
    description: t("description"),
    keywords: [
      "UI/UX Designer",
      "Product Designer",
      "UX Portfolio",
      "UI Design",
      "Case Studies",
      "UX Articles",
      "SaaS Design",
      "Web Design",
      "Sayed Elghanam",
      "Sayed Ayman Elghanam",
    ],
    authors: [{ name: "Sayed Ayman Elghanam", url: SITE_URL }],
    creator: "Sayed Ayman Elghanam",
    openGraph: {
      type: "website",
      locale: isArabic ? "ar_AR" : "en_US",
      url: `${SITE_URL}${canonicalPath}`,
      title: t("title"),
      description: t("description"),
      siteName: "Sayed Elghanam Portfolio",
      images: [
        {
          url: "/og-image.png",
          width: 1200,
          height: 630,
          alt: t("ogImageAlt"),
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: t("title"),
      description: t("description"),
      images: ["/og-image.png"],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-video-preview": -1,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
    icons: {
      icon: [
        { url: "/favicon.png", type: "image/png" },
        { url: "/favicon.ico", sizes: "any" },
      ],
      apple: "/favicon.png",
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}>) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const messages = await getMessages();

  // Theme cookie (written by ThemeCookieSync): if the resolved theme is
  // dark, render "dark" on <html> ourselves so a locale re-render can
  // never wipe it. Missing or "light" cookie: next-themes handles first
  // load. Note: reading cookies() makes this layout dynamic (per-request
  // render instead of static prerender) — the price of a flash-free switch.
  const themeCookie = (await cookies()).get("theme")?.value;
  const themeClass = themeCookie === "dark" ? " dark" : "";

  return (
    <html
      lang={locale}
      dir={locale === "ar" ? "rtl" : "ltr"}
      className={`${inter.variable} ${alexandria.variable} ${plexArabic.variable} ${changa.variable} antialiased${themeClass}`}
      suppressHydrationWarning
    >
      <head />
      <body className="min-h-dvh selection:bg-primary selection:text-primary-foreground">
        <NextIntlClientProvider messages={messages}>
          <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
            <ThemeCookieSync />
            <LocaleTransitionEnd />
            {children}
          </ThemeProvider>
          <Analytics />
          <SpeedInsights />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
