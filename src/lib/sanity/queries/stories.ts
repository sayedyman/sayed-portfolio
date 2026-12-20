import { groq } from 'next-sanity'
import { client } from '../client'
import { stories as localStories, storiesQuote } from '@/data/stories'
import { chapterOneBodyEn } from '@/data/chapter-one-en'
import { storyEn, authorEn, chaptersEn } from '@/data/stories-en'

// Stories data layer. Sanity is the dashboard source (storiesPage
// singleton, story, storyChapter, storyAuthor); every field exists in
// English and Arabic. Until the documents are seeded in Sanity — or if
// Sanity is unreachable — the local data in src/data is used as a safe
// fallback so the pages never break.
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
}

export interface StoryData {
  slug: string
  cover: string
  status: 'ongoing' | 'completed'
  publishedAt: string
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

function localFallback(): StoriesData {
  const stories: StoryData[] = localStories.map((s) => ({
    slug: s.slug,
    cover: s.cover,
    status: 'ongoing',
    publishedAt: '2026-12-20T00:00:00.000Z',
    genre: { ar: 'غموض وتعلّم', en: storyEn.genre },
    title: { ar: s.title, en: storyEn.title },
    subtitle: { ar: s.subtitle, en: storyEn.subtitle },
    sourceBook: { ar: s.sourceBook, en: storyEn.sourceBook },
    blurb: { ar: s.blurb, en: storyEn.blurb },
    blurbFull: { ar: s.blurbFull, en: storyEn.blurbFull },
    aboutWork: { ar: s.aboutWork, en: storyEn.aboutWork },
    whyNovel: { ar: s.whyNovel, en: storyEn.whyNovel },
    quote: storiesQuote,
    seo: {
      ar: { title: `${s.title} | القصص`, description: s.blurb },
      en: { title: storyEn.seoTitle, description: storyEn.seoDescription },
    },
    chapters: s.chapters.map((ch) => ({
      number: ch.number,
      status: ch.status,
      openerImage: ch.openerImage,
      pdf: ch.pdf,
      kicker: { ar: ch.kicker, en: chaptersEn[ch.number]?.kicker ?? ch.kicker },
      title: { ar: ch.title, en: chaptersEn[ch.number]?.title ?? ch.title },
      teaser: { ar: ch.teaser, en: chaptersEn[ch.number]?.teaser ?? ch.teaser },
      body:
        ch.number === 1 && ch.status === 'available'
          ? { ar: s.chapterOneBody, en: chapterOneBodyEn }
          : { ar: '', en: '' },
    })),
  }))
  return {
    pageQuote: storiesQuote,
    featuredBoost: { views: 500, fullDays: 14, fadeDays: 30 },
    author: {
      heading: { ar: 'مين السيد الغنام؟', en: authorEn.heading },
      body: { ar: localStories[0]?.aboutAuthor ?? '', en: authorEn.body },
    },
    stories,
    seo: {
      ar: {
        title: 'القصص | حين تكذب الأشياء',
        description: 'كتب تصميم وتجربة مستخدم في صورة روايات عربية مشوقة، تبدأ برواية حين تكذب الأشياء.',
      },
      en: {
        title: 'Stories | When Things Lie',
        description: 'Design and UX books retold as gripping Arabic novels, starting with When Things Lie.',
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
    genre, genreAr, status, publishedAt, _createdAt,
    "cover": cover.asset->url,
    seoTitle, seoTitleAr, seoDescription, seoDescriptionAr,
    "seoImage": seoImage.asset->url, "seoImageAr": seoImageAr.asset->url,
    "chapters": *[_type == "storyChapter" && !(_id in path("drafts.**")) && story._ref == ^._id]
      | order(number asc) {
      number, status,
      kicker, kickerAr, title, titleAr, teaser, teaserAr,
      "openerImage": openerImage.asset->url,
      "pdf": pdf.asset->url,
      // Coming-soon chapter text never leaves Sanity.
      "body": select(status == "available" => body, null),
      "bodyAr": select(status == "available" => bodyAr, null),
      "techniques": select(status == "available" => techniques, null),
      "techniquesAr": select(status == "available" => techniquesAr, null)
    }
  }
}`

type Raw = Record<string, unknown> | null
const str = (v: unknown) => (typeof v === 'string' ? v : '')

function mapSanity(raw: { page: Raw; author: Raw; stories: Raw[] }): StoriesData | null {
  if (!raw.stories?.length) return null
  const fallback = localFallback()
  const stories: StoryData[] = raw.stories.map((s) => {
    const local = fallback.stories.find((l) => l.slug === s!.slug)
    const chaptersRaw = (s!.chapters as Raw[]) ?? []
    return {
      slug: str(s!.slug),
      cover: str(s!.cover) || local?.cover || '',
      status: s!.status === 'completed' ? 'completed' : 'ongoing',
      publishedAt: str(s!.publishedAt) || str(s!._createdAt) || new Date(0).toISOString(),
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
          status: ch!.status === 'available' ? 'available' : 'coming-soon',
          openerImage: str(ch!.openerImage),
          pdf: str(ch!.pdf) || undefined,
          kicker: pair(ch!.kicker, ch!.kickerAr),
          title: pair(ch!.title, ch!.titleAr),
          teaser: pair(ch!.teaser, ch!.teaserAr),
          body: { en: join(ch!.body, ch!.techniques), ar: join(ch!.bodyAr, ch!.techniquesAr) },
        } as StoryChapterData
      }),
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

export async function getStoriesData(): Promise<StoriesData> {
  try {
    const raw = await client.fetch(storiesQuery, {}, { next: { tags: ['story'] } })
    return mapSanity(raw) ?? localFallback()
  } catch {
    return localFallback()
  }
}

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
    for (const slug of slugs) {
      const { count, error } = await supabase
        .from('story_views')
        .select('*', { count: 'exact', head: true })
        .eq('slug', slug)
      if (error || count === null) return null
      counts[slug] = count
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

export async function getFeaturedStory(data: StoriesData): Promise<StoryData> {
  const counts = await getStoryViewCounts(data.stories.map((s) => s.slug))
  const scored = data.stories.map((s) => ({
    story: s,
    score: counts ? featuredScore(s, counts[s.slug] ?? 0, data.featuredBoost) : 0,
    published: new Date(s.publishedAt).getTime(),
  }))
  scored.sort((a, b) => b.score - a.score || b.published - a.published)
  return scored[0].story
}
