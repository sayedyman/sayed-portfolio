import { notFound } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { StoriesQuoteFooter } from "@/components/stories/StoryLanguage";
import { ChapterReader } from "@/components/stories/ChapterReader";
import { getStoriesData, getStoryData, getChapterBody, loc } from "@/lib/sanity/queries/stories";
import { JsonLd } from "@/components/seo/JsonLd";
import { SITE_URL, localizedUrl } from "@/config/site";
import { storyPageMetadata } from "../../seo";

// Novels/chapters added in Sanity after a deploy must render on demand;
// the [locale] layout sets dynamicParams=false, so opt back in here.
export const dynamicParams = true;
export const revalidate = 60;

export async function generateStaticParams() {
  const data = await getStoriesData();
  return data.stories.flatMap((s) =>
    s.chapters
      .filter((ch) => ch.status === "available")
      .map((ch) => ({ slug: s.slug, chapter: `chapter-${ch.number}` }))
  );
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string; chapter: string }> }) {
  const { locale, slug, chapter } = await params;
  const { story } = await getStoryData(slug);
  const num = Number(chapter.replace("chapter-", ""));
  const ch = story?.chapters.find((c) => c.number === num);
  if (!story || !ch) return {};
  const seo = locale === "en" ? ch.seo.en : ch.seo.ar;
  return storyPageMetadata({
    locale,
    path: `/stories/${slug}/chapter-${num}`,
    title: seo.title || `${loc(ch.kicker, locale)}: ${loc(ch.title, locale)} | ${loc(story.title, locale)}`,
    description: seo.description || loc(ch.teaser, locale),
    image: seo.image || ch.openerImage || story.cover || undefined,
    type: "article",
  });
}

export default async function ChapterPage({ params }: { params: Promise<{ locale: string; slug: string; chapter: string }> }) {
  const { locale, slug, chapter } = await params;
  const en = locale === "en";
  const num = Number(chapter.replace("chapter-", ""));
  const [{ story }, body] = await Promise.all([
    getStoryData(slug),
    getChapterBody(slug, num),
  ]);
  const ch = story?.chapters.find((c) => c.number === num);
  if (!story || !ch || ch.status !== "available") notFound();
  const next = story.chapters.find((c) => c.number === num + 1);

  const chapterUrl = localizedUrl(locale, `/stories/${story.slug}/chapter-${num}`);
  return (
    <div dir={en ? "ltr" : "rtl"} className="stories-page bg-background text-foreground">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Chapter",
          name: `${loc(ch.kicker, locale)}: ${loc(ch.title, locale)}`,
          description: loc(ch.teaser, locale),
          image: ch.openerImage || story.cover || undefined,
          inLanguage: en ? "en" : "ar",
          position: ch.number,
          url: chapterUrl,
          mainEntityOfPage: { "@type": "WebPage", "@id": chapterUrl },
          author: {
            "@type": "Person",
            "@id": `${SITE_URL}/#person`,
            name: "Sayed Ayman Elghanam",
          },
          isPartOf: {
            "@type": "Book",
            name: loc(story.title, locale),
            url: localizedUrl(locale, `/stories/${story.slug}`),
          },
          dateModified: ch.updatedAt || story.updatedAt || story.publishedAt,
        }}
      />
      <section className="mx-auto max-w-3xl px-5 pt-36 pb-24">
        <Link href={`/stories/${story.slug}`} className="text-amber-700 dark:text-amber-400 hover:text-amber-800 dark:hover:text-amber-300">{en ? "← Back to the novel" : "← العودة إلى صفحة الرواية"}</Link>
        <ChapterReader
          locale={locale}
          chapterTitleAr={ch.title.ar}
          chapterTitleEn={ch.title.en}
          storyTitleAr={story.title.ar}
          storySubtitleAr={story.subtitle.ar}
          storyTitleEn={story.title.en}
          storySubtitleEn={story.subtitle.en}
          openerImage={ch.openerImage}
          openerAlt={en ? `Opener of ${ch.title.en}` : `افتتاحية ${ch.kicker.ar}: ${ch.title.ar}`}
          pdf={ch.pdf}
          bodyAr={body.ar}
          bodyEn={body.en}
        />
        <nav className="mt-14 flex items-center justify-between gap-4 border-t border-black/10 dark:border-white/10 pt-8">
          <Link href={`/stories/${story.slug}`} className="rounded-xl border border-black/15 dark:border-white/15 px-6 py-3 transition hover:border-amber-500/60 hover:text-amber-800 dark:hover:text-amber-300">
            {en ? "All chapters" : "كل الفصول"}
          </Link>
          <span className="text-sm text-neutral-600 dark:text-neutral-400">{num} / {story.chapters.length}</span>
          {next?.status === "available" ? (
            <Link href={`/stories/${story.slug}/chapter-${next.number}`} className="rounded-xl border border-black/15 dark:border-white/15 px-6 py-3 transition hover:border-amber-500/60 hover:text-amber-800 dark:hover:text-amber-300">
              {en ? "Next chapter →" : "الفصل التالي ←"}
            </Link>
          ) : (
            <span className="cursor-not-allowed rounded-xl border border-black/10 dark:border-white/10 px-6 py-3 text-neutral-600 dark:text-neutral-400">
              {en ? "Next chapter · Coming soon" : "الفصل التالي · قريبًا"}
            </span>
          )}
        </nav>
        {ch.pdf && (
        <a href={ch.pdf} download className="mt-6 inline-block rounded-xl bg-amber-400 px-7 py-3 font-bold text-black transition hover:bg-amber-300">
          {en ? "Download chapter as PDF" : "تحميل الفصل بصيغة PDF"}
        </a>)}
      </section>

      <StoriesQuoteFooter locale={locale} quote={story.quote} />
    </div>
  );
}
