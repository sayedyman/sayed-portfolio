import { groq } from 'next-sanity'
import { cache } from 'react'
import { client } from '../client'
import { storiesQuote } from '@/data/stories'

// Stories data layer. Sanity is the only source for displayed novels
// (storiesPage singleton, story, storyChapter, storyAuthor); every
// field exists in English and Arabic. With no published novels in
// Sanity — or if Sanity is unreachable — pages show a clean empty
// state. The local template data in src/data is never shown to
// visitors; Sayed adds novels himself from the dashboard.
//
// Featured novel: no manual pin. Score = views + recency boost (full
// for the first days, fading to zero), so new novels get hero time
// before real views decide. Each novel has its own independent views
// counter in Supabase `story_views`, keyed by slug. Boost settings live
// on the storiesPage singleton. With no view data, newest first.

export type Pair = { ar: string; en: string }
export const loc = (pair: Pair, locale: string) => (locale === 'en' ? pair.en : pair.ar)

export interface StoryChapterData {
  number: number
  status: 'available' | 'coming-soon'
  openerImage: string
  pdf?: string
  kicker: Pair
  title: Pair
  teaser: Pair
  body: Pair
  updatedAt?: string
  seo: {
    ar: { title: string; description: string; image?: string }
    en: { title: string; description: string; image?: string }
  }
}

export interface StoryCharacterData {
  status: 'available' | 'coming-soon'
  displayOrder: number
  name: Pair
  shortDescription: Pair
  detailedDescription: Pair
  image: string
}

export interface StoryData {
  slug: string
  cover: string
  status: 'ongoing' | 'completed'
  publishedAt: string
  updatedAt?: string
  genre: Pair
  title: Pair
  subtitle: Pair
  sourceBook: Pair
  blurb: Pair
  blurbFull: Pair
  aboutWork: Pair
  whyNovel: Pair
  quote: { ar: { text: string; author: string }; en: { text: string; author: string } }
  seo: {
    ar: { title: string; description: string; image?: string }
    en: { title: string; description: string; image?: string }
  }
  chapters: StoryChapterData[]
  characters: StoryCharacterData[]
}

export interface StoriesData {
  pageQuote: StoryData['quote']
  featuredBoost: { views: number; fullDays: number; fadeDays: number }
  author: { heading: Pair; body: Pair }
  stories: StoryData[]
  seo: StoryData['seo']
}

const pair = (en: unknown, ar: unknown): Pair => {
  const e = typeof en === 'string' ? en : ''
  const a = typeof ar === 'string' ? ar : ''
  return { en: e || a, ar: a || e }
}

function emptyData(): StoriesData {
  return {
    pageQuote: storiesQuote,
    featuredBoost: { views: 500, fullDays: 14, fadeDays: 30 },
    author: { heading: { ar: '', en: '' }, body: { ar: '', en: '' } },
    stories: [],
    seo: {
      ar: {
        title: 'القصص',
        description: 'روايات عربية مستوحاة من كتب التصميم وتجربة المستخدم.',
      },
      en: {
        title: 'Stories',
        description: 'Arabic novels inspired by design and UX books.',
      },
    },
  }
}

