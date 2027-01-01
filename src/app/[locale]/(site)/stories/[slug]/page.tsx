import Image from "next/image";
import { notFound } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { StoriesQuoteFooter } from "@/components/stories/StoryLanguage";
import { StoryMarkdown, StoryInline } from "@/components/stories/StoryMarkdown";
import { StoryViewsBadge } from "@/components/stories/StoryViews";
import { getStoriesData, getStoryData, loc } from "@/lib/sanity/queries/stories";
import { JsonLd } from "@/components/seo/JsonLd";
import { SITE_URL, localizedUrl } from "@/config/site";
import { storyPageMetadata } from "../seo";

// Novels/chapters added in Sanity after a deploy must render on demand;
// the [locale] layout sets dynamicParams=false, so opt back in here.
export const dynamicParams = true;
export const revalidate = 60;

export async function generateStaticParams() {
  const data = await getStoriesData();
  return data.stories.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  const { story } = await getStoryData(slug);
  if (!story) return {};
  const seo = locale === "en" ? story.seo.en : story.seo.ar;
  return storyPageMetadata({
    locale,
    path: `/stories/${slug}`,
    title: seo.title,
    description: seo.description,
    image: seo.image || story.cover || undefined,
    type: "book",
  });
}

// The novel page follows the site language (Arabic/English); there is no
// story-language switcher here — that lives inside the chapter reader.
export default async function StoryPage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  const en = locale === "en";
  const { data, story } = await getStoryData(slug);
  if (!story) notFound();
  const dir = en ? "ltr" : "rtl";

  const novelUrl = localizedUrl(locale, `/stories/${story.slug}`);
  return (
    <div dir={dir} className="stories-page bg-background text-foreground">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Book",
          name: loc(story.title, locale),
          description: loc(story.blurb, locale),
          image: story.cover || undefined,
          inLanguage: en ? "en" : "ar",
          genre: loc(story.genre, locale) || undefined,
          url: novelUrl,
          mainEntityOfPage: { "@type": "WebPage", "@id": novelUrl },
          author: {
            "@type": "Person",
            "@id": `${SITE_URL}/#person`,
            name: "Sayed Ayman Elghanam",
          },
          datePublished: story.publishedAt,
          dateModified: story.updatedAt || story.publishedAt,
          hasPart: story.chapters
            .filter((ch) => ch.status === "available")
            .map((ch) => ({
              "@type": "Chapter",
              name: `${loc(ch.kicker, locale)}: ${loc(ch.title, locale)}`,
              position: ch.number,
              url: localizedUrl(locale, `/stories/${story.slug}/chapter-${ch.number}`),
            })),
        }}
      />
      <section className="mx-auto max-w-6xl px-5 pt-36 pb-12">
        <Link href="/stories" className="text-amber-700 dark:text-amber-400 hover:text-amber-800 dark:hover:text-amber-300">{en ? "← Back to novels" : "← العودة إلى الروايات"}</Link>
        <div className="mt-8 grid items-center gap-10 md:grid-cols-[1fr_320px]">
          <div>
            <h1 className="text-4xl font-extrabold stories-title leading-[1.55] md:text-6xl md:leading-[1.45]">{loc(story.title, locale)}</h1>
            <p className="mt-10 text-neutral-600 dark:text-neutral-400">{loc(story.subtitle, locale)} · {loc(story.sourceBook, locale)}</p>
            <div className="mt-6 flex flex-wrap gap-2" aria-label={en ? "Novel details" : "تفاصيل الرواية"}>
              {[
                story.status === "completed" ? (en ? "Completed" : "مكتملة") : (en ? "Ongoing" : "مستمرة"),
                en ? `${story.chapters.length} chapters` : `${story.chapters.length} فصل`,
                en ? `Genre: ${story.genre.en}` : `النوع: ${story.genre.ar}`,
              ].map((b) => (
                <span key={b} className="rounded-full border border-amber-500/50 px-4 py-1 text-sm font-bold text-amber-700 dark:text-amber-300">{b}</span>
              ))}
              <StoryViewsBadge slug={story.slug} locale={locale} />
            </div>
            <div dir={dir} className="mt-6 max-w-2xl text-start [&_p]:my-3">
              <StoryMarkdown markdown={loc(story.blurbFull, locale)} />
            </div>
            <div className="mt-8 flex flex-wrap gap-4">
              {(() => { const first = story.chapters.find((c) => c.status === "available"); return first ? (
              <Link href={`/stories/${story.slug}/chapter-${first.number}`} className="inline-block rounded-xl bg-amber-400 px-7 py-3 font-bold text-black transition hover:bg-amber-300">
                {en ? "Start with chapter one" : "ابدأ بالفصل الأول"}
              </Link>) : null; })()}
              <Link href={`/stories/${story.slug}/characters`} className="inline-block rounded-xl border border-amber-500/50 px-6 py-3 font-bold text-amber-700 dark:text-amber-300 transition hover:border-amber-400 hover:bg-amber-500/10">
                {en ? "Novel characters" : "شخصيات الرواية"}
              </Link>
            </div>
          </div>
          <div className="mx-auto w-full max-w-xs overflow-hidden rounded-2xl shadow-[0_30px_80px_rgba(0,0,0,0.25)] dark:shadow-[0_30px_80px_rgba(0,0,0,0.7)] ring-1 ring-amber-500/30">
            <Image src={story.cover} alt={en ? `Cover of ${story.title.en}` : `غلاف رواية ${story.title.ar}`} width={640} height={905} className="h-auto w-full" priority />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 pb-16">
        <div className="rounded-2xl border border-amber-500/25 bg-black/[0.02] dark:bg-white/[0.02] p-6 md:p-8">
          <h2 className="text-xl font-extrabold md:text-2xl">{en ? "About this work" : <>عن <span className="text-amber-700 dark:text-amber-400">هذا العمل</span></>}</h2>
          <div dir={dir} className="mt-3 text-start [&_p]:my-0">
            <StoryMarkdown markdown={loc(story.aboutWork, locale)} />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 pb-16">
        <h2 className="mb-8 text-2xl font-extrabold md:text-3xl">{en ? <>Novel <span className="text-amber-700 dark:text-amber-400">chapters</span></> : <>فصول <span className="text-amber-700 dark:text-amber-400">الرواية</span></>}</h2>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {story.chapters.map((ch) => {
            const available = ch.status === "available";
            const card = (
              <>
                <div className="relative overflow-hidden">
                  {ch.openerImage && (
                  <Image
                    src={ch.openerImage}
                    alt={en ? `Opener of ${ch.title.en}` : `افتتاحية ${ch.kicker.ar}: ${ch.title.ar}`}
                    width={640}
                    height={905}
                    className={`aspect-[3/4] w-full object-cover transition duration-500 ${available ? "group-hover:scale-105" : "opacity-70 grayscale-[35%]"}`}
                  />)}
                  <span className={`absolute top-3 right-3 rounded-full px-3 py-1 text-xs font-bold ${available ? "bg-amber-400 text-black" : "bg-black/70 text-neutral-700 dark:text-neutral-300 ring-1 ring-white/20"}`}>
                    {available ? (en ? "Available" : "متاح") : (en ? "Coming soon" : "قريبًا")}
                  </span>
                  <span className="absolute bottom-3 left-3 text-2xl font-extrabold text-white/90 drop-shadow">{String(ch.number).padStart(2, "0")}</span>
                </div>
                <div className="p-5">
                  <p className="text-xs font-bold text-amber-700 dark:text-amber-400">{loc(ch.kicker, locale)}</p>
                  <h3 className="mt-1 text-lg font-extrabold leading-[1.7]">{loc(ch.title, locale)}</h3>
                  <p className="mt-2 text-sm leading-7 text-neutral-600 dark:text-neutral-400"><StoryInline text={loc(ch.teaser, locale)} /></p>
                  {available && (
                    <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-bold">
                      <span className="text-amber-700 dark:text-amber-300 group-hover:text-amber-800 dark:group-hover:text-amber-200">{en ? "Read chapter →" : "اقرأ الفصل ←"}</span>
                    </div>
                  )}
                </div>
              </>
            );
            const classes = "group block overflow-hidden rounded-2xl border bg-black/[0.02] dark:bg-white/[0.02] text-start";
            return available ? (
              <Link key={ch.number} href={`/stories/${story.slug}/chapter-${ch.number}`} aria-label={`${loc(ch.kicker, locale)}: ${loc(ch.title, locale)}`} className={`${classes} border-amber-500/50 transition hover:border-amber-400 hover:bg-amber-500/5`}>
                {card}
              </Link>
            ) : (
              <div key={ch.number} aria-disabled="true" className={`${classes} cursor-not-allowed border-black/10 dark:border-white/10 opacity-80`}>
                {card}
              </div>
            );
          })}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 pb-24">
        <div className="space-y-16 border-t border-black/10 dark:border-white/10 pt-14">
          <div>
            <h2 className="text-2xl font-extrabold md:text-3xl">{en ? "Why this novel?" : <>ليه عملت <span className="text-amber-700 dark:text-amber-400">الرواية دي؟</span></>}</h2>
            <div dir={dir} className="mt-4 text-start">
              <StoryMarkdown markdown={loc(story.whyNovel, locale)} />
            </div>
          </div>
          {loc(data.author.body, locale).trim() && (
          <div>
            <h2 className="text-2xl font-extrabold md:text-3xl">{loc(data.author.heading, locale)}</h2>
            <div dir={dir} className="mt-4 text-start">
              <StoryMarkdown markdown={loc(data.author.body, locale)} />
            </div>
          </div>
          )}
        </div>
      </section>

      <StoriesQuoteFooter locale={locale} quote={story.quote} />
    </div>
  );
}
