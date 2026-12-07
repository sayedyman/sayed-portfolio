import type { SanityImage } from './index'

export type SanityArticle = {
  _id: string
  _updatedAt?: string
  _createdAt?: string
  title: string
  titleAr?: string
  slug: { current: string; _type?: string }
  status?: 'draft' | 'published' | 'archived'
  publishedAt?: string
  excerpt?: string
  excerptAr?: string
  coverImage?: SanityImage | null
  cardImage?: SanityImage | null
  category?: string
  tags?: string[]
  featured?: boolean
  featuredOrder?: number
  isEssay?: boolean
  readingTime?: number
  readingTimeAr?: number | null
}

export type SanityArticleDetail = SanityArticle & {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  body?: any[]
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  bodyAr?: any[]
  seoTitle?: string
  seoTitleAr?: string
  seoDescription?: string
  seoDescriptionAr?: string
}
