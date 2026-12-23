import type { Metadata } from 'next';
import { localizedPath, localizedUrl, openGraphLocale } from '@/config/site';

/**
 * Complete metadata for a stories page (listing, novel, chapter).
 *
 * The canonical and hreflang alternates are explicit on purpose: without
 * them the page inherits the locale layout's canonical, which points at
 * the home page, so search engines can treat the novel as a copy of the
 * home page instead of its own document.
 *
 * The openGraph/twitter blocks are complete for the same reason as in
 * ../seo.ts: a child openGraph object replaces the layout's wholesale.
 * The plain-string title still goes through the layout title template.
 */
export function storyPageMetadata({
  locale,
  path,
  title,
  description,
  image,
  type = 'website',
}: {
  locale: string;
  path: string;
  title: string;
  description: string;
  image?: string;
  type?: 'website' | 'book' | 'article';
}): Metadata {
  const url = localizedUrl(locale, path);
  const ogImage = image || '/og-image.png';
  return {
    title,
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
      type,
      locale: openGraphLocale(locale),
      url,
      title,
      description,
      siteName: 'Sayed Elghanam Portfolio',
      images: [{ url: ogImage }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [ogImage],
    },
  };
}
