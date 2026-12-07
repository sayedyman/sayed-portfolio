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
  // Temporary Arabic drafts (Sayed, 7 Dec 2026): the live Sanity
  // testimonials have no displayQuoteAr yet, so the Arabic site fell back
  // to the English quotes. Fill the gap from the mock's drafted Arabic
  // quotes (matched by _id, placeholder marker stripped). A real
  // displayQuoteAr in Sanity always wins; remove this fallback once Sayed
  // adds the original Arabic quotes in Studio.
  const mockArById = new Map(
    mockFeaturedTestimonials
      .filter((t) => t.displayQuoteAr)
      .map((t) => [
        t._id,
        (t.displayQuoteAr as string).replace(/^\[MOCK i18n placeholder\]\s*/, ""),
      ])
  )
  // fullQuote is reference-only; strip it so it never reaches the homepage payload, whichever source the data came from.
  const publicResult = result.map((t) => {
    const rest = { ...t }
    delete rest.fullQuote
    if (!rest.displayQuoteAr && mockArById.has(rest._id)) {
      rest.displayQuoteAr = mockArById.get(rest._id)
    }
    return rest
  })
  if (process.env.NODE_ENV !== 'production') {
    console.log(`[Sanity] getFeaturedTestimonials → ${publicResult.length} featured testimonial(s)`)
  }
  return publicResult
}
