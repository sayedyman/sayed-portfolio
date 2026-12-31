import Image from 'next/image'
import { PortableText, type PortableTextComponents } from '@portabletext/react'
import { urlFor } from '@/lib/sanity/image'
import { cn } from '@/lib/utils'
import type { PortableTextBlock } from '@portabletext/types'

// ─── Custom Portable Text Components ──────────────────────────────────────────

const customComponents: PortableTextComponents = {
  block: {
    h1: ({ children }) => (
      <h2 dir="auto" className="text-[clamp(2.5rem,6vw,4rem)] font-heading font-medium tracking-tighter mt-16 mb-8 text-foreground leading-[1.05]">
        {children}
      </h2>
    ),
    h2: ({ children }) => (
      <h2 dir="auto" className="text-[clamp(2rem,4vw,2.75rem)] font-heading font-medium tracking-tight mt-16 md:mt-20 mb-6 text-foreground leading-[1.1]">
        {children}
      </h2>
    ),
    h3: ({ children }) => (
      <h3 dir="auto" className="text-[clamp(1.5rem,3vw,2rem)] font-heading font-medium tracking-tight mt-12 md:mt-16 mb-4 text-foreground leading-[1.2]">
        {children}
      </h3>
    ),
    h4: ({ children }) => (
      <h4 dir="auto" className="text-xl md:text-2xl font-heading font-medium tracking-tight mt-10 mb-4 text-foreground leading-[1.3]">
        {children}
      </h4>
    ),
    normal: ({ children }) => (
      <p dir="auto" className="text-[1.0625rem] md:text-lg text-muted-foreground leading-[1.85] mb-5 md:mb-6 font-sans tracking-[0.01em]">
        {children}
      </p>
    ),
    blockquote: ({ children }) => (
      <blockquote dir="auto" className="relative border-s-4 border-primary ps-6 md:ps-8 my-12 md:my-16 text-[1.375rem] md:text-[1.75rem] italic font-editorial text-foreground/90 bg-primary/5 py-8 pe-6 rounded-e-md leading-relaxed tracking-tight overflow-hidden">
        {/* Subtle decorative quote mark in background */}
        <span className="absolute -top-4 -start-2 text-[8rem] text-accent-text/10 font-serif leading-none select-none pointer-events-none" aria-hidden="true">
          &quot;
        </span>
        <div className="relative z-10">
          {children}
        </div>
      </blockquote>
    ),
  },
  list: {
    bullet: ({ children }) => (
      <ul className="my-8 md:my-10 space-y-4">
        {children}
      </ul>
    ),
    number: ({ children }) => (
      <ol className="list-decimal list-outside my-8 md:my-10 ms-6 md:ms-8 space-y-4 font-editorial text-[1.125rem] text-muted-foreground/80 marker:text-accent-text/70">
        {children}
      </ol>
    ),
  },
  listItem: {
    bullet: ({ children }) => (
      <li dir="auto" className="relative ps-6 md:ps-8 text-[1.0625rem] md:text-lg text-muted-foreground leading-[1.85] font-sans tracking-[0.01em]">
        <span className="absolute start-1 md:start-2 top-[0.6875em] w-1.5 h-1.5 rounded-full bg-primary/70" aria-hidden="true" />
        <span>{children}</span>
      </li>
    ),
    number: ({ children }) => (
      <li dir="auto" className="ps-2 text-[1.0625rem] md:text-lg text-muted-foreground leading-[1.85] font-sans tracking-[0.01em]">
        <span>{children}</span>
      </li>
    ),
  },
  marks: {
    strong: ({ children }) => (
      <strong className="font-semibold text-foreground">{children}</strong>
    ),
    em: ({ children }) => (
      <em className="italic text-foreground/90 font-editorial">{children}</em>
    ),
    code: ({ children }) => (
      <code className="font-mono text-[0.9em] bg-secondary/60 px-1.5 py-0.5 rounded-sm">{children}</code>
    ),
    highlight: ({ children }) => (
      <span className="text-[#FFE500]">
        {children}
      </span>
    ),
    accent: ({ children }) => (
      <span className="text-[#FFE500] font-medium">
        {children}
      </span>
    ),
    muted: ({ children }) => (
      <span className="text-muted-foreground/60">{children}</span>
    ),
    // Explicit link renderer (SEC-AUD2-021, FINDING-013): the article
    // schema defines no link annotation, so Studio cannot create links,
    // but a hand-crafted document could carry one and fall back to the
    // default renderer with no scheme check. Only hrefs that LITERALLY
    // start with https:// or mailto: (case-insensitive) pass through;
    // anything else (e.g. javascript:, protocol-relative //evil, or a
    // relative /path, which new URL() would resolve to https:) renders
    // as plain text, never a link.
    link: ({ children, value }) => {
      const href = typeof value?.href === 'string' ? value.href : ''
      const lowerHref = href.toLowerCase()
      if (lowerHref.startsWith('https://') || lowerHref.startsWith('mailto:')) {
        return (
          <a href={href} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">
            {children}
          </a>
        )
      }
      return <>{children}</>
    },
  },
  types: {
    image: ({ value }) => {
      if (!value?.asset) return null
      return (
        <figure className="my-16 md:my-20">
          <div className="relative w-full aspect-[16/9] overflow-hidden rounded-md bg-secondary">
            <Image
              src={urlFor(value).width(1200).height(675).url()}
              alt={value.alt ?? ''}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 800px"
            />
          </div>
          {value.caption && (
            <figcaption className="mt-4 text-sm text-muted-foreground/70 tracking-wide text-center font-editorial italic">
              {value.caption}
            </figcaption>
          )}
        </figure>
      )
    },
    separator: () => (
      <hr className="my-16 md:my-24 border-t border-border/40 w-1/3 mx-auto" />
    ),
  },
}