const storiesQuery = groq`{
  "page": *[_type == "storiesPage" && !(_id in path("drafts.**"))][0]{
    quote, quoteAr, quoteAuthor, quoteAuthorAr,
    featuredBoostViews, featuredBoostFullDays, featuredBoostFadeDays,
    seoTitle, seoTitleAr, seoDescription, seoDescriptionAr,
    "seoImage": seoImage.asset->url, "seoImageAr": seoImageAr.asset->url
  },
  "author": *[_type == "storyAuthor" && !(_id in path("drafts.**"))][0]{
    heading, headingAr, body, bodyAr
  },
  "stories": *[_type == "story" && !(_id in path("drafts.**")) && defined(slug.current)]
    | order(displayOrder asc, _createdAt asc) {
    "slug": slug.current,
    title, titleAr, subtitle, subtitleAr, sourceBook, sourceBookAr,
    blurb, blurbAr, blurbFull, blurbFullAr,
    aboutWork, aboutWorkAr, whyNovel, whyNovelAr,
    quote, quoteAr, quoteAuthor, quoteAuthorAr,
    genre, genreAr, status, publishedAt, _createdAt, _updatedAt,
    "cover": cover.asset->url,
    seoTitle, seoTitleAr, seoDescription, seoDescriptionAr,
    "seoImage": seoImage.asset->url, "seoImageAr": seoImageAr.asset->url,
    "chapters": *[_type == "storyChapter" && !(_id in path("drafts.**")) && story._ref == ^._id]
      | order(number asc) {
      number, status, releaseAt, _updatedAt,
      kicker, kickerAr, title, titleAr, teaser, teaserAr,
      seoTitle, seoTitleAr, seoDescription, seoDescriptionAr,
      "seoImage": seoImage.asset->url, "seoImageAr": seoImageAr.asset->url,
      "openerImage": openerImage.asset->url,
      "pdf": select((status == "available" || (defined(releaseAt) && releaseAt <= now())) => pdf.asset->url, null)
      // Coming-soon chapter text never leaves Sanity.
    },
    "characters": *[_type == "storyCharacter" && !(_id in path("drafts.**")) && story._ref == ^._id]
      | order(displayOrder asc, _createdAt asc) {
      status, releaseAt, displayOrder,
      // Coming-soon character identity never leaves Sanity: the site
      // receives only a placeholder card (question mark + coming soon).
      "name": select((status == "available" || (defined(releaseAt) && releaseAt <= now())) => name, null),
      "nameAr": select((status == "available" || (defined(releaseAt) && releaseAt <= now())) => nameAr, null),
      "shortDescription": select((status == "available" || (defined(releaseAt) && releaseAt <= now())) => shortDescription, null),
      "shortDescriptionAr": select((status == "available" || (defined(releaseAt) && releaseAt <= now())) => shortDescriptionAr, null),
      "detailedDescription": select((status == "available" || (defined(releaseAt) && releaseAt <= now())) => detailedDescription, null),
      "detailedDescriptionAr": select((status == "available" || (defined(releaseAt) && releaseAt <= now())) => detailedDescriptionAr, null),
      "image": select((status == "available" || (defined(releaseAt) && releaseAt <= now())) => image.asset->url, null)
    }
  }
}`

type Raw = Record<string, unknown> | null
const str = (v: unknown) => (typeof v === 'string' ? v : '')

// Effective availability: manual Available, or Coming soon whose
// scheduled release date has passed. The GROQ select()s above already
// gate body/techniques/pdf and character identity on the same rule, so
// locked content never leaves Sanity; this only drives what the UI
// treats as open.
const effectiveStatus = (raw: Raw): 'available' | 'coming-soon' => {
  if (raw?.status === 'available') return 'available'
  const releaseAt = str(raw?.releaseAt)
  return releaseAt && new Date(releaseAt).getTime() <= Date.now() ? 'available' : 'coming-soon'
}

