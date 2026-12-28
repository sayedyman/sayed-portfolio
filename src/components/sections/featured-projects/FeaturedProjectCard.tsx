import Image from 'next/image'
import { ArrowUpRight } from 'lucide-react'
import { useTranslations, useLocale } from 'next-intl'
import type { SanityFeaturedProject } from '@/types'
import { urlFor } from '@/lib/sanity/image'
import { pickLocale, type Locale } from '@/lib/sanity/locale'

// Fallback gradients allowed for a project card without a cover image
// (SEC-AUD1-017 / SEC-AUD2-022). The CMS string is never interpolated into
// className directly: only these exact values pass through, anything else
// falls back to the default gradient. The two CMS values are the distinct
// imageGradient values in the live dataset (7 Dec 2026); a new gradient
// must be added here first. Keep in sync with ProjectsClient.tsx.
const ALLOWED_IMAGE_GRADIENTS = new Set([
  'from-[#050816] via-[#0F2D8F] to-[#111827]',
  'from-[#111] via-[#161616] to-[#050505]',
])
const DEFAULT_IMAGE_GRADIENT = 'from-[#0F1115] via-[#171A21] to-[#050816]'

function resolveImageGradient(value: string | undefined): string {
  return value !== undefined && ALLOWED_IMAGE_GRADIENTS.has(value)
    ? value
    : DEFAULT_IMAGE_GRADIENT
}

export function FeaturedProjectCard({
  project,
  colClass,
  aspectClass,
}: {
  project: SanityFeaturedProject
  colClass: string
  aspectClass: string
}) {
  const tCommon = useTranslations('common')
  const siteLocale: Locale = useLocale() === "ar" ? "ar" : "en";
  const coverSource = project.homepageCover ?? project.coverImage
  const hasImage = !!coverSource?.asset
  const isComingSoon = !!project.comingSoon
  // Locale title with English fallback (§11 FE-03, F3). The projectType
  // label stays English in both locales (OQ3: no projectTypeAr exists).
  const displayTitle = pickLocale(project.title, project.titleAr, siteLocale) ?? project.title

  const CardWrapper = isComingSoon ? 'div' : 'a'
  const wrapperProps = isComingSoon
    ? {
        className: `${colClass} group block cursor-default transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1.5 motion-reduce:transition-none motion-reduce:hover:translate-y-0`,
        'aria-disabled': true,
      }
    : {
        href: project.behanceUrl || '#',
        target: project.behanceUrl ? '_blank' : undefined,
        rel: 'noopener noreferrer',
        className: `${colClass} group cursor-pointer block touch-active transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1.5 motion-reduce:transition-none motion-reduce:hover:translate-y-0`,
      }

  return (
    <CardWrapper {...wrapperProps}>
      <div className={`relative ${aspectClass} mb-6 overflow-hidden bg-secondary rounded-xl`}>
        {!isComingSoon && (
          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-700 z-10 flex items-center justify-center">
            <div className="translate-y-4 group-hover:translate-y-0 opacity-0 group-hover:opacity-100 transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] flex items-center gap-2 bg-[#FFE500] hover:bg-[#FFE500]/90 text-black px-6 py-3 rounded-full text-xs font-semibold tracking-widest uppercase">
              {tCommon('viewOnBehance')} <ArrowUpRight className="w-4 h-4 rtl:-scale-x-100" />
            </div>
          </div>
        )}
        {isComingSoon && (
          <div className="absolute inset-0 bg-background/20 dark:bg-black/20 z-10 flex items-center justify-center pointer-events-none">
            <div className="bg-background/60 dark:bg-black/50 backdrop-blur-sm text-foreground/90 dark:text-white/90 border border-border/50 dark:border-white/10 px-6 py-3 rounded-full text-xs font-semibold tracking-widest uppercase">
              {tCommon('comingSoon')}
            </div>
          </div>
        )}
        
        <div className="absolute top-4 end-4 z-20 text-[9px] tracking-[0.25em] uppercase font-medium text-foreground/80 dark:text-white/80 border border-border/50 dark:border-white/10 bg-background/60 dark:bg-black/40 backdrop-blur-md px-3 py-1.5 rounded-full pointer-events-none">
          {project.projectType ?? (project.tags && project.tags[0]) ?? project.category ?? tCommon('defaultProjectType')}
        </div>

        {hasImage ? (
          <Image
            src={urlFor(coverSource!).width(900).url()}
            alt={project.homepageCover?.alt || project.coverImage?.alt || displayTitle}
            fill
            className={`object-contain transition-all duration-1000 ease-[cubic-bezier(0.16,1,0.3,1)] ${
              isComingSoon 
                ? 'blur-[3px] brightness-[0.75] scale-[1.01] group-hover:scale-[1.02]' 
                : 'group-hover:blur-[2px] group-hover:scale-[1.01]'
            }`}
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 58vw, 700px"
          />
        ) : (
          <div className={`absolute inset-0 bg-gradient-to-br ${resolveImageGradient(project.imageGradient)} flex items-center justify-center border border-border/50 rounded-xl`}>
            <span className="text-muted-foreground/30 font-heading text-4xl">{displayTitle}</span>
          </div>
        )}
      </div>
      <div className="flex items-center justify-between">
        <div className="min-w-0 pe-4">
          <h3 className={`text-2xl font-heading font-medium mb-2 transition-colors break-words [overflow-wrap:anywhere] ${isComingSoon ? 'text-muted-foreground' : 'group-hover:text-primary'}`}>{displayTitle}</h3>
          <p className="text-muted-foreground">{project.category ?? tCommon('defaultCategory')}</p>
        </div>
        {!isComingSoon && (
          <div className="w-12 h-12 rounded-full border border-border flex items-center justify-center transition-colors group-hover:bg-primary group-hover:text-primary-foreground group-hover:border-primary shrink-0">
            <ArrowUpRight className="w-5 h-5 rtl:-scale-x-100" />
          </div>
        )}
      </div>
    </CardWrapper>
  )
}
