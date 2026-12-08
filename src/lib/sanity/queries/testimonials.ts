import { groq } from 'next-sanity'
import { CACHE_TAGS } from '../cache-tags'
import { safeSanityFetch } from '../fetch'
import { mockFeaturedTestimonials } from '../mocks'
import type { SanityTestimonial } from '@/types'

const featuredTestimonialsQuery = groq`
  *[_type == "testimonial" && featured == true && !(_id in path("drafts.**"))]
  | order(displayOrder asc) {
    _id,
    displayQuote,
    displayQuoteAr,
    authorName,
    authorRole,
    company,
    avatar,
    featured,
    displayOrder
  }
`

export async function getFeaturedTestimonials(): Promise<SanityTestimonial[]> {
  const result = await safeSanityFetch<SanityTestimonial[]>(
    featuredTestimonialsQuery,
    {},
    { next: { tags: [CACHE_TAGS.TESTIMONIAL] } },
    mockFeaturedTestimonials
  )
  // fullQuote is reference-only; strip it so it never reaches the homepage payload, whichever source the data came from.
  const publicResult = result.map((t) => {
    const rest = { ...t }
    delete rest.fullQuote
    return rest
  })
  if (process.env.NODE_ENV !== 'production') {
    console.log(`[Sanity] getFeaturedTestimonials → ${publicResult.length} featured testimonial(s)`)
  }
  return publicResult
}