function mapSanity(raw: { page: Raw; author: Raw; stories: Raw[] }): StoriesData {
  const fallback = emptyData()
  const stories: StoryData[] = (raw.stories ?? []).map((s) => {
    const chaptersRaw = (s!.chapters as Raw[]) ?? []
    const charactersRaw = (s!.characters as Raw[]) ?? []
    return {
      slug: str(s!.slug),
      cover: str(s!.cover),
      status: s!.status === 'completed' ? 'completed' : 'ongoing',
      publishedAt: str(s!.publishedAt) || str(s!._createdAt) || new Date(0).toISOString(),
      updatedAt: str(s!._updatedAt) || undefined,
      genre: pair(s!.genre, s!.genreAr),
      title: pair(s!.title, s!.titleAr),
      subtitle: pair(s!.subtitle, s!.subtitleAr),
      sourceBook: pair(s!.sourceBook, s!.sourceBookAr),
      blurb: pair(s!.blurb, s!.blurbAr),
      blurbFull: pair(s!.blurbFull, s!.blurbFullAr),
      aboutWork: pair(s!.aboutWork, s!.aboutWorkAr),
      whyNovel: pair(s!.whyNovel, s!.whyNovelAr),
      quote: {
        ar: { text: str(s!.quoteAr) || fallback.pageQuote.ar.text, author: str(s!.quoteAuthorAr) || fallback.pageQuote.ar.author },
        en: { text: str(s!.quote) || fallback.pageQuote.en.text, author: str(s!.quoteAuthor) || fallback.pageQuote.en.author },
      },
      seo: {
        ar: {
          title: str(s!.seoTitleAr) || `${str(s!.titleAr)} | القصص`,
          description: str(s!.seoDescriptionAr) || str(s!.blurbAr),
          image: str(s!.seoImageAr) || str(s!.seoImage) || undefined,
        },
        en: {
          title: str(s!.seoTitle) || `${str(s!.title)} | Stories`,
          description: str(s!.seoDescription) || str(s!.blurb),
          image: str(s!.seoImage) || undefined,
        },
      },
      chapters: chaptersRaw.map((ch) => {
        const join = (body: unknown, tech: unknown) =>
          [str(body), str(tech)].filter(Boolean).join('\n\n')
        return {
          number: Number(ch!.number),
          status: effectiveStatus(ch),
          openerImage: str(ch!.openerImage),
          pdf: str(ch!.pdf) || undefined,
          kicker: pair(ch!.kicker, ch!.kickerAr),
          title: pair(ch!.title, ch!.titleAr),
          teaser: pair(ch!.teaser, ch!.teaserAr),
          body: { en: join(ch!.body, ch!.techniques), ar: join(ch!.bodyAr, ch!.techniquesAr) },
          updatedAt: str(ch!._updatedAt) || undefined,
          seo: {
            ar: {
              title: str(ch!.seoTitleAr) || str(ch!.seoTitle),
              description: str(ch!.seoDescriptionAr) || str(ch!.seoDescription),
              image: str(ch!.seoImageAr) || str(ch!.seoImage) || undefined,
            },
            en: {
              title: str(ch!.seoTitle) || str(ch!.seoTitleAr),
              description: str(ch!.seoDescription) || str(ch!.seoDescriptionAr),
              image: str(ch!.seoImage) || str(ch!.seoImageAr) || undefined,
            },
          },
        } as StoryChapterData
      }),
      characters: charactersRaw.map((c) => ({
        status: effectiveStatus(c),
        displayOrder: Number(c!.displayOrder) || 0,
        name: pair(c!.name, c!.nameAr),
        shortDescription: pair(c!.shortDescription, c!.shortDescriptionAr),
        detailedDescription: pair(c!.detailedDescription, c!.detailedDescriptionAr),
        image: str(c!.image),
      }) as StoryCharacterData),
    }
  })
  const page = raw.page
  const author = raw.author
  return {
    pageQuote: page
      ? {
          ar: { text: str(page.quoteAr) || fallback.pageQuote.ar.text, author: str(page.quoteAuthorAr) || fallback.pageQuote.ar.author },
          en: { text: str(page.quote) || fallback.pageQuote.en.text, author: str(page.quoteAuthor) || fallback.pageQuote.en.author },
        }
      : fallback.pageQuote,
    featuredBoost: page
      ? {
          views: Number(page.featuredBoostViews) || 500,
          fullDays: Number(page.featuredBoostFullDays) || 14,
          fadeDays: Number(page.featuredBoostFadeDays) || 30,
        }
      : fallback.featuredBoost,
    author: author
      ? { heading: pair(author.heading, author.headingAr), body: pair(author.body, author.bodyAr) }
      : fallback.author,
    stories,
    seo: page
      ? {
          ar: {
            title: str(page.seoTitleAr) || fallback.seo.ar.title,
            description: str(page.seoDescriptionAr) || fallback.seo.ar.description,
            image: str(page.seoImageAr) || str(page.seoImage) || undefined,
          },
          en: {
            title: str(page.seoTitle) || fallback.seo.en.title,
            description: str(page.seoDescription) || fallback.seo.en.description,
            image: str(page.seoImage) || undefined,
          },
        }
      : fallback.seo,
  }
}

