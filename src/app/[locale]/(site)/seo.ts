import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { localizedPath, localizedUrl, openGraphLocale } from '@/config/site';

/**
 * Per-locale metadata for a static (site) page (FE-04).
 *
 * Title/description come from the page namespace's `metaTitle` /
 * `metaDescription` dictionary keys; the English values are identical to
 * main's static metadata. The title is absolute so the layout's
 * "%s | Sayed Elghanam" template is not applied a second time.
 *
 * A namespace may define `ogDescription`, used for openGraph.description
 * and twitter.description instead of `metaDescription` (FE-05): the about
 * page needs it because main serves distinct OG/Twitter descriptions there
 * ("UI/UX Designer") from its plain description ("UI/UX & Product
 * Designer"). Namespaces without the key fall back to `metaDescription`.
 *
 * The openGraph/twitter blocks are complete on purpose: a child openGraph
 * object replaces the layout's wholesale, so locale, type, siteName and the
 * image alt must be supplied here or they disappear from the page.
 */
export async function localizedPageMetadata(
  locale: string,
  namespace: string,
  path: string,
): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace });
  const meta = await getTranslations({ locale, namespace: 'meta' });
  const title = t('metaTitle');
  const description = t('metaDescription');
  const ogDescription = t.has('ogDescription')
    ? t('ogDescription')
    : description;
  const url = localizedUrl(locale, path);
  return {
    title: { absolute: title },
    description,
    alternates: {
      canonical: localizedPath(locale, path),
      languages: {
        en: localizedPath('en', path),
        ar: localizedPath('ar', path),
        'x-default': localizedPath('en', path),
      },
    },
    openGraph: {
      type: 'website',
      locale: openGraphLocale(locale),
      url,
      title,
      description: ogDescription,
      siteName: 'Sayed Elghanam Portfolio',
      images: [{ url: '/og-image.png', width: 1200, height: 630, alt: meta('ogImageAlt') }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description: ogDescription,
      images: ['/og-image.png'],
    },
  };
}
