import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Link } from '@/i18n/navigation'
import { ArrowLeft } from 'lucide-react'
import { setRequestLocale, getTranslations } from 'next-intl/server';
import { Container } from '@/components/layout/Container'
import { getArticle, getAllArticleSlugs } from '@/lib/sanity/queries'
import { pickLocale, type Locale } from '@/lib/sanity/locale'
import { urlFor } from '@/lib/sanity/image'
import { JsonLd } from '@/components/seo/JsonLd'
import { ArticleReader } from '@/components/article/ArticleReader'
import { SITE_URL, localizedPath, localizedUrl, openGraphLocale } from '@/config/site'

export const revalidate = 60

// ─── Static params ────────────────────────────────────────────────────────────

export async function generateStaticParams() {
  const slugs = await getAllArticleSlugs()
  return slugs
    .filter((s) => s && s.slug)
    .map((s) => ({ slug: s.slug }))
}

// ─── SEO metadata ─────────────────────────────────────────────────────────────

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>
}): Promise<Metadata> {
  const { locale, slug } = await params
  setRequestLocale(locale)
  const article = await getArticle(slug)
  if (!article) {
    const t = await getTranslations("articles");
    return { title: t("notFoundTitle") };
  }

  // The [locale] segment only ever yields 'en' | 'ar' (dynamicParams = false
  // in the locale layout, which 404s anything else via hasLocale).
  const loc = locale as Locale;

  const ogImageUrl = article.coverImage?.asset
    ? urlFor(article.coverImage).width(1200).height(630).url()
    : undefined;

  // Locale SEO fields with symmetric fallback (pickLocale); the plain-string
  // title goes through the locale title template ("%s | Sayed Elghanam" /
  // "%s | سيد الغنام"). The SEO titles carry no name suffix of their own.
  const title =
    pickLocale(article.seoTitle, article.seoTitleAr, loc) ??
    pickLocale(article.title, article.titleAr, loc);
  const description =
    pickLocale(article.seoDescription, article.seoDescriptionAr, loc) ??
    pickLocale(article.excerpt, article.excerptAr, loc) ??
    undefined;
  const path = `/articles/${slug}`;
  const url = localizedUrl(locale, path);

  return {
    title,
    description,
    alternates: {
      canonical: localizedPath(locale, path),
      languages: {
        en: localizedPath('en', path),
        ar: localizedPath('ar', path),
        'x-default': localizedPath('en', path),
      },
    },
    openGraph: {
      type: 'article',
      locale: openGraphLocale(locale),
      title,
      description,
      url,
      siteName: 'Sayed Elghanam Portfolio',
      images: ogImageUrl ? [{ url: ogImageUrl }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ogImageUrl ? [ogImageUrl] : undefined,
    }
  }
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default async function ArticlePage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params
  setRequestLocale(locale)
  const tc = await getTranslations("common");
  // ar-EG with Latin digits (OQ5): "6 ديسمبر 2026".
  const dateLocale = locale === "ar" ? "ar-EG-u-nu-latn" : "en-US";
  
  if (!slug) {
    if (process.env.NODE_ENV !== 'production') {
      console.log(`[Debug] Article rendering failed: Missing slug param.`)
    }
    notFound()
  }

  const article = await getArticle(slug)

  if (!article) {
    if (process.env.NODE_ENV !== 'production') {
      console.log(`[Debug] Article not found for slug "${slug}". Verify it is natively published and not archived.`)
    }
    notFound()
  }
  
  const dateObj = new Date(article.publishedAt || '')
  const formattedDate = isNaN(dateObj.getTime()) 
    ? '' 
    : new Intl.DateTimeFormat(dateLocale, { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'Africa/Cairo' }).format(dateObj)

  return (
    <div className="relative min-h-[100dvh] bg-background pb-32">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          // Headline/description in the article (URL-locale) language, with
          // the same symmetric fallback as the metadata above.
          "headline": pickLocale(article.title, article.titleAr, locale as Locale),
          "description": pickLocale(article.excerpt, article.excerptAr, locale as Locale),
          "image": article.coverImage?.asset ? urlFor(article.coverImage).width(1200).url() : undefined,
          "mainEntityOfPage": {
            "@type": "WebPage",
            "@id": localizedUrl(locale, `/articles/${slug}`)
          },
          "url": localizedUrl(locale, `/articles/${slug}`),
          "author": {
            "@type": "Person",
            "@id": `${SITE_URL}/#person`,
            "name": "Sayed Ayman Elghanam"
          },
          "publisher": {
            "@type": "Person",
            "@id": `${SITE_URL}/#person`,
            "name": "Sayed Ayman Elghanam"
          },
          "datePublished": article.publishedAt,
          "dateModified": article._updatedAt || article.publishedAt
        }}
      />
      <Container>
        <div className="pt-32 max-w-3xl mx-auto">
          {/* Back nav (site chrome: stays in the page locale, never flips) */}
          <Link
            href="/articles"
            className="inline-flex items-center gap-2 text-xs font-medium tracking-widest uppercase text-muted-foreground hover:text-foreground touch-active transition-colors duration-300 mb-16 py-2"
          >
            <ArrowLeft className="w-4 h-4 rtl:-scale-x-100" />
            {tc("allArticles")}
          </Link>
        </div>

        {/* Article content: meta, title, excerpt, cover, body, tags. Renders
            the URL locale's language first; the in-article toggle flips only
            this reader (plan ADR-03, AC2). */}
        <ArticleReader
          article={article}
          locale={locale === "ar" ? "ar" : "en"}
          formattedDate={formattedDate}
        />
      </Container>
    </div>
  )
}