export const getStoriesData = cache(async (): Promise<StoriesData> => {
  try {
    const raw = await client.fetch(storiesQuery, {}, { next: { tags: ['story'], revalidate: 60 } })
    return mapSanity(raw)
  } catch {
    return emptyData()
  }
})

// Chapter text is fetched only on the chapter page itself: the main
// stories query used to carry every available chapter's full Arabic +
// English body (~177kB) on every stories/novel/characters navigation.
// Same availability gate, so locked text never leaves Sanity.
const chapterBodyQuery = groq`*[_type == "storyChapter" && !(_id in path("drafts.**")) && story->slug.current == $slug && number == $num][0]{
  "body": select((status == "available" || (defined(releaseAt) && releaseAt <= now())) => body, null),
  "bodyAr": select((status == "available" || (defined(releaseAt) && releaseAt <= now())) => bodyAr, null),
  "techniques": select((status == "available" || (defined(releaseAt) && releaseAt <= now())) => techniques, null),
  "techniquesAr": select((status == "available" || (defined(releaseAt) && releaseAt <= now())) => techniquesAr, null)
}`

export const getChapterBody = cache(
  async (slug: string, num: number): Promise<Pair> => {
    try {
      const raw = await client.fetch(
        chapterBodyQuery,
        { slug, num },
        { next: { tags: ['story'], revalidate: 60 } }
      )
      const join = (body: unknown, tech: unknown) =>
        [str(body), str(tech)].filter(Boolean).join('\n\n')
      return { en: join(raw?.body, raw?.techniques), ar: join(raw?.bodyAr, raw?.techniquesAr) }
    } catch {
      return { en: '', ar: '' }
    }
  }
)

export async function getStoryData(slug: string): Promise<{ data: StoriesData; story: StoryData | null }> {
  const data = await getStoriesData()
  return { data, story: data.stories.find((s) => s.slug === slug) ?? null }
}

/** Independent view counts per novel slug; null when the counter table
 *  does not exist yet or Supabase is unreachable. */
export async function getStoryViewCounts(slugs: string[]): Promise<Record<string, number> | null> {
  try {
    const { createAnonClient } = await import('@/lib/supabase/server')
    const supabase = createAnonClient()
    const counts: Record<string, number> = {}
    // Parallel + hard timeout: view counts only pick the featured hero,
    // they must never stall the stories page navigation.
    const results = await Promise.race([
      Promise.all(
        slugs.map((slug) =>
          supabase
            .from('story_views')
            .select('*', { count: 'exact', head: true })
            .eq('slug', slug)
        )
      ),
      new Promise<null>((resolve) => setTimeout(() => resolve(null), 1500)),
    ])
    if (!results) return null
    for (let i = 0; i < slugs.length; i++) {
      const { count, error } = results[i]
      if (error || count === null) return null
      counts[slugs[i]] = count
    }
    return counts
  } catch {
    return null
  }
}

/** Featured score = views + recency boost. Boost is full until
 *  fullDays, then fades linearly to zero at fadeDays. No manual pin.
 *  Without view data the newest novel wins; ties break to newest. */
export function featuredScore(
  story: StoryData,
  views: number,
  boost: StoriesData['featuredBoost'],
  now = Date.now()
): number {
  const ageDays = Math.max(0, (now - new Date(story.publishedAt).getTime()) / 86_400_000)
  let factor = 0
  if (ageDays <= boost.fullDays) factor = 1
  else if (ageDays < boost.fadeDays) factor = 1 - (ageDays - boost.fullDays) / Math.max(1, boost.fadeDays - boost.fullDays)
  return views + boost.views * factor
}

export async function getFeaturedStory(data: StoriesData): Promise<StoryData | null> {
  if (!data.stories.length) return null
  const counts = await getStoryViewCounts(data.stories.map((s) => s.slug))
  const scored = data.stories.map((s) => ({
    story: s,
    score: counts ? featuredScore(s, counts[s.slug] ?? 0, data.featuredBoost) : 0,
    published: new Date(s.publishedAt).getTime(),
  }))
  scored.sort((a, b) => b.score - a.score || b.published - a.published)
  return scored[0].story
}
