import { MetadataRoute } from 'next';
import { groq } from 'next-sanity';
import { CACHE_TAGS } from '@/lib/sanity/cache-tags';
import { safeSanityFetch } from '@/lib/sanity/fetch';
import { mockAllArticles } from '@/lib/sanity/mocks';
import { localizedUrl } from '@/config/site';

// One sitemap entry per locale for a route, each carrying the full alternates
// block (FE-04): crawlers see both the English and the Arabic URL, and each
// entry links them with hreflang en / ar / x-default (English).
function localizedEntries(
  path: string,
  lastModified: Date,
  changeFrequency: 'monthly' | 'weekly' | 'yearly',
  priority: number,
): MetadataRoute.Sitemap {
  const alternates = {
    languages: {
      en: localizedUrl('en', path),
      ar: localizedUrl('ar', path),
      'x-default': localizedUrl('en', path),
    },
  };
  return [
    { url: localizedUrl('en', path), lastModified, changeFrequency, priority, alternates },
    { url: localizedUrl('ar', path), lastModified, changeFrequency, priority, alternates },
  ];
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const articlesQuery = groq`*[_type == "article" && !(_id in path("drafts.**")) && status != "archived" && defined(slug.current)] { "slug": slug.current, _updatedAt }`;

  const articles = await safeSanityFetch<Array<{ slug: string; _updatedAt?: string }>>(
    articlesQuery,
    {},
    { next: { tags: [CACHE_TAGS.ARTICLE] } },
    () =>
      mockAllArticles
        .filter((a) => Boolean(a.slug?.current))
        .map((a) => ({ slug: a.slug.current, _updatedAt: a._updatedAt || a.publishedAt }))
  );

  const articleUrls = (articles || [])
    .filter((article) => Boolean(article?.slug))
    .flatMap((article) =>
      localizedEntries(
        `/articles/${article.slug}`,
        article._updatedAt ? new Date(article._updatedAt) : new Date(),
        'monthly',
        0.7,
      )
    );

  const staticUrls = [
    ...localizedEntries('/', new Date(), 'monthly', 1),
    ...localizedEntries('/about', new Date(), 'monthly', 0.9),
    ...localizedEntries('/projects', new Date(), 'weekly', 0.9),
    ...localizedEntries('/articles', new Date(), 'weekly', 0.9),
    ...localizedEntries('/certificates', new Date(), 'monthly', 0.8),
    ...localizedEntries('/contact', new Date(), 'yearly', 0.8),
  ];

  return [...staticUrls, ...articleUrls];
}
