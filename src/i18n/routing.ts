import { defineRouting } from 'next-intl/routing';

export const routing = defineRouting({
  locales: ['en', 'ar'],
  defaultLocale: 'en',
  // English keeps the current URLs (no prefix); Arabic lives under /ar.
  localePrefix: 'as-needed',
  // No locale detection: English is always the default, no NEXT_LOCALE cookie.
  localeDetection: false,
  // The middleware still writes a NEXT_LOCALE cookie on prefixed routes when
  // the browser's Accept-Language differs; disable the cookie entirely so no
  // locale cookie is ever set (the plan's "no cookie" rule). The cookie is
  // never read for detection either way.
  localeCookie: false,
});
