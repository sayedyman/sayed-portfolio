"use client";

import { useTranslations, useLocale } from "next-intl";
import { Container } from "@/components/layout/Container";
import { Grid } from "@/components/layout/Grid";
import { Section } from "@/components/layout/Section";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { CtaButton } from "@/components/ui/CtaButton";
import { Reveal } from "@/components/ui/Reveal";
import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { urlFor } from "@/lib/sanity/image";
import { pickLocale, type Locale } from "@/lib/sanity/locale";

import type { SanityArticle } from "@/types";

interface JournalSectionProps {
  articles: SanityArticle[];
}

export function JournalSection({ articles }: JournalSectionProps) {
  const t = useTranslations("journal");
  const tCommon = useTranslations("common");
  const siteLocale: Locale = useLocale() === "ar" ? "ar" : "en";
  // Arabic-only leading (Sayed, 8 Dec 2026): the looser journal title
  // leading is an Arabic readability fix; English keeps the original
  // main value.
  const isRTL = useLocale() === "ar";
  return (
    <Section id="journal" padding="xl" className="bg-background relative border-t border-border/10">
      <Container>
        <Grid>
          <div className="col-span-4 md:col-span-8 lg:col-span-12 flex flex-col md:flex-row md:items-end justify-between mb-16 gap-8">
            <SectionHeader
              title={
                <>
                  {t("titleLine1")}
                  <br />
                  <span className="text-foreground dark:text-white italic font-editorial">{t("titleLine2")}</span>
                </>
              }
              className="mb-0"
              titleClassName={
                isRTL
                  ? "uppercase tracking-tighter leading-[1.1]"
                  : "uppercase tracking-tighter leading-[0.9]"
              }
            />
            <div className="hidden md:flex">
              <CtaButton variant="secondary" href="/articles">
                {tCommon("allArticles")}
              </CtaButton>
            </div>
          </div>
          <div className="col-span-4 md:col-span-8 lg:col-span-12 grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-16">
            {articles?.slice(0, 2).map((article, index) => {
              const cardSource = article.cardImage ?? article.coverImage
              // Locale title/excerpt with English fallback (§11 FE-03, F3).
              const displayTitle = pickLocale(article.title, article.titleAr, siteLocale) ?? article.title
              const displayExcerpt = pickLocale(article.excerpt, article.excerptAr, siteLocale)
              return (
              <Reveal key={article.slug?.current} className={index === 1 ? "md:mt-24" : ""} delay={index * 0.12}>
              <Link
                href={`/articles/${article.slug?.current}`}
                className="group block transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1.5 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
                >
                <div className="relative aspect-[16/9] md:aspect-[4/3] bg-secondary/30 rounded-xl overflow-hidden mb-6">
                  {cardSource ? (
                  <Image
                    src={urlFor(cardSource).url()}
                  alt={cardSource?.alt || displayTitle}
                  fill
                  className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                />
              ) : (
                <div className="absolute inset-0 bg-gradient-to-br from-[#111] to-[#050505] flex items-center justify-center border border-border/50 rounded-xl">
                  <span className="text-muted-foreground/20 font-heading text-4xl">
                    {t("coverPlaceholder")}
                  </span>
                </div>
              )}

              <div className="absolute top-6 start-6 px-3 py-1 bg-background/50 lg:backdrop-blur-md border border-border/30 rounded-full text-[10px] font-medium uppercase tracking-widest z-20">
                  {article.category || t("defaultCategory")}
              </div>
            </div>

            <div className="flex flex-col gap-3 pe-4">
              <span className="text-[11px] text-muted-foreground font-medium tracking-widest">
                {t("eyebrow")}
              </span>

                <h3 className="text-2xl lg:text-3xl font-heading font-medium group-hover:text-primary transition-colors leading-tight">
                  {displayTitle}
                </h3>

                <p className="text-muted-foreground/80 line-clamp-2 mt-2 leading-relaxed">
                  {displayExcerpt}
                </p>
              </div>
          </Link>
              </Reveal>
              )
            })}
          </div>
          <div className="col-span-4 mt-12 md:hidden">
            <div className="w-full flex">
              <CtaButton variant="secondary" href="/articles" className="w-full">
                {tCommon("allArticles")}
              </CtaButton>
            </div>
          </div>
        </Grid>
      </Container>
    </Section>
  );
}
