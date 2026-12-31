import { defineField, defineType } from 'sanity'

// Stories (novels) schemas.
//
// Bilingual convention follows the article schema: the base field holds the
// English value and the `*Ar` twin holds the Arabic value. Every content
// field exists in both languages, including quotes and SEO. The novel page
// follows the site language; a chapter follows the site language too but
// keeps its own independent language switcher in the reader.
//
// Featured novel: no manual pin. Score = views + a recency boost that
// is full for the first days of a novel's life, then fades to zero, so
// new novels get a fair hero chance before real views decide. Boost
// strength/duration are settings on the stories page singleton.

const textPair = (name: string, title: string, group: string, rows = 4) => [
  defineField({ name, title: `${title} (English)`, type: 'text', rows, group }),
  defineField({ name: `${name}Ar`, title: `${title} (Arabic)`, type: 'text', rows, group }),
]

const stringPair = (name: string, title: string, group: string) => [
  defineField({ name, title: `${title} (English)`, type: 'string', group }),
  defineField({ name: `${name}Ar`, title: `${title} (Arabic)`, type: 'string', group }),
]

const seoFields = [
  ...stringPair('seoTitle', 'SEO Title', 'seo'),
  ...textPair('seoDescription', 'SEO Description', 'seo', 3),
  defineField({
    name: 'seoImage',
    title: 'Share Image (English)',
    type: 'image',
    group: 'seo',
    description: 'Open Graph share image for the English page. Falls back to the cover when empty.',
    options: { hotspot: true },
  }),
  defineField({
    name: 'seoImageAr',
    title: 'Share Image (Arabic)',
    type: 'image',
    group: 'seo',
    description: 'Open Graph share image for the Arabic page. Falls back to the English share image, then the cover.',
    options: { hotspot: true },
  }),
]

export const storiesPage = defineType({
  name: 'storiesPage',
  title: 'Stories Page',
  type: 'document',
  groups: [
    { name: 'content', title: 'Content', default: true },
    { name: 'seo', title: 'SEO' },
  ],
  fields: [
    ...textPair('quote', 'Page Quote', 'content', 2),
    ...stringPair('quoteAuthor', 'Quote Author', 'content'),
    defineField({
      name: 'featuredBoostViews',
      title: 'Featured: New-Novel Boost (view equivalents)',
      type: 'number',
      group: 'content',
      initialValue: 500,
      description:
        'Featured score = views + recency boost. A brand-new novel starts with this many virtual views so it gets hero time; the boost then fades. No manual pinning.',
    }),
    defineField({
      name: 'featuredBoostFullDays',
      title: 'Featured: Boost Full For (days)',
      type: 'number',
      group: 'content',
      initialValue: 14,
      description: 'Days the new-novel boost stays at full strength.',
    }),
    defineField({
      name: 'featuredBoostFadeDays',
      title: 'Featured: Boost Gone By (days)',
      type: 'number',
      group: 'content',
      initialValue: 30,
      description: 'By this age the boost has faded to zero and real views decide.',
    }),
    ...seoFields,
  ],
  preview: {
    prepare: () => ({ title: 'Stories Page' }),
  },
})

