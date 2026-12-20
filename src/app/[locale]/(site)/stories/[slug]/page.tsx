import Image from "next/image";
import { notFound } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { getStory, stories } from "@/data/stories";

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
  const { slug } = await params;
  const story = getStory(slug);
  if (!story) notFound();

  return (
    <div dir="rtl" className="stories-dark bg-[#0a0906] text-neutral-100">
      <section className="mx-auto max-w-6xl px-5 pt-36 pb-12">
        <Link href="/stories" className="text-amber-400 hover:text-amber-300">← العودة إلى الروايات</Link>
        <div className="mt-8 grid items-center gap-10 md:grid-cols-[1fr_320px]">
          <div>
            <h1 className="text-4xl font-extrabold leading-snug md:text-6xl">
              حين تكذب <span className="text-amber-400">الأشياء</span>
            </h1>
            <p className="mt-4 text-neutral-400">{story.subtitle} · {story.sourceBook}</p>
            <p className="mt-6 max-w-2xl text-lg leading-9 text-neutral-200">{story.blurb}</p>
            <div className="mt-8 flex flex-wrap gap-4">
              {(() => { const first = story.chapters.find((c) => c.status === "available"); return first ? (
              <Link href={`/stories/${story.slug}/chapter-${first.number}`} className="inline-block rounded-xl bg-amber-400 px-7 py-3 font-bold text-black transition hover:bg-amber-300">
                ابدأ بالفصل الأول
              </Link>) : null; })()}
            </div>
          </div>
          <div className="mx-auto w-full max-w-xs overflow-hidden rounded-2xl shadow-[0_30px_80px_rgba(0,0,0,0.7)] ring-1 ring-amber-500/30">
            <Image src={story.cover} alt={`غلاف رواية ${story.title}`} width={640} height={905} className="h-auto w-full" priority />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 pb-24">
        <h2 className="mb-8 text-2xl font-extrabold md:text-3xl">فصول <span className="text-amber-400">الرواية</span></h2>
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
                    {available ? "متاح" : "قريبًا"}
                  </span>
                  <span className="absolute bottom-3 left-3 text-2xl font-extrabold text-white/90 drop-shadow">{String(ch.number).padStart(2, "0")}</span>
                </div>
                <div className="p-5">
                  <p className="text-xs font-bold text-amber-400">{ch.kicker}</p>
                  <h3 className="mt-1 text-lg font-extrabold leading-snug">{ch.title}</h3>
                  <p className="mt-2 text-sm leading-7 text-neutral-400">{ch.teaser}</p>
                  {available && (
                    <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-bold">
                      <Link href={`/stories/${story.slug}/chapter-${ch.number}`} className="text-amber-300 hover:text-amber-200">اقرأ الفصل ←</Link>
                      {ch.pdf && <a href={ch.pdf} download className="text-neutral-300 underline decoration-amber-500/60 underline-offset-4 hover:text-amber-200">تحميل PDF</a>}
                    </div>
                  )}
                </div>
              </>
            );
            const classes = "group block overflow-hidden rounded-2xl border bg-white/[0.02] text-right";
            return available ? (
              <div key={ch.number} className={`${classes} border-amber-500/50 transition hover:border-amber-400 hover:bg-amber-500/5`}>
                {card}
              </div>
            ) : (
              <div key={ch.number} aria-disabled="true" className={`${classes} cursor-not-allowed border-white/10 opacity-80`}>
                {card}
              </div>
            );
          })}
        </div>
      </section>

      <footer className="border-t border-white/10 py-14 text-center">
        <p className="mx-auto max-w-xl px-5 text-xl leading-10 text-neutral-200">
          «ليست كل الرحلات تحتاج إلى طريق؛ بعضها يبدأ بصفحة، وينتهي بعالم لا تريد مغادرته.»
        </p>
        <p className="mt-3 text-amber-400">— السيد الغنام</p>
      </footer>
    </div>
  );
}
