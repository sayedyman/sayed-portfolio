import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { stories } from "@/data/stories";
import { StoriesQuoteFooter } from "@/components/stories/StoryLanguage";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return locale === "en"
    ? { title: "Stories | When Things Lie", description: "Design and UX books retold as gripping Arabic novels, starting with When Things Lie." }
    : { title: "القصص | حين تكذب الأشياء", description: "كتب تصميم وتجربة مستخدم في صورة روايات عربية مشوقة، تبدأ برواية حين تكذب الأشياء." };
}

export default async function StoriesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const en = locale === "en";
  const story = stories[0];
  return (
    <div dir={en ? "ltr" : "rtl"} className="stories-dark bg-[#0a0906] text-neutral-100">
      <section className="mx-auto max-w-6xl px-5 pt-36 pb-16 text-center">
        <p className="text-sm tracking-widest text-amber-400">Books &amp; Stories</p>
        <h1 className="mt-4 text-4xl font-extrabold leading-snug md:text-6xl">
          {en ? <>Design books... <span className="text-amber-400">as novels</span></> : <>كتب تصميم... <span className="text-amber-400">بس روايات</span></>}
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-lg leading-9 text-neutral-300">
          {en ? "Arabic novels inspired by design and UX books, where concepts become gripping stories you live before you learn their names." : "روايات عربية مستوحاة من كتب التصميم وتجربة المستخدم، حيث تتحول المفاهيم إلى قصص مشوقة تعيشها قبل أن تتعلم أسماءها."}
        </p>
      </section>

      <section className="mx-auto grid max-w-6xl items-center gap-10 px-5 pb-20 md:grid-cols-2">
        <div className="mx-auto w-full max-w-md overflow-hidden rounded-2xl shadow-[0_30px_80px_rgba(0,0,0,0.7)] ring-1 ring-amber-500/30">
          <Image src={story.cover} alt={`غلاف رواية ${story.title}`} width={900} height={1273} className="h-auto w-full" priority />
        </div>
        <div>
          <span className="inline-block rounded-full border border-amber-500/60 px-4 py-1 text-sm text-amber-300">{en ? "Educational novel · in Arabic" : "رواية تعليمية"}</span>
          <h2 className="mt-5 text-4xl font-extrabold md:text-5xl">{story.title}</h2>
          <p className="mt-3 text-neutral-400">{story.subtitle} · {story.sourceBook}</p>
          <p className="mt-6 text-lg leading-9 text-neutral-200">{story.blurb}</p>
          <p className="mt-4 leading-8 text-neutral-400">
            {en ? "Chapter one is available to read now (in Arabic); the rest are coming soon." : "الفصل الأول متاح الآن للقراءة، وباقي الفصول قريبًا."}
          </p>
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
          <Link href={`/stories/${story.slug}`} className="group overflow-hidden rounded-2xl bg-white/5 ring-1 ring-white/10 transition hover:ring-amber-500/50">
            <Image src={story.cover} alt={`غلاف رواية ${story.title}`} width={600} height={849} className="h-72 w-full object-cover object-top" />
            <div className="p-5">
              <span className="rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-bold text-emerald-300">{en ? "Available" : "متاحة"}</span>
              <h3 className="mt-3 text-xl font-bold group-hover:text-amber-300">{story.title}</h3>
              <p className="mt-1 text-sm text-neutral-400">{en ? "Where the journey begins... chapter one is out now" : "بداية الرحلة... الفصل الأول متاح الآن"}</p>
            </div>
          </Link>
          <div className="flex min-h-72 flex-col items-center justify-center rounded-2xl border border-dashed border-white/15 bg-white/[0.02] p-8 text-center">
            <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-neutral-300">{en ? "Coming soon" : "قريبًا"}</span>
            <p className="mt-4 text-lg font-bold text-neutral-300">{en ? "A novel to come" : "رواية قادمة"}</p>
            <p className="mt-1 text-sm text-neutral-500">{en ? "Another design book turning into a story..." : "كتاب تصميم آخر يتحول إلى قصة..."}</p>
          </div>
        </div>
      </section>

      <StoriesQuoteFooter locale={locale} />
    </div>
  );
}