export const story = defineType({
  name: 'story',
  title: 'Novel',
  type: 'document',
  groups: [
    { name: 'content', title: 'Content', default: true },
    { name: 'media', title: 'Media' },
    { name: 'metadata', title: 'Metadata' },
    { name: 'seo', title: 'SEO' },
  ],
  fields: [
    ...stringPair('title', 'Title', 'content'),
    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      group: 'content',
      options: { source: 'title', maxLength: 96 },
      validation: (Rule) => Rule.required(),
      description: 'URL segment. The views counter is keyed by this slug; do not change it after publishing.',
    }),
    ...stringPair('subtitle', 'Subtitle', 'content'),
    ...stringPair('sourceBook', 'Source Book Line', 'content'),
    ...textPair('blurb', 'Short Blurb (cards)', 'content', 4),
    ...textPair('blurbFull', 'Full Blurb (novel page)', 'content', 8),
    ...textPair('aboutWork', 'About This Work', 'content', 6),
    ...textPair('whyNovel', 'Why I Made This Novel', 'content', 10),
    ...textPair('quote', 'Novel Quote', 'content', 2),
    ...stringPair('quoteAuthor', 'Quote Author', 'content'),
    defineField({
      name: 'cover',
      title: 'Cover',
      type: 'image',
      group: 'media',
      options: { hotspot: true },
      validation: (Rule) => Rule.required(),
    }),
    ...stringPair('genre', 'Genre', 'metadata'),
    defineField({
      name: 'status',
      title: 'Status',
      type: 'string',
      group: 'metadata',
      options: {
        list: [
          { title: 'Ongoing (مستمرة)', value: 'ongoing' },
          { title: 'Completed (مكتملة)', value: 'completed' },
        ],
        layout: 'radio',
      },
      initialValue: 'ongoing',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'publishedAt',
      title: 'Published At',
      type: 'datetime',
      group: 'metadata',
      description: 'Novel launch date; drives the featured recency boost. Falls back to creation date.',
    }),
    defineField({
      name: 'displayOrder',
      title: 'Display Order',
      type: 'number',
      group: 'metadata',
      description: 'Fixed order in the All Novels grid (order of addition; new novels sit beside the previous ones). Views never move grid places — only the featured hero changes.',
      initialValue: 0,
    }),
    ...seoFields,
  ],
  preview: {
    select: { title: 'titleAr', titleEn: 'title', media: 'cover', status: 'status' },
    prepare: ({ title, titleEn, media, status }) => ({
      title: title || titleEn || 'Novel',
      subtitle: status === 'completed' ? 'مكتملة' : 'مستمرة',
      media,
    }),
  },
})

export const storyChapter = defineType({
  name: 'storyChapter',
  title: 'Chapter',
  type: 'document',
  groups: [
    { name: 'content', title: 'Content', default: true },
    { name: 'media', title: 'Media' },
    { name: 'seo', title: 'SEO' },
  ],
  fields: [
    defineField({
      name: 'story',
      title: 'Novel',
      type: 'reference',
      group: 'content',
      to: [{ type: 'story' }],
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'number',
      title: 'Chapter Number',
      type: 'number',
      group: 'content',
      validation: (Rule) => Rule.required().min(1).integer(),
    }),
    ...stringPair('kicker', 'Kicker (e.g. الفصل الأول / Chapter One)', 'content'),
    ...stringPair('title', 'Title', 'content'),
    ...textPair('teaser', 'Teaser (card)', 'content', 2),
    defineField({
      name: 'status',
      title: 'Status',
      type: 'string',
      group: 'content',
      options: {
        list: [
          { title: 'Available (متاح)', value: 'available' },
          { title: 'Coming soon (قريبًا)', value: 'coming-soon' },
        ],
        layout: 'radio',
      },
      initialValue: 'coming-soon',
      validation: (Rule) => Rule.required(),
      description: 'Coming-soon chapters show as a locked card only; their text is never sent to the site. Set the release date below to publish automatically on that date instead of flipping this by hand.',
    }),
    defineField({
      name: 'releaseAt',
      title: 'تاريخ النشر التلقائي | Release Date (automatic publishing)',
      type: 'datetime',
      group: 'content',
      description:
        'اختياري. لو الحالة Coming soon (قريبًا) وحطيت تاريخ هنا، الفصل هيبقى متاح لوحده في التاريخ والوقت ده من غير ما تغير الحالة. قبل التاريخ يفضل مقفول ونصه ما يوصلش للموقع. لو الحالة Available (متاح) الفصل منشور فورًا والتاريخ ده ملوش تأثير. | Optional. With status Coming soon, the chapter becomes available automatically at this date/time; before it, it stays locked and its text never reaches the site. Status Available publishes immediately regardless of this date.',
      options: { dateFormat: 'YYYY-MM-DD', timeFormat: 'HH:mm', timeStep: 15 },
    }),
    ...textPair('body', 'Chapter Text (Markdown)', 'content', 24),
    ...textPair('techniques', 'Techniques of This Chapter (Markdown)', 'content', 16),
    defineField({
      name: 'openerImage',
      title: 'Opener Image',
      type: 'image',
      group: 'media',
      options: { hotspot: true },
    }),
    defineField({
      name: 'pdf',
      title: 'Chapter PDF',
      type: 'file',
      group: 'media',
      options: { accept: 'application/pdf' },
      description: 'Downloadable PDF for this chapter, shown inside the chapter page.',
    }),
    ...seoFields,
  ],
  preview: {
    select: { title: 'titleAr', titleEn: 'title', number: 'number', status: 'status', releaseAt: 'releaseAt', media: 'openerImage', storyTitle: 'story.titleAr' },
    prepare: ({ title, titleEn, number, status, releaseAt, media, storyTitle }) => ({
      title: `${number ?? '?'}. ${title || titleEn || 'Chapter'}`,
      subtitle: `${status === 'available' ? 'متاح' : releaseAt ? `مجدول: ${new Date(releaseAt).toLocaleDateString('ar-EG')}` : 'قريبًا'}${storyTitle ? ` — ${storyTitle}` : ''}`,
      media,
    }),
  },
})

