import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { StoriesQuoteFooter } from "@/components/stories/StoryLanguage";
import { StoryInline } from "@/components/stories/StoryMarkdown";
import { getStoriesData, getFeaturedStory, loc } from "@/lib/sanity/queries/stories";
import { storyPageMetadata } from "./seo";

export const revalidate = 60;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const data = await getStoriesData();
  const seo = locale === "en" ? data.seo.en : data.seo.ar;
  return storyPageMetadata({
    locale,
    path: "/stories",
    title: seo.title,
    description: seo.description,
    image: seo.image,
  });
}

export default async function StoriesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const en = locale === "en";
  const data = await getStoriesData();
  // Featured hero: score = views + fading recency boost. The All Novels
  // grid below stays in fixed order of addition and never moves by views.

  const story = await getFeaturedStory(data);
  return (
    <div dir={en ? "ltr" : "rtl"} className="stories-page bg-background text-foreground">
      <section className="mx-auto max-w-6xl px-5 pt-36 pb-16 text-center">
        <p className="text-sm tracking-widest text-amber-700 dark:text-amber-400">Books &amp; Stories</p>
        <h1 className="mt-4 text-4xl font-extrabold stories-title leading-[1.55] md:text-6xl md:leading-[1.45]">
          {en ? <>Design books... <span className="text-amber-700 dark:text-amber-400">as novels</span></> : <>كتب تصميم... <span className="text-amber-700 dark:text-amber-400">بس روايات</span></>}
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-lg leading-9 text-neutral-700 dark:text-neutral-300">
          {en ? "Arabic novels inspired by design and UX books, where concepts become gripping stories you live before you learn their names." : "روايات عربية مستوحاة من كتب التصميم وتجربة المستخدم، حيث تتحول المفاهيم إلى قصص مشوقة تعيشها قبل أن تتعلم أسماءها."}
        </p>
      </section>

      {!story ? (
        <section className="mx-auto max-w-2xl px-5 pb-24 text-center">
          <span className="rounded-full bg-black/10 dark:bg-white/10 px-3 py-1 text-xs font-bold text-neutral-700 dark:text-neutral-300">{en ? "Coming soon" : "قريبًا"}</span>
          <p className="mt-5 text-lg leading-9 text-neutral-600 dark:text-neutral-400">{en ? "The novels are on their way. The first story will appear here soon." : "الروايات في الطريق، وأول قصة هتظهر هنا قريبًا."}</p>
        </section>
      ) : (
      <>
      <section className="mx-auto grid max-w-6xl items-center gap-10 px-5 pb-20 md:grid-cols-2">
        <div className="mx-auto w-full max-w-md overflow-hidden rounded-2xl shadow-[0_30px_80px_rgba(0,0,0,0.25)] dark:shadow-[0_30px_80px_rgba(0,0,0,0.7)] ring-1 ring-amber-500/30">
          <Image src={story.cover} alt={en ? `Cover of ${story.title.en}` : `غلاف رواية ${story.title.ar}`} width={900} height={1273} className="h-auto w-full" priority />
        </div>
        <div>
          <span className="inline-block rounded-full border border-amber-500/60 px-4 py-1 text-sm text-amber-700 dark:text-amber-300">{en ? "Educational novel · in Arabic" : "رواية تعليمية"}</span>
          <h2 className="mt-5 text-4xl font-extrabold stories-title leading-[1.55] md:text-5xl md:leading-[1.45]">{loc(story.title, locale)}</h2>
          <p className="mt-3 text-neutral-600 dark:text-neutral-400">{loc(story.subtitle, locale)} · {loc(story.sourceBook, locale)}</p>
          <p className="mt-6 text-lg leading-9 text-neutral-800 dark:text-neutral-200"><StoryInline text={loc(story.blurb, locale)} /></p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link href={`/stories/${story.slug}`} className="rounded-xl bg-amber-400 px-7 py-3 font-bold text-black transition hover:bg-amber-300">
              {en ? "View the novel" : "عرض الرواية"}
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 pb-24">
        <h2 className="mb-6 text-2xl font-bold">{en ? "All novels" : "جميع الروايات"}</h2>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {data.stories.map((s) => (
            <Link key={s.slug} href={`/stories/${s.slug}`} className="group overflow-hidden rounded-2xl bg-black/5 dark:bg-white/5 ring-1 ring-black/10 dark:ring-white/10 transition hover:ring-amber-500/50">
              <Image src={s.cover} alt={en ? `Cover of ${s.title.en}` : `غلاف رواية ${s.title.ar}`} width={600} height={849} className="h-72 w-full object-cover object-top" />
              <div className="p-5">
                <span className="rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                  {s.status === "completed" ? (en ? "Completed" : "مكتملة") : (en ? "Ongoing" : "مستمرة")}
                </span>
                <h3 className="mt-3 text-xl font-bold group-hover:text-amber-800 dark:hover:text-amber-300">{loc(s.title, locale)}</h3>
                <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400"><StoryInline text={loc(s.blurb, locale)} /></p>
              </div>
            </Link>
          ))}
          <div className="flex min-h-72 flex-col items-center justify-center rounded-2xl border border-dashed border-black/15 dark:border-white/15 bg-black/[0.02] dark:bg-white/[0.02] p-8 text-center">
            <span className="rounded-full bg-black/10 dark:bg-white/10 px-3 py-1 text-xs font-bold text-neutral-700 dark:text-neutral-300">{en ? "Coming soon" : "قريبًا"}</span>
            <p className="mt-4 text-lg font-bold text-neutral-700 dark:text-neutral-300">{en ? "A novel to come" : "رواية قادمة"}</p>
            <p className="mt-1 text-sm text-neutral-500">{en ? "Another design book turning into a story..." : "كتاب تصميم آخر يتحول إلى قصة..."}</p>
          </div>
        </div>
      </section>
      </>
      )}

      <StoriesQuoteFooter locale={locale} quote={data.pageQuote} />
    </div>
  );
}
