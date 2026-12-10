export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://sayedportfolio.online';

/**
 * Path of a (site) route in the given locale: '/about' in 'en' is '/about',
 * in 'ar' is '/ar/about'. The site root is '/' in 'en' and '/ar' in 'ar'.
 * Pure string helpers (FE-04), safe to import from client components.
 */
export function localizedPath(locale: string, path: string): string {
  return locale === 'ar' ? `/ar${path === '/' ? '' : path}` : path;
}

/** Absolute URL of a (site) route in the given locale. The site root stays
 * the bare domain (no trailing slash), matching the served canonical. */
export function localizedUrl(locale: string, path: string): string {
  const p = localizedPath(locale, path);
  return p === '/' ? SITE_URL : `${SITE_URL}${p}`;
}

/** Open Graph locale tag for a site locale. */
export function openGraphLocale(locale: string): 'en_US' | 'ar_AR' {
  return locale === 'ar' ? 'ar_AR' : 'en_US';
}

export const siteConfig = {
  url: SITE_URL,
  resumeUrl: "https://drive.google.com/file/d/1M4NrRNXvgCLXybWFLb_fKkN5HV5KT20A/view?usp=sharing",
};