export const storyAuthor = defineType({
  name: 'storyAuthor',
  title: 'Who Is Sayed Elghanam (fixed section)',
  type: 'document',
  groups: [{ name: 'content', title: 'Content', default: true }],
  fields: [
    ...stringPair('heading', 'Heading', 'content'),
    ...textPair('body', 'Body (Markdown)', 'content', 8),
  ],
  preview: {
    prepare: () => ({ title: 'مين السيد الغنام؟ (fixed section)' }),
  },
})

export const storyCharacter = defineType({
  name: 'storyCharacter',
  title: 'Character',
  type: 'document',
  groups: [
    { name: 'content', title: 'Content', default: true },
    { name: 'media', title: 'Media' },
  ],
  fields: [
    defineField({
      name: 'story',
      title: 'Novel',
      type: 'reference',
      group: 'content',
      to: [{ type: 'story' }],
      validation: (Rule) => Rule.required(),
    }),
    ...stringPair('name', 'Name', 'content'),
    defineField({
      name: 'status',
      title: 'Status',
      type: 'string',
      group: 'content',
      options: {
        list: [
          { title: 'Available (متاح)', value: 'available' },
          { title: 'Coming soon (قريبًا)', value: 'coming-soon' },
        ],
        layout: 'radio',
      },
      initialValue: 'coming-soon',
      validation: (Rule) => Rule.required(),
      description: 'Prepare the character fully here; while Coming soon, the site shows only a question-mark card. Name, descriptions and image are never sent to the site until Available, or until the release date below passes.',
    }),
    defineField({
      name: 'releaseAt',
      title: 'تاريخ النشر التلقائي | Release Date (automatic publishing)',
      type: 'datetime',
      group: 'content',
      description:
        'اختياري. لو الحالة Coming soon (قريبًا) وحطيت تاريخ هنا، الشخصية هتبقى متاحة لوحده في التاريخ والوقت ده من غير ما تغير الحالة. قبل التاريخ تفضل مقفولة واسمها ووصفها وصورتها ما يوصلوش للموقع. لو الحالة Available (متاح) الشخصية منشورة فورًا والتاريخ ده ملوش تأثير. | Optional. With status Coming soon, the character becomes available automatically at this date/time; before it, it stays locked and her name, descriptions and image never reach the site. Status Available publishes immediately regardless of this date.',
      options: { dateFormat: 'YYYY-MM-DD', timeFormat: 'HH:mm', timeStep: 15 },
    }),
    ...textPair('shortDescription', 'Short Description (card)', 'content', 2),
    ...textPair('detailedDescription', 'Detailed Description (popup, Markdown)', 'content', 10),
    defineField({
      name: 'displayOrder',
      title: 'Display Order',
      type: 'number',
      group: 'content',
      initialValue: 0,
      description: 'Order on the characters page.',
    }),
    defineField({
      name: 'image',
      title: 'Character Image',
      type: 'image',
      group: 'media',
      options: { hotspot: true },
    }),
  ],
  preview: {
    select: { title: 'nameAr', titleEn: 'name', status: 'status', releaseAt: 'releaseAt', media: 'image', storyTitle: 'story.titleAr' },
    prepare: ({ title, titleEn, status, releaseAt, media, storyTitle }) => ({
      title: title || titleEn || 'Character',
      subtitle: `${status === 'available' ? 'متاح' : releaseAt ? `مجدولة: ${new Date(releaseAt).toLocaleDateString('ar-EG')}` : 'قريبًا'}${storyTitle ? ` — ${storyTitle}` : ''}`,
      media,
    }),
  },
})
