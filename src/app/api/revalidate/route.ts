import type { NextRequest } from 'next/server'
import { revalidateTag, revalidatePath } from 'next/cache'
import { CACHE_TAGS } from '@/lib/sanity/cache-tags'
import crypto from 'crypto'

/**
 * Timing-safe secret comparison
 */
function isValidSecret(secret: string | null) {
  if (!secret || !process.env.REVALIDATION_SECRET) return false
  try {
    const provided = Buffer.from(secret)
    const expected = Buffer.from(process.env.REVALIDATION_SECRET)
    if (provided.length !== expected.length) return false
    return crypto.timingSafeEqual(provided, expected)
  } catch {
    return false
  }
}

/**
 * ISR On-Demand Revalidation Webhook (Production)
 *
 * Called by Sanity when content is published, updated, or deleted.
 * Clears specific ISR cache tags and paths so the next visitor sees fresh data.
 */
export async function POST(request: NextRequest) {
  const startTime = Date.now()
  const secret = request.nextUrl.searchParams.get('secret')

  if (!isValidSecret(secret)) {
    return Response.json({ message: 'Invalid secret' }, { status: 401 })
  }

  try {
    const body = await request.json()
    const type = body?._type
    const slug = body?.slug?.current || (typeof body?.slug === 'string' ? body.slug : undefined)

    // Log only the document type, id, and slug: the full payload can carry
    // draft content and must not land in server logs (SEC-AUD1-016).
    console.log(`[Webhook] Detected type: ${type}, slug: ${slug}`)

    if (type === 'project' || type === 'projectType' || type === 'category') {
      revalidateTag(CACHE_TAGS.PROJECT, { expire: 0 })
      revalidatePath('/')
      revalidatePath('/projects')
      
      console.log(`[Webhook] Revalidating project tags and paths for: ${slug || type}`)
    } else if (type === 'article') {
      revalidateTag(CACHE_TAGS.ARTICLE, { expire: 0 })
      revalidatePath('/sitemap.xml')
      revalidatePath('/') // Homepage might feature articles in the future
      revalidatePath('/articles')
      if (slug) revalidatePath(`/articles/${slug}`)
      
      console.log(`[Webhook] Revalidating article tags and paths for: ${slug || type}`)
    } else if (type === 'testimonial') {
      revalidateTag(CACHE_TAGS.TESTIMONIAL, { expire: 0 })
      revalidatePath('/')

      console.log(`[Webhook] Revalidating testimonial tags for homepage`)
    } else if (type === 'certificate') {
      revalidateTag(CACHE_TAGS.CERTIFICATE, { expire: 0 })
      revalidatePath('/certificates')

      console.log(`[Webhook] Revalidating certificate tags and paths`)
    } else if (type === 'story' || type === 'storyChapter' || type === 'storiesPage' || type === 'storyAuthor' || type === 'storyCharacter') {
      revalidateTag(CACHE_TAGS.STORY, { expire: 0 })
      revalidatePath('/sitemap.xml')
      revalidatePath('/ar/stories')
      revalidatePath('/en/stories')
      if (slug) {
        revalidatePath(`/ar/stories/${slug}`)
        revalidatePath(`/en/stories/${slug}`)
      }
      console.log(`[Webhook] Revalidating story tags and paths for: ${slug || type}`)
    } else {
      console.log(`[Webhook] Unrecognized type: ${type}`)
      return Response.json({ message: 'Unrecognized type' }, { status: 400 })
    }

    const duration = Date.now() - startTime
    console.log(`[Webhook] Completed in ${duration}ms`)

    return Response.json({
      revalidated: true,
      tag: type === 'article' ? CACHE_TAGS.ARTICLE : type === 'certificate' ? CACHE_TAGS.CERTIFICATE : CACHE_TAGS.PROJECT,
      now: new Date().toISOString(),
    })
  } catch (err: unknown) {
    console.error('[Webhook] Payload parsing error:', err instanceof Error ? err.message : String(err))
    return Response.json({ message: 'Malformed payload' }, { status: 400 })
  }
}

/**
 * GET — allows manual revalidation from a browser for local testing.
 * Hit /api/revalidate?secret=<REVALIDATION_SECRET> to purge the cache.
 */
export async function GET(request: NextRequest) {
  const secret = request.nextUrl.searchParams.get('secret')

  if (!isValidSecret(secret)) {
    return Response.json({ message: 'Invalid secret' }, { status: 401 })
  }

  revalidateTag(CACHE_TAGS.PROJECT, { expire: 0 })
  revalidateTag(CACHE_TAGS.ARTICLE, { expire: 0 })
  revalidateTag(CACHE_TAGS.CERTIFICATE, { expire: 0 })
  revalidateTag(CACHE_TAGS.STORY, { expire: 0 })
  revalidatePath('/sitemap.xml')
  revalidatePath('/certificates')

  return Response.json({
    revalidated: true,
    tag: 'all',
    now: new Date().toISOString(),
  })
}
