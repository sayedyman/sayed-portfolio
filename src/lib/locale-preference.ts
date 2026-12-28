// The locale Sayed explicitly chose with the language switch, remembered
// in localStorage (28 Dec 2026). The switch itself uses router.replace,
// so only the CURRENT history entry changes language; earlier entries
// keep the old locale's URL, and pressing Back used to resurrect the old
// language. The transition provider listens for popstate and rewrites a
// restored entry to this preferred locale, so Back/Forward keep the
// language he chose and it only changes when he switches it himself.
//
// localStorage, not a cookie: routing.ts deliberately disables the
// NEXT_LOCALE cookie (no locale detection, English is the default for
// everyone else, SEO canonicals untouched). This preference is only ever
// written on an explicit switch and only ever read on popstate, so a
// first visit or a shared link still renders exactly the URL's locale.

export type PreferredLocale = "ar" | "en";

const STORAGE_KEY = "preferred-locale";

export function getPreferredLocale(): PreferredLocale | null {
  try {
    const value = window.localStorage.getItem(STORAGE_KEY);
    return value === "ar" || value === "en" ? value : null;
  } catch {
    return null;
  }
}

export function setPreferredLocale(locale: PreferredLocale) {
  try {
    window.localStorage.setItem(STORAGE_KEY, locale);
  } catch {
    // Private mode / storage disabled: back navigation just behaves as
    // before, nothing breaks.
  }
}

// Locale a pathname belongs to: Arabic lives under /ar, English (the
// default, localePrefix "as-needed") has no prefix.
export function localeOfPath(pathname: string): PreferredLocale {
  return pathname === "/ar" || pathname.startsWith("/ar/") ? "ar" : "en";
}

// Same page in the given locale, canonical form (no /en prefix).
export function pathInLocale(
  pathname: string,
  locale: PreferredLocale,
): string {
  const bare =
    pathname === "/ar"
      ? "/"
      : pathname.startsWith("/ar/")
        ? pathname.slice(3)
        : pathname;
  if (locale === "en") return bare;
  return bare === "/" ? "/ar" : `/ar${bare}`;
}
