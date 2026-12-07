import { getRequestConfig } from 'next-intl/server';
import { hasLocale } from 'next-intl';
import { routing } from './routing';

// Static message catalogs: the locale is resolved against this allowlist,
// never from a dynamic import path built from the raw segment value.
import en from './messages/en.json';
import ar from './messages/ar.json';

const messages = { en, ar } as const;

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale = hasLocale(routing.locales, requested)
    ? requested
    : routing.defaultLocale;

  return {
    locale,
    messages: messages[locale],
    // Dates on the site (article publish dates) render in Cairo time.
    timeZone: 'Africa/Cairo',
  };
});
