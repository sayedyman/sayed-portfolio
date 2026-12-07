import { groq } from 'next-sanity'
import { CACHE_TAGS } from '../cache-tags'
import { safeSanityFetch } from '../fetch'
import {
  mockAllArticles,
  mockFeaturedArticles,
  mockArticleDetails,
  mockArticleSlugs,
} from '../mocks'
import { applyArticleDrafts } from './article-drafts'
import type { SanityArticle, SanityArticleDetail, SanitySlug } from '@/types'

const allArticlesQuery = groq`
  *[_type == "article" && !(_id in path("drafts.**")) && status != "archived" && defined(slug.current)]
  | order(publishedAt desc) {
    _id,
    title,
    titleAr,
    slug,
    status,
    publishedAt,
    excerpt,
    excerptAr,
    coverImage,
    cardImage,
    category,
    tags,
    featured,
    featuredOrder,
    isEssay,
    "readingTime": round(length(pt::text(body)) / 5 / 200 ),
    "readingTimeAr": round(length(pt::text(bodyAr)) / 5 / 200 )
  }
`

const featuredArticlesQuery = groq`
  *[_type == "article" && !(_id in path("drafts.**")) && status != "archived" && defined(slug.current) && featured == true]
  | order(featuredOrder asc) {
    _id,
    title,
    titleAr,
    slug,
    status,
    publishedAt,
    excerpt,
    excerptAr,
    coverImage,
    cardImage,
    category,
    tags,
    featured,
    featuredOrder,
    isEssay,
    "readingTime": round(length(pt::text(body)) / 5 / 200 ),
    "readingTimeAr": round(length(pt::text(bodyAr)) / 5 / 200 )
  }
`

const articleBySlugQuery = groq`
  *[_type == "article" && !(_id in path("drafts.**")) && status != "archived" && slug.current == $slug][0] {
    _id,
    title,
    titleAr,
    slug,
    status,
    publishedAt,
    excerpt,
    excerptAr,
    coverImage,
    category,
    tags,
    featured,
    featuredOrder,
    isEssay,
    body,
    bodyAr,
    seoTitle,
    seoTitleAr,
    seoDescription,
    seoDescriptionAr,
    "readingTime": round(length(pt::text(body)) / 5 / 200 ),
    "readingTimeAr": round(length(pt::text(bodyAr)) / 5 / 200 )
  }
`

const allArticleSlugsQuery = groq`
  *[_type == "article" && !(_id in path("drafts.**")) && status != "archived" && defined(slug.current)] {
    "slug": slug.current
  }
`

export async function getAllArticles(): Promise<SanityArticle[]> {
  return safeSanityFetch<SanityArticle[]>(
    allArticlesQuery,
    {},
    { next: { tags: [CACHE_TAGS.ARTICLE] } },
    mockAllArticles
  )
}

export async function getFeaturedArticles(): Promise<SanityArticle[]> {
  return safeSanityFetch<SanityArticle[]>(
    featuredArticlesQuery,
    {},
    { next: { tags: [CACHE_TAGS.ARTICLE] } },
    mockFeaturedArticles
  )
}

export async function getArticle(slug: string): Promise<SanityArticleDetail | null> {
  const article = await safeSanityFetch<SanityArticleDetail | null>(
    articleBySlugQuery,
    { slug },
    { next: { tags: [CACHE_TAGS.ARTICLE] } },
    () => mockArticleDetails.find((a) => a.slug?.current === slug) ?? null
  )
  // Temporary bilingual drafts (Sayed, 7 Dec 2026): fills the missing
  // language of the two live articles so the in-article toggle appears.
  // A real Sanity value always wins; remove once Sayed adds the original
  // content in Studio (see ./article-drafts.ts).
  return applyArticleDrafts(article)
}

export async function getAllArticleSlugs(): Promise<SanitySlug[]> {
  return safeSanityFetch<SanitySlug[]>(
    allArticleSlugsQuery,
    {},
    { next: { tags: [CACHE_TAGS.ARTICLE] } },
    mockArticleSlugs
  )
}
