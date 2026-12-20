/* Seed Sanity with the current novel (When Things Lie): stories page
 * singleton, author section, the novel, and its 16 chapters with
 * Arabic + English fields, cover/opener images, and chapter-one PDF.
 *
 * Usage:
 *   node scripts/seed-stories.mjs --dry-run   # print what would be written
 *   SANITY_API_TOKEN=<write token> node scripts/seed-stories.mjs
 *
 * Deterministic IDs + createOrReplace: safe to re-run; it overwrites the
 * seeded documents with the local data in src/data. Assets are uploaded
 * each run (Sanity deduplicates identical files by hash).
 */
import { createReadStream, existsSync } from 'node:fs'
import { stories, storiesQuote } from '../src/data/stories.ts'
import { chapterOneBodyEn } from '../src/data/chapter-one-en.ts'
import { storyEn, authorEn, chaptersEn } from '../src/data/stories-en.ts'

const dryRun = process.argv.includes('--dry-run')
const story = stories[0]
const storyId = `story-${story.slug}`

function splitBody(full, marker) {
  const i = full.indexOf(marker)
  if (i === -1) return { body: full, techniques: '' }
  return { body: full.slice(0, i).trim(), techniques: full.slice(i).trim() }
}
const ar = splitBody(story.chapterOneBody, '## تقنيات هذا الفصل')
const en = splitBody(chapterOneBodyEn, '## Techniques of This Chapter')

async function main() {
  let client = null
  if (!dryRun) {
    const token = process.env.SANITY_API_TOKEN
    if (!token) {
      console.error('SANITY_API_TOKEN (write token) is required. Create one in sanity.io/manage → API → Tokens (Editor), then re-run.')
      process.exit(1)
    }
    const { createClient } = await import('@sanity/client')
    client = createClient({
      projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || 'sb63ac2i',
      dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || 'production',
      apiVersion: '2024-01-01',
      token,
      useCdn: false,
    })
  }

  async function upload(kind, path, filename) {
    if (dryRun) return { _type: kind, asset: { _type: 'reference', _ref: `dry-run:${filename}` } }
    const asset = await client.assets.upload(kind, createReadStream(path), { filename })
    return { _type: kind, asset: { _type: 'reference', _ref: asset._id } }
  }

  const docs = []
  docs.push({
    _id: 'storiesPage',
    _type: 'storiesPage',
    quote: storiesQuote.en.text,
    quoteAr: storiesQuote.ar.text,
    quoteAuthor: storiesQuote.en.author,
    quoteAuthorAr: storiesQuote.ar.author,
    featuredBoostViews: 500,
    featuredBoostFullDays: 14,
    featuredBoostFadeDays: 30,
    seoTitle: 'Stories | When Things Lie',
    seoTitleAr: 'القصص | حين تكذب الأشياء',
    seoDescription: 'Design and UX books retold as gripping Arabic novels, starting with When Things Lie.',
    seoDescriptionAr: 'كتب تصميم وتجربة مستخدم في صورة روايات عربية مشوقة، تبدأ برواية حين تكذب الأشياء.',
  })
  docs.push({
    _id: 'storyAuthor',
    _type: 'storyAuthor',
    heading: authorEn.heading,
    headingAr: 'مين السيد الغنام؟',
    body: authorEn.body,
    bodyAr: story.aboutAuthor,
  })
  docs.push({
    _id: storyId,
    _type: 'story',
    title: storyEn.title,
    titleAr: story.title,
    slug: { _type: 'slug', current: story.slug },
    subtitle: storyEn.subtitle,
    subtitleAr: story.subtitle,
    sourceBook: storyEn.sourceBook,
    sourceBookAr: story.sourceBook,
    blurb: storyEn.blurb,
    blurbAr: story.blurb,
    blurbFull: storyEn.blurbFull,
    blurbFullAr: story.blurbFull,
    aboutWork: storyEn.aboutWork,
    aboutWorkAr: story.aboutWork,
    whyNovel: storyEn.whyNovel,
    whyNovelAr: story.whyNovel,
    quote: storiesQuote.en.text,
    quoteAr: storiesQuote.ar.text,
    quoteAuthor: storiesQuote.en.author,
    quoteAuthorAr: storiesQuote.ar.author,
    genre: storyEn.genre,
    genreAr: 'غموض وتعلّم',
    status: 'ongoing',
    publishedAt: '2026-12-20T00:00:00.000Z',
    displayOrder: 0,
    cover: await upload('image', 'public/stories/cover.png', 'when-things-lie-cover.png'),
    seoTitle: storyEn.seoTitle,
    seoTitleAr: `${story.title} | القصص`,
    seoDescription: storyEn.seoDescription,
    seoDescriptionAr: story.blurb,
  })

  for (const ch of story.chapters) {
    const chEn = chaptersEn[ch.number]
    const openerPath = `public${ch.openerImage}`
    const doc = {
      _id: `storyChapter-${story.slug}-${ch.number}`,
      _type: 'storyChapter',
      story: { _type: 'reference', _ref: storyId },
      number: ch.number,
      kicker: chEn.kicker,
      kickerAr: ch.kicker,
      title: chEn.title,
      titleAr: ch.title,
      teaser: chEn.teaser,
      teaserAr: ch.teaser,
      status: ch.status,
      openerImage: existsSync(openerPath)
        ? await upload('image', openerPath, `${story.slug}-chapter-${ch.number}-opener.webp`)
        : undefined,
    }
    if (ch.number === 1) {
      doc.body = en.body
      doc.bodyAr = ar.body
      doc.techniques = en.techniques
      doc.techniquesAr = ar.techniques
      doc.pdf = await upload('file', 'public/stories/chapter-1.pdf', 'when-things-lie-chapter-1.pdf')
      doc.seoTitle = `${chEn.kicker}: ${chEn.title} | ${storyEn.title}`
      doc.seoTitleAr = `${ch.kicker}: ${ch.title} | ${story.title}`
      doc.seoDescription = chEn.teaser
      doc.seoDescriptionAr = ch.teaser
    }
    docs.push(doc)
  }

  if (dryRun) {
    for (const d of docs) {
      const keys = Object.keys(d).filter((k) => !k.startsWith('_'))
      console.log(`${d._id} (${d._type}) fields: ${keys.join(', ')}`)
    }
    console.log(`\nDry run: ${docs.length} documents ready. Re-run with SANITY_API_TOKEN to write.`)
    return
  }
  let tx = client.transaction()
  for (const d of docs) tx = tx.createOrReplace(d)
  await tx.commit()
  console.log(`Seeded ${docs.length} documents into Sanity.`)
}

main().catch((err) => {
  console.error(err.message || err)
  process.exit(1)
})
