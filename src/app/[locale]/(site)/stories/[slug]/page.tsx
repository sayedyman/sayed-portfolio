import Image from "next/image";
import { notFound } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { getStory, stories } from "@/data/stories";
import { StoriesQuoteFooter, StoryLanguageSwitcher } from "@/components/stories/StoryLanguage";
import { StoryMarkdown } from "@/components/stories/StoryMarkdown";
import { StoryViewsBadge } from "@/components/stories/StoryViews";

export function generateStaticParams() {
  return stories.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { slug } = await params;
  const story = getStory(slug);
  if (!story) return {};
  return { title: `${story.title} | القصص`, description: story.blurb };
}

export default async function StoryPage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  const en = locale === "en";
  const story = getStory(slug);
  if (!story) notFound();

  return (
    <div dir={en ? "ltr" : "rtl"} className="stories-dark bg-[#0a0906] text-neutral-100">
      <section className="mx-auto max-w-6xl px-5 pt-36 pb-12">
        <Link href="/stories" className="text-amber-400 hover:text-amber-300">{en ? "← Back to novels" : "← العودة إلى الروايات"}</Link>
        <div className="mt-8 grid items-center gap-10 md:grid-cols-[1fr_320px]">
          <div>
            <h1 className="text-4xl font-extrabold leading-snug md:text-6xl">
              حين تكذب <span className="text-amber-400">الأشياء</span>
            </h1>
            <p className="mt-10 text-neutral-400">{story.subtitle} · {story.sourceBook}</p>
            <div className="mt-6 flex flex-wrap gap-2" aria-label={en ? "Novel details" : "تفاصيل الرواية"}>
              {[en ? "Ongoing" : "مستمرة", en ? `${story.chapters.length} chapters` : `${story.chapters.length} فصل`, en ? "Genre: Mystery and learning" : "النوع: غموض وتعلّم"].map((b) => (
                <span key={b} className="rounded-full border border-amber-500/50 px-4 py-1 text-sm font-bold text-amber-300">{b}</span>
              ))}
              <StoryViewsBadge slug={story.slug} locale={locale} />
            </div>
            <div dir="rtl" className="mt-6 max-w-2xl text-start [&_p]:my-3">
              <StoryMarkdown markdown={story.blurbFull} />
            </div>
            <div className="mt-6"><StoryLanguageSwitcher story={story} locale={locale} /></div>
            <div className="mt-8 flex flex-wrap gap-4">
              {(() => { const first = story.chapters.find((c) => c.status === "available"); return first ? (
              <Link href={`/stories/${story.slug}/chapter-${first.number}`} className="inline-block rounded-xl bg-amber-400 px-7 py-3 font-bold text-black transition hover:bg-amber-300">
                {en ? "Start with chapter one" : "ابدأ بالفصل الأول"}
              </Link>) : null; })()}
            </div>
          </div>
          <div className="mx-auto w-full max-w-xs overflow-hidden rounded-2xl shadow-[0_30px_80px_rgba(0,0,0,0.7)] ring-1 ring-amber-500/30">
            <Image src={story.cover} alt={`غلاف رواية ${story.title}`} width={640} height={905} className="h-auto w-full" priority />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 pb-16">
        <div className="rounded-2xl border border-amber-500/25 bg-white/[0.02] p-6 md:p-8">
          <h2 className="text-xl font-extrabold md:text-2xl">{en ? <>About this work <span className="text-amber-400">· عن هذا العمل</span></> : <>عن <span className="text-amber-400">هذا العمل</span></>}</h2>
          <div dir="rtl" className="mt-3 text-start [&_p]:my-0">
            <StoryMarkdown markdown={story.aboutWork} />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 pb-16">
        <h2 className="mb-8 text-2xl font-extrabold md:text-3xl">{en ? <>Novel <span className="text-amber-400">chapters</span></> : <>فصول <span className="text-amber-400">الرواية</span></>}</h2>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {story.chapters.map((ch) => {
            const available = ch.status === "available";
            const card = (
              <>
                <div className="relative overflow-hidden">
                  <Image
                    src={ch.openerImage}
                    alt={`افتتاحية ${ch.kicker}: ${ch.title}`}
                    width={640}
                    height={905}
                    className={`aspect-[3/4] w-full object-cover transition duration-500 ${available ? "group-hover:scale-105" : "opacity-70 grayscale-[35%]"}`}
                  />
                  <span className={`absolute top-3 right-3 rounded-full px-3 py-1 text-xs font-bold ${available ? "bg-amber-400 text-black" : "bg-black/70 text-neutral-300 ring-1 ring-white/20"}`}>
                    {available ? (en ? "Available" : "متاح") : (en ? "Coming soon" : "قريبًا")}
                  </span>
                  <span className="absolute bottom-3 left-3 text-2xl font-extrabold text-white/90 drop-shadow">{String(ch.number).padStart(2, "0")}</span>
                </div>
                <div className="p-5">
                  <p className="text-xs font-bold text-amber-400">{ch.kicker}</p>
                  <h3 className="mt-1 text-lg font-extrabold leading-snug">{ch.title}</h3>
                  <p className="mt-2 text-sm leading-7 text-neutral-400">{ch.teaser}</p>
                  {available && (
                    <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-bold">
                      <span className="text-amber-300 group-hover:text-amber-200">{en ? "Read chapter →" : "اقرأ الفصل ←"}</span>
                    </div>
                  )}
                </div>
              </>
            );
            const classes = "group block overflow-hidden rounded-2xl border bg-white/[0.02] text-start";
            return available ? (
              <Link key={ch.number} href={`/stories/${story.slug}/chapter-${ch.number}`} aria-label={`${ch.kicker}: ${ch.title}`} className={`${classes} border-amber-500/50 transition hover:border-amber-400 hover:bg-amber-500/5`}>
                {card}
              </Link>
            ) : (
              <div key={ch.number} aria-disabled="true" className={`${classes} cursor-not-allowed border-white/10 opacity-80`}>
                {card}
              </div>
            );
          })}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 pb-24">
        <div className="space-y-16 border-t border-white/10 pt-14">
          <div>
            <h2 className="text-2xl font-extrabold md:text-3xl">{en ? <>Why this novel? <span className="text-amber-400">· ليه عملت الرواية دي؟</span></> : <>ليه عملت <span className="text-amber-400">الرواية دي؟</span></>}</h2>
            <div dir="rtl" className="mt-4 text-start">
              <StoryMarkdown markdown={story.whyNovel} />
            </div>
          </div>
          <div>
            <h2 className="text-2xl font-extrabold md:text-3xl">{en ? <>Who is Sayed Elghanam? <span className="text-amber-400">· مين السيد الغنام؟</span></> : <>مين <span className="text-amber-400">السيد الغنام؟</span></>}</h2>
            <div dir="rtl" className="mt-4 text-start">
              <StoryMarkdown markdown={story.aboutAuthor} />
            </div>
          </div>
        </div>
      </section>

      <StoriesQuoteFooter locale={locale} />
    </div>
  );
}
