import { notFound } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { getStory, stories } from "@/data/stories";
import { StoriesQuoteFooter } from "@/components/stories/StoryLanguage";
import { ChapterReader } from "@/components/stories/ChapterReader";
import { chapterOneBodyEn } from "@/data/chapter-one-en";

export function generateStaticParams() {
  return stories.flatMap((s) =>
    s.chapters
      .filter((ch) => ch.status === "available")
      .map((ch) => ({ slug: s.slug, chapter: `chapter-${ch.number}` }))
  );
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string; chapter: string }> }) {
  const { slug, chapter } = await params;
  const story = getStory(slug);
  const num = Number(chapter.replace("chapter-", ""));
  const ch = story?.chapters.find((c) => c.number === num);
  if (!story || !ch) return {};
  return { title: `${ch.kicker}: ${ch.title} | ${story.title}`, description: ch.teaser };
}

export default async function ChapterPage({ params }: { params: Promise<{ locale: string; slug: string; chapter: string }> }) {
  const { locale, slug, chapter } = await params;
  const en = locale === "en";
  const story = getStory(slug);
  const num = Number(chapter.replace("chapter-", ""));
  const ch = story?.chapters.find((c) => c.number === num);
  if (!story || !ch || ch.status !== "available") notFound();

  return (
    <div dir={en ? "ltr" : "rtl"} className="stories-dark bg-[#0a0906] text-neutral-100">
      <section className="mx-auto max-w-3xl px-5 pt-36 pb-24">
        <Link href={`/stories/${story.slug}`} className="text-amber-400 hover:text-amber-300">{en ? "← Back to the novel" : "← العودة إلى صفحة الرواية"}</Link>
        <ChapterReader
          story={story}
          locale={locale}
          chapterTitleAr={ch.title}
          chapterTitleEn="The Door That Defeated the Designer"
          openerImage={ch.openerImage}
          openerAlt={`افتتاحية ${ch.kicker}: ${ch.title}`}
          pdf={ch.pdf}
          bodyAr={story.chapterOneBody}
          bodyEn={chapterOneBodyEn}
        />
        <nav className="mt-14 flex items-center justify-between gap-4 border-t border-white/10 pt-8">
          <Link href={`/stories/${story.slug}`} className="rounded-xl border border-white/15 px-6 py-3 transition hover:border-amber-500/60 hover:text-amber-300">
            {en ? "All chapters" : "كل الفصول"}
          </Link>
          <span className="text-sm text-neutral-400">١ / ١٦</span>
          <span className="cursor-not-allowed rounded-xl border border-white/10 px-6 py-3 text-neutral-400" title="الفصل الثاني قريبًا">
            {en ? "Next chapter · Coming soon" : "الفصل التالي · قريبًا"}
          </span>
        </nav>
        {ch.pdf && (
        <a href={ch.pdf} download className="mt-6 inline-block rounded-xl bg-amber-400 px-7 py-3 font-bold text-black transition hover:bg-amber-300">
          {en ? "Download chapter as PDF" : "تحميل الفصل بصيغة PDF"}
        </a>)}
      </section>

      <StoriesQuoteFooter locale={locale} />
    </div>
  );
}