// ─── Pasted-Markdown normalization ────────────────────────────────────────────
// Sayed writes articles as Markdown and pastes the text into the Sanity
// body field. Sanity stores that paste as plain "normal" blocks, so the
// Markdown markers (## headings, - lists, **bold**, …) would show up
// literally on the page. Normalize those blocks back into real Portable
// Text styles/marks at render time, so a pasted article renders as
// intended without re-typing it in Studio. Blocks already styled in
// Studio (headings, quotes, lists) are left untouched.

type MdSpan = { _key?: string; _type?: string; text?: string; marks?: string[] }
type MdBlock = {
  _key?: string
  _type?: string
  style?: string
  listItem?: string
  level?: number
  children?: MdSpan[]
  markDefs?: Array<Record<string, unknown>>
  [key: string]: unknown
}

const INLINE_MD =
  /(\*\*[^*]+\*\*|__[^_]+__|`[^`]+`|\[[^\]]+\]\((?:https:\/\/|mailto:)[^)\s]+\))/g

function parseInlineMarkdown(block: MdBlock): MdBlock {
  const children: MdSpan[] = []
  const markDefs = [...(block.markDefs ?? [])]
  let changed = false
  ;(block.children ?? []).forEach((span, spanIdx) => {
    const text = typeof span.text === 'string' ? span.text : ''
    if (!text || !/(\*\*|__|`|\]\(https:\/\/|\]\(mailto:)/.test(text)) {
      children.push(span)
      return
    }
    text.split(INLINE_MD).forEach((part, partIdx) => {
      if (!part) return
      const key = `${span._key ?? block._key ?? 'md'}-md${spanIdx}-${partIdx}`
      const marks = [...(span.marks ?? [])]
      const link = part.match(/^\[([^\]]+)\]\(((?:https:\/\/|mailto:)[^)\s]+)\)$/)
      if (/^(\*\*|__).+\1$/.test(part)) {
        changed = true
        children.push({ ...span, _key: key, text: part.slice(2, -2), marks: [...marks, 'strong'] })
      } else if (/^`.+`$/.test(part)) {
        changed = true
        children.push({ ...span, _key: key, text: part.slice(1, -1), marks: [...marks, 'code'] })
      } else if (link) {
        changed = true
        markDefs.push({ _key: key, _type: 'link', href: link[2] })
        children.push({ ...span, _key: key, text: link[1], marks: [...marks, key] })
      } else {
        children.push({ ...span, _key: key, text: part })
      }
    })
  })
  return changed ? { ...block, children, markDefs } : block
}

