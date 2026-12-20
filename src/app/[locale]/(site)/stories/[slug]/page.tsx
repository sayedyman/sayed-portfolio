import Image from "next/image";
import { notFound } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { getStory, stories } from "@/data/stories";
import { StoryMarkdown } from "@/components/stories/StoryMarkdown";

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
  const first = story.chapters[0];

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
            <a href={story.chapterOnePdf} download className="mt-8 inline-block rounded-xl bg-amber-400 px-7 py-3 font-bold text-black transition hover:bg-amber-300">
              تحميل PDF الفصل الأول
            </a>
          </div>
          <div className="mx-auto w-full max-w-xs overflow-hidden rounded-2xl shadow-[0_30px_80px_rgba(0,0,0,0.7)] ring-1 ring-amber-500/30">
            <Image src={story.cover} alt={`غلاف رواية ${story.title}`} width={640} height={905} className="h-auto w-full" priority />
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-10 px-5 pb-24 lg:grid-cols-[320px_1fr]">
        <aside className="lg:sticky lg:top-28 lg:self-start">
          <h2 className="mb-4 text-xl font-bold text-amber-300">فصول الرواية</h2>
          <ol className="space-y-2">
            {story.chapters.map((ch) =>
              ch.status === "available" ? (
                <li key={ch.number}>
                  <a href="#chapter-1" className="flex items-center justify-between gap-3 rounded-xl border border-amber-500/60 bg-amber-500/10 px-4 py-3 transition hover:bg-amber-500/20">
                    <span>
                      <span className="block font-bold">{ch.title}</span>
                      <span className="text-xs text-amber-300">{ch.kicker} · متاح الآن</span>
                    </span>
                    <span className="text-amber-400">{String(ch.number).padStart(2, "0")}</span>
                  </a>
                </li>
              ) : (
                <li key={ch.number} className="flex cursor-not-allowed items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.02] px-4 py-3 opacity-60">
                  <span>
                    <span className="block font-bold text-neutral-300">{ch.title}</span>
                    <span className="text-xs text-neutral-500">{ch.kicker} · قريبًا</span>
                  </span>
                  <span className="text-neutral-500">{String(ch.number).padStart(2, "0")}</span>
                </li>
              )
            )}
          </ol>
        </aside>

        <article id="chapter-1" className="min-w-0 scroll-mt-28">
          <span className="inline-block rounded-full border border-amber-500/60 px-4 py-1 text-sm text-amber-300">{first.kicker} · متاح الآن</span>
          <h2 className="mt-4 text-3xl font-extrabold md:text-4xl">{first.title}</h2>
          <div className="mt-8 overflow-hidden rounded-2xl ring-1 ring-white/10">
            <Image src={story.chapterOneOpener} alt="افتتاحية الفصل الأول: محمد أمام الباب الزجاجي ونُقطة خلفه" width={1200} height={800} className="h-auto w-full" />
          </div>
          <div className="mt-6">
            <StoryMarkdown markdown={story.chapterOneBody} />
          </div>
          <nav className="mt-14 flex items-center justify-between gap-4 border-t border-white/10 pt-8">
            <span className="cursor-not-allowed rounded-xl border border-white/10 px-6 py-3 text-neutral-500">الفصل السابق</span>
            <span className="text-sm text-neutral-400">١ / ١٦</span>
            <span className="cursor-not-allowed rounded-xl border border-white/10 px-6 py-3 text-neutral-400" title="الفصل الثاني قريبًا">
              الفصل التالي · قريبًا
            </span>
          </nav>
          <a href={story.chapterOnePdf} download className="mt-6 inline-block rounded-xl border border-amber-500/60 px-7 py-3 font-bold text-amber-300 transition hover:bg-amber-500/10">
            تحميل الفصل بصيغة PDF
          </a>
        </article>
      </section>

      <footer className="border-t border-white/10 py-14 text-center">
        <p className="mx-auto max-w-xl px-5 text-xl leading-10 text-neutral-200">
          «بعض الكتب لا تكتفي بأن تُعلمك، بل تأخذك في رحلة تجعل المعرفة تجربة لا تُنسى.»
        </p>
        <p className="mt-3 text-amber-400">— السيد الغنام</p>
      </footer>
    </div>
  );
}
