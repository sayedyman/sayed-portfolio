import { MetadataRoute } from 'next';
import { groq } from 'next-sanity';
import { CACHE_TAGS } from '@/lib/sanity/cache-tags';
import { safeSanityFetch } from '@/lib/sanity/fetch';
import { mockAllArticles } from '@/lib/sanity/mocks';
import { localizedUrl } from '@/config/site';

// sitemap.ts is cached by default (generated once at build), so a chapter
// flipped to Available in Sanity never entered the sitemap until the next
// deploy. Regenerate every minute so a scheduled chapter enters on its release date; the Sanity webhook also revalidates
// /sitemap.xml on story/article changes for an immediate refresh.
export const revalidate = 60;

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

  // Stories: the listing, every published novel, and only effectively
  // available chapters — status Available, or Coming soon whose
  // scheduled releaseAt has passed. Locked chapters stay out.
  // lastmod is the later of _updatedAt and releaseAt so a scheduled
  // publish moves the sitemap date with it. No template fallback: with no
  // novels in Sanity (or Sanity unreachable in dev) only the listing
  // URL is added.
  const storiesQuery = groq`*[_type == "story" && !(_id in path("drafts.**")) && defined(slug.current)] {
    "slug": slug.current, _updatedAt, publishedAt,
    "chapters": *[_type == "storyChapter" && !(_id in path("drafts.**")) && story._ref == ^._id && (status == "available" || (defined(releaseAt) && releaseAt <= now()))] | order(number asc) {
      number, _updatedAt, releaseAt
    }
  }`;

  type SitemapStory = {
    slug: string;
    _updatedAt?: string;
    publishedAt?: string;
    chapters?: Array<{ number: number; _updatedAt?: string; releaseAt?: string }>;
  };

  const stories = await safeSanityFetch<SitemapStory[]>(
    storiesQuery,
    {},
    { next: { tags: [CACHE_TAGS.STORY] } },
    () => []
  );

  const storyUrls = (stories || [])
    .filter((story) => Boolean(story?.slug))
    .flatMap((story) => [
      ...localizedEntries(
        `/stories/${story.slug}`,
        story._updatedAt || story.publishedAt
          ? new Date((story._updatedAt || story.publishedAt) as string)
          : new Date(),
        'weekly',
        0.8,
      ),
      ...localizedEntries(
        `/stories/${story.slug}/characters`,
        story._updatedAt || story.publishedAt
          ? new Date((story._updatedAt || story.publishedAt) as string)
          : new Date(),
        'weekly',
        0.7,
      ),
      ...(story.chapters || [])
        .filter((chapter) => Number.isFinite(chapter?.number))
        .flatMap((chapter) =>
          localizedEntries(
            `/stories/${story.slug}/chapter-${chapter.number}`,
            chapter._updatedAt || chapter.releaseAt
              ? new Date(Math.max(
                  chapter._updatedAt ? new Date(chapter._updatedAt).getTime() : 0,
                  chapter.releaseAt ? new Date(chapter.releaseAt).getTime() : 0,
                ))
              : new Date(),
            'monthly',
            0.7,
          )
        ),
    ]);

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
    ...localizedEntries('/stories', new Date(), 'weekly', 0.9),
    ...localizedEntries('/apps', new Date(), 'weekly', 0.9),
    ...localizedEntries('/apps/raff', new Date(), 'monthly', 0.8),
    ...localizedEntries('/certificates', new Date(), 'monthly', 0.8),
    ...localizedEntries('/contact', new Date(), 'yearly', 0.8),
  ];

  return [...staticUrls, ...storyUrls, ...articleUrls];
}