// Remove the first `count` characters of the block's text, walking spans.
function stripLeading(block: MdBlock, count: number): MdBlock {
  let remaining = count
  const children: MdSpan[] = []
  for (const span of block.children ?? []) {
    const text = typeof span.text === 'string' ? span.text : ''
    if (remaining >= text.length) {
      remaining -= text.length
      continue
    }
    children.push(remaining > 0 ? { ...span, text: text.slice(remaining) } : span)
    remaining = 0
  }
  return { ...block, children }
}

function normalizeBlock(block: MdBlock): MdBlock[] {
  if (block._type !== 'block' || block.listItem) return [block]
  if (block.style && block.style !== 'normal') return [parseInlineMarkdown(block)]

  const text = (block.children ?? []).map((s) => s.text ?? '').join('')

  // One pasted block can hold several Markdown lines separated by soft
  // breaks; split it so each line gets its own style.
  if (text.includes('\n') && /(^|\n)\s*(#{1,6}\s|>\s|[-*+]\s|\d{1,3}[.)]\s)/.test(text)) {
    return text
      .split('\n')
      .filter((line) => line.trim())
      .flatMap((line, i) =>
        normalizeBlock({
          ...block,
          _key: `${block._key ?? 'md'}-line${i}`,
          children: [{ _key: `${block._key ?? 'md'}-line${i}-span`, _type: 'span', text: line, marks: [] }],
          markDefs: [],
        }),
      )
  }

  const heading = text.match(/^\s*(#{1,6})\s+/)
  if (heading) {
    const level = Math.min(heading[1].length, 4)
    return [parseInlineMarkdown({ ...stripLeading(block, heading[0].length), style: `h${level}` })]
  }
  const quote = text.match(/^\s*>\s+/)
  if (quote) {
    return [parseInlineMarkdown({ ...stripLeading(block, quote[0].length), style: 'blockquote' })]
  }
  const bullet = text.match(/^\s*[-*+]\s+/)
  if (bullet && !/^\s*([-*_])(\s*\1){2,}\s*$/.test(text)) {
    return [
      parseInlineMarkdown({
        ...stripLeading(block, bullet[0].length),
        listItem: 'bullet',
        level: 1,
      }),
    ]
  }
  const numbered = text.match(/^\s*\d{1,3}[.)]\s+/)
  if (numbered) {
    return [
      parseInlineMarkdown({
        ...stripLeading(block, numbered[0].length),
        listItem: 'number',
        level: 1,
      }),
    ]
  }
  if (/^\s*([-*_])(\s*\1){2,}\s*$/.test(text)) {
    return [{ _key: block._key, _type: 'separator' }]
  }
  return [parseInlineMarkdown(block)]
}

export function normalizeMarkdownBlocks(value: PortableTextBlock[]): PortableTextBlock[] {
  return (value as MdBlock[]).flatMap(normalizeBlock) as PortableTextBlock[]
}

// ─── Wrapper Component ────────────────────────────────────────────────────────

interface CustomPortableTextProps {
  value: PortableTextBlock[]
  className?: string
}

export function CustomPortableText({ value, className }: CustomPortableTextProps) {
  return (
    <div className={cn(
      "mx-auto max-w-[70ch]",
      // Visually bind lists to their preceding headings without merging semantic blocks
      "[&>h1+ul]:-mt-4 [&>h1+ol]:-mt-4",
      "[&>h2+ul]:-mt-2 [&>h2+ol]:-mt-2",
      "[&>h3+ul]:-mt-2 [&>h3+ol]:-mt-2",
      "[&>h4+ul]:-mt-2 [&>h4+ol]:-mt-2",
      className
    )}>
      <PortableText value={normalizeMarkdownBlocks(value)} components={customComponents} />
    </div>
  )
}
