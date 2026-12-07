import { defineField, defineType } from 'sanity'

export const article = defineType({
  name: 'article',
  title: 'Article',
  type: 'document',
  
  groups: [
    { name: 'content', title: 'Content', default: true },
    { name: 'media', title: 'Media' },
    { name: 'metadata', title: 'Metadata & Curation' },
    { name: 'seo', title: 'SEO' },
  ],

  fields: [
    defineField({
      name: 'title',
      title: 'Title',
      type: 'string',
      group: 'content',
      validation: (Rule) => Rule.required(),
    }),

    defineField({
      name: 'titleAr',
      title: 'Title (Arabic)',
      type: 'string',
      group: 'content',
      description: 'Arabic version of the title, shown on the Arabic site. Optional — falls back to the English title when empty.',
    }),
    
    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      group: 'content',
      options: {
        source: 'title',
        maxLength: 96,
      },
      validation: (Rule) => Rule.required(),
    }),

    defineField({
      name: 'status',
      title: 'Status',
      type: 'string',
      group: 'content',
      options: {
        list: [
          { title: 'Draft', value: 'draft' },
          { title: 'Published', value: 'published' },
          { title: 'Archived', value: 'archived' },
        ],
        layout: 'radio',
      },
      initialValue: 'draft',
      validation: (Rule) => Rule.required(),
    }),

    defineField({
      name: 'publishedAt',
      title: 'Published at',
      type: 'datetime',
      group: 'content',
      description: 'Used to sort articles chronologically.',
    }),

    defineField({
      name: 'excerpt',
      title: 'Excerpt',
      type: 'text',
      group: 'content',
      description: 'A brief summary of the article for listing cards and SEO.',
      validation: (Rule) => Rule.required().max(300),
    }),

    defineField({
      name: 'excerptAr',
      title: 'Excerpt (Arabic)',
      type: 'text',
      group: 'content',
      description: 'Arabic version of the excerpt. Same 300-character limit as the English excerpt.',
      validation: (Rule) => Rule.max(300),
    }),

    defineField({
      name: 'body',
      title: 'Body',
      type: 'array',
      group: 'content',
      of: [
        {
          type: 'block',
          styles: [
            { title: 'Normal', value: 'normal' },
            { title: 'Heading 1 (Cinematic Large)', value: 'h1' },
            { title: 'Heading 2', value: 'h2' },
            { title: 'Heading 3', value: 'h3' },
            { title: 'Heading 4', value: 'h4' },
            { title: 'Editorial Quote', value: 'blockquote' },
          ],
          marks: {
            decorators: [
              { title: 'Strong', value: 'strong' },
              { title: 'Emphasis', value: 'em' },
              { title: 'Highlight (Yellow)', value: 'highlight', icon: () => '🖌️' },
              { title: 'Accent Text (Yellow)', value: 'accent', icon: () => '🟡' },
              { title: 'Muted Text', value: 'muted', icon: () => '🩶' },
            ],
          },
          lists: [
            { title: 'Bullet', value: 'bullet' },
            { title: 'Numbered', value: 'number' },
          ],
        },
        { type: 'image', options: { hotspot: true } },
        { 
          type: 'object', 
          name: 'separator', 
          title: 'Separator / Divider', 
          fields: [{ name: 'style', type: 'string', initialValue: 'line', hidden: true }],
          preview: {
            prepare() {
              return { title: '➖ Separator' }
            }
          }
        },
      ],
      validation: (Rule) => Rule.required(),
    }),

    defineField({
      name: 'bodyAr',
      title: 'Body (Arabic)',
      type: 'array',
      group: 'content',
      description: 'Arabic version of the body. Same block/marks config as the English body — keep the two in sync.',
      // NOTE: the `of` config below intentionally mirrors the English `body` field above
      // (same blocks, styles, marks, and lists). No validation rule: the field is optional.
      of: [
        {
          type: 'block',
          styles: [
            { title: 'Normal', value: 'normal' },
            { title: 'Heading 1 (Cinematic Large)', value: 'h1' },
            { title: 'Heading 2', value: 'h2' },
            { title: 'Heading 3', value: 'h3' },
            { title: 'Heading 4', value: 'h4' },
            { title: 'Editorial Quote', value: 'blockquote' },
          ],
          marks: {
            decorators: [
              { title: 'Strong', value: 'strong' },
              { title: 'Emphasis', value: 'em' },
              { title: 'Highlight (Yellow)', value: 'highlight', icon: () => '🖌️' },
              { title: 'Accent Text (Yellow)', value: 'accent', icon: () => '🟡' },
              { title: 'Muted Text', value: 'muted', icon: () => '🩶' },
            ],
          },
          lists: [
            { title: 'Bullet', value: 'bullet' },
            { title: 'Numbered', value: 'number' },
          ],
        },
        { type: 'image', options: { hotspot: true } },
        { 
          type: 'object', 
          name: 'separator', 
          title: 'Separator / Divider', 
          fields: [{ name: 'style', type: 'string', initialValue: 'line', hidden: true }],
          preview: {
            prepare() {
              return { title: '➖ Separator' }
            }
          }
        },
      ],
    }),

    defineField({
      name: 'coverImage',
      title: 'Cover Image (Inside Article)',
      type: 'image',
      group: 'media',
      description: 'Article page cover, shown inside the article. 21:9 — displays 1024 x 439 on desktop (4:3 on mobile). Upload 2100 x 900 or larger. If missing, the article will gracefully render a text-only header.',
      options: {
        hotspot: true,
      },
    }),

    defineField({
      name: 'cardImage',
      title: 'Card Image (Outside / Lists)',
      type: 'image',
      group: 'media',
      description: 'Article card cover, shown outside the article (articles list and homepage). 4:3 on desktop (16:9 on smaller screens) — displays about 553 x 415 on the homepage grid at a 1280px screen. Upload 1200 x 900 or larger. If empty, the inside cover image is used instead.',
      options: {
        hotspot: true,
      },
    }),

    defineField({
      name: 'category',
      title: 'Category',
      type: 'string',
      group: 'metadata',
      description: 'Primary category (e.g., "UX", "Typography"). Kept lightweight and separate from project taxonomy.',
    }),

    defineField({
      name: 'tags',
      title: 'Tags',
      type: 'array',
      group: 'metadata',
      of: [{ type: 'string' }],
      options: {
        layout: 'tags',
      },
    }),

    defineField({
      name: 'featured',
      title: 'Featured',
      type: 'boolean',
      group: 'metadata',
      initialValue: false,
    }),

    defineField({
      name: 'featuredOrder',
      title: 'Featured Order',
      type: 'number',
      group: 'metadata',
      description: 'Used to rank/curate featured articles on the homepage.',
      hidden: ({ document }) => !document?.featured,
    }),

    defineField({
      name: 'isEssay',
      title: 'Longform Essay',
      type: 'boolean',
      group: 'metadata',
      description: 'Toggle for deep-research longform writing (future extensibility).',
      initialValue: false,
    }),

    defineField({
      name: 'seoTitle',
      title: 'SEO Title',
      type: 'string',
      group: 'seo',
    }),

    defineField({
      name: 'seoTitleAr',
      title: 'SEO Title (Arabic)',
      type: 'string',
      group: 'seo',
      description: 'Arabic version of the SEO title, used on the Arabic article page.',
    }),

    defineField({
      name: 'seoDescription',
      title: 'SEO Description',
      type: 'text',
      group: 'seo',
    }),

    defineField({
      name: 'seoDescriptionAr',
      title: 'SEO Description (Arabic)',
      type: 'text',
      group: 'seo',
      description: 'Arabic version of the SEO description, used on the Arabic article page.',
    }),
  ],

  preview: {
    select: {
      title: 'title',
      subtitle: 'category',
      media: 'coverImage',
      status: 'status',
    },
    prepare(selection) {
      const { title, subtitle, media, status } = selection
      const statusIcon = status === 'published' ? '🟢' : status === 'archived' ? '🗄️' : '📝'
      return {
        title: title,
        subtitle: `${statusIcon} ${status.toUpperCase()} ${subtitle ? `— ${subtitle}` : ''}`,
        media,
      }
    },
  },
})
