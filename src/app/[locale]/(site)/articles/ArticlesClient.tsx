"use client"

import { useTranslations, useLocale } from 'next-intl'
import { motion } from 'framer-motion'
import { Link } from '@/i18n/navigation'
import Image from 'next/image'
import { ArrowUpRight } from 'lucide-react'
import { Container } from '@/components/layout/Container'
import { Grid } from '@/components/layout/Grid'
import type { SanityArticle } from '@/types'
import { urlFor } from '@/lib/sanity/image'
import { pickLocale, type Locale } from '@/lib/sanity/locale'

export function ArticlesClient({ articles }: { articles: SanityArticle[] }) {
  const t = useTranslations("articles");
  const locale = useLocale();
  const siteLocale: Locale = locale === "ar" ? "ar" : "en";
  // ar-EG with Latin digits (OQ5): "6 ديسمبر 2026".
  const dateLocale = siteLocale === "ar" ? "ar-EG-u-nu-latn" : "en-US";
  return (
    <div className="min-h-[100dvh] bg-background pt-32 md:pt-48 pb-24 md:pb-48">
      {/* HEADER */}
      <Container className="mb-24 md:mb-32">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        >
          <h1 className="text-[clamp(3rem,8vw,7rem)] font-heading font-medium tracking-tighter leading-[0.9] uppercase mb-6 text-foreground">
            {t("titleLine1")}<br className="hidden md:block" />{t("titleLine2")}
          </h1>
          <p className="text-xl md:text-2xl text-muted-foreground max-w-2xl leading-relaxed">
            {t("intro")}
          </p>
        </motion.div>
      </Container>

      {/* ARTICLES LISTING */}
      <Container>
        <div className="flex flex-col gap-20 md:gap-32">
          {articles.length === 0 ? (
            <div className="py-24 md:py-32 flex flex-col items-center justify-center text-center mt-10 md:mt-16">
              <h2 className="text-3xl md:text-4xl font-heading font-medium tracking-tight mb-4 text-foreground uppercase">
                {t("emptyTitle")}
              </h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
                {t("emptyText")}
              </p>
            </div>
          ) : (
            articles.map((article, i) => {
              const slug = article.slug?.current ?? '#'
              const cardSource = article.cardImage ?? article.coverImage
              const hasImage = !!cardSource?.asset
              // Locale title/excerpt with English fallback (§11 FE-03, F3);
              // locale reading time as readingTimeAr ?? readingTime in Arabic.
              const displayTitle = pickLocale(article.title, article.titleAr, siteLocale) ?? article.title
              const displayExcerpt = pickLocale(article.excerpt, article.excerptAr, siteLocale)
              const readingTime = siteLocale === "ar"
                ? Math.max(1, article.readingTimeAr ?? article.readingTime ?? 1)
                : Math.max(1, article.readingTime ?? 1)
              
              // Formatting date
              const dateObj = new Date(article.publishedAt || '')
              const formattedDate = isNaN(dateObj.getTime()) 
                ? '' 
                : new Intl.DateTimeFormat(dateLocale, { month: 'short', year: 'numeric', timeZone: 'Africa/Cairo' }).format(dateObj)

              return (
                <Link key={article._id} href={`/articles/${slug}`} className="group block border-t border-black/5 dark:border-white/10 pt-10 md:pt-16">
                  <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-100px" }}
                    transition={{ duration: 0.8, delay: i * 0.1, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <Grid className="items-start gap-y-8">
                      
                      {/* Left Meta Column (Desktop) */}
                      <div className="col-span-4 md:col-span-3 lg:col-span-2 md:pt-2">
                        <div className="flex flex-row md:flex-col flex-wrap gap-4 md:gap-3 text-[10px] font-medium tracking-[0.2em] uppercase text-muted-foreground">
                          {formattedDate && <span>{formattedDate}</span>}
                          {article.category && (
                            <span className="text-accent-text">{article.category}</span>
                          )}
                          <span className="opacity-50">{t("minRead", { count: readingTime })}</span>
                          {article.isEssay && (
                            <span className="opacity-50 border border-black/10 dark:border-white/20 px-2 py-0.5 rounded-sm inline-flex w-max mt-2">{t("essay")}</span>
                          )}
                        </div>
                      </div>

                      {/* Right Content Column */}
                      <div className="col-span-4 md:col-span-9 lg:col-span-10">
                        <div className="flex flex-col lg:flex-row gap-8 lg:gap-16 items-start">
                          
                          {/* Text Content */}
                          <div className="flex-1 min-w-0 order-2 lg:order-1 max-w-3xl">
                            <h2 className="text-[clamp(1.5rem,4vw,2.5rem)] font-heading font-medium leading-[1.1] mb-6 text-foreground group-hover:text-accent-text transition-colors duration-500 break-words [overflow-wrap:anywhere]">
                              {displayTitle}
                            </h2>
                            {displayExcerpt && (
                              <p className="text-lg md:text-xl text-muted-foreground leading-relaxed mb-8">
                                {displayExcerpt}
                              </p>
                            )}
                            
                            <div className="flex items-center gap-3 text-xs font-semibold tracking-widest uppercase text-foreground/80 group-hover:text-accent-text transition-colors duration-500">
                              {t("readArticle")}
                              <div className="w-8 h-8 rounded-full border border-border/50 flex items-center justify-center group-hover:border-accent-text group-hover:bg-accent-text/5 transition-all duration-500 group-hover:-translate-y-1 ltr:group-hover:translate-x-1 rtl:group-hover:-translate-x-1">
                                <ArrowUpRight className="w-3 h-3 rtl:-scale-x-100" />
                              </div>
                            </div>
                          </div>

                          {/* Optional Image */}
                          {hasImage && (
                            <div className="order-1 lg:order-2 w-full lg:w-[40%] xl:w-[45%] flex-shrink-0">
                              <div className="relative aspect-[16/9] lg:aspect-[4/3] w-full overflow-hidden rounded-sm bg-secondary">
                                <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity duration-700 z-10 pointer-events-none mix-blend-overlay" />
                                <Image
                                  src={urlFor(cardSource!).width(800).height(600).url()}
                                  alt={cardSource?.alt || displayTitle}
                                  fill
                                  className="object-cover transition-transform duration-1000 group-hover:scale-[1.03]"
                                  sizes="(max-width: 1024px) 100vw, 45vw"
                                />
                              </div>
                            </div>
                          )}

                        </div>
                      </div>
                      
                    </Grid>
                  </motion.div>
                </Link>
              )
            })
          )}
        </div>
      </Container>
    </div>
  )
}
