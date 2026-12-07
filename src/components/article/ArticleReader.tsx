"use client";

import { useState, type CSSProperties } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { CustomPortableText } from "@/components/portable-text/CustomPortableText";
import { ArticleToggle } from "./ArticleToggle";
import { pickLocale, hasBothLanguages, type Locale } from "@/lib/sanity/locale";
import type { SanityArticleDetail } from "@/types";
import { urlFor } from "@/lib/sanity/image";

// Renders one article language at a time. The flip is local client state
// only: it never touches the URL, the site chrome, localStorage, or a
// cookie, so leaving the page or reloading always renders the URL locale's
// language again (plan ADR-03, AC2). The toggle shows only when the article
// exists in both languages, decided on the body pair so a flip never shows
// one language's title over the other language's body [D6].
//
// The content wrapper carries dir/lang of the CURRENT article language,
// not the page chrome (§16). When the article language is Arabic, the
// Arabic faces are scoped to the wrapper with the same three
// custom properties FE-01's html[lang="ar"] rule sets, so flipped Arabic
// renders in Alexandria / IBM Plex Sans Arabic even on the English page.
// (Flipped the other way, English on an Arabic page keeps the page's
// Arabic faces, whose Latin glyphs render correctly.)
const ARABIC_FONT_VARS = {
  "--font-sans": "var(--font-arabic-sans)",
  "--font-heading": '"Alexandria", var(--font-arabic-sans)',
  "--font-editorial": '"Alexandria", var(--font-arabic-sans)',
} as CSSProperties;

export function ArticleReader({
  article,
  locale,
  formattedDate,
}: {
  article: SanityArticleDetail;
  locale: Locale;
  formattedDate: string;
}) {
  const t = useTranslations("articles");
  const [articleLang, setArticleLang] = useState<Locale>(locale);
  const showToggle = hasBothLanguages(article.body, article.bodyAr);

  const title = pickLocale(article.title, article.titleAr, articleLang) ?? article.title;
  const excerpt = pickLocale(article.excerpt, article.excerptAr, articleLang);
  const body = pickLocale(article.body, article.bodyAr, articleLang);
  // Reading time belongs to the SITE, not the displayed article body:
  // Sayed (8 Dec 2026) decided the whole meta row (category, date,
  // reading time, toggle) follows the site locale and must not change when
  // the article is flipped, so the value is computed from `locale` (the
  // page locale), not `articleLang`.
  const readingTime =
    locale === "ar"
      ? Math.max(1, article.readingTimeAr ?? article.readingTime ?? 1)
      : Math.max(1, article.readingTime ?? 1);
  const dir = articleLang === "ar" ? "rtl" : "ltr";
  // The meta row also belongs to the SITE: it keeps the page locale's
  // direction (Sayed, 8 Dec 2026), so the toggle stays on the site's side
  // (left on an Arabic site, right on an English site) and the category /
  // date / reading time stay on the other side, no matter which language
  // the article itself is flipped to. The outer wrapper's dir/lang still
  // follow articleLang, so the title/excerpt/body/cover flip as before.
  const siteDir = locale === "ar" ? "rtl" : "ltr";

  return (
    <div dir={dir} lang={articleLang} style={articleLang === "ar" ? ARABIC_FONT_VARS : undefined}>
      <div className="pb-16 md:pb-24 max-w-3xl mx-auto">
        {/* Meta + in-article toggle (§16: the toggle sits with the meta).
            dir is the SITE locale (see siteDir above): the meta row must
            not flip when the article language is toggled. */}
        <div dir={siteDir} className="flex flex-wrap items-center gap-3 text-[10px] font-medium uppercase tracking-[0.2em] text-muted-foreground mb-8">
          {article.category && (
            <>
              <span className="text-primary">{article.category}</span>
              <span className="w-1 h-1 bg-border/50 rounded-full" />
            </>
          )}
          {formattedDate && (
            <>
              <span>{formattedDate}</span>
              <span className="w-1 h-1 bg-border/50 rounded-full" />
            </>
          )}
          {/* bdi keeps a leading digit in logical order in both directions:
              "9 MIN READ" must not reorder to "MIN READ 9" when the article
              is flipped to Arabic on the English page. */}
          <bdi>{t("minRead", { count: readingTime })}</bdi>
          {showToggle && (
            <span className="ms-auto">
              <ArticleToggle current={articleLang} onChange={setArticleLang} />
            </span>
          )}
        </div>

        <h1 className="text-[clamp(2.5rem,8vw,5rem)] font-heading font-medium leading-[1.05] tracking-tight mb-8 break-words [overflow-wrap:anywhere]">
          {title}
        </h1>

        {excerpt && (
          <p className="text-xl md:text-2xl text-muted-foreground leading-relaxed">
            {excerpt}
          </p>
        )}
      </div>

      {article.coverImage?.asset && (
        <div className="relative w-full aspect-[4/3] md:aspect-[21/9] max-w-[100vw] md:max-w-5xl mx-auto mb-16 md:mb-24 overflow-hidden rounded-none md:rounded-sm bg-secondary">
          <Image
            src={urlFor(article.coverImage).width(1600).height(900).url()}
            alt={article.coverImage?.alt || title}
            fill
            className="object-cover"
            priority
            sizes="(max-width: 1024px) 100vw, 1024px"
          />
        </div>
      )}

      {body && body.length > 0 && (
        <div className="px-4 md:px-0">
          {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
          <CustomPortableText value={body as any} />
        </div>
      )}

      {(article.tags && article.tags.length > 0) && (
        <div className="mx-auto max-w-2xl mt-24 pt-12 border-t border-border/20">
          <div className="flex flex-wrap gap-2">
            {article.tags.map((tag) => (
              <span key={tag} className="px-3 py-1 text-xs font-medium tracking-widest uppercase bg-secondary/50 text-muted-foreground rounded-sm break-words [overflow-wrap:anywhere]">
                {tag}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
