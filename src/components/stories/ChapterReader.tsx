"use client";

import Image from "next/image";
import type { Story } from "@/data/stories";
import { StoryMarkdown } from "@/components/stories/StoryMarkdown";
import { StoryLanguageSwitcher, useStoryLanguage } from "@/components/stories/StoryLanguage";

// Chapter reading area: the story language (Arabic/English) switches the
// chapter text itself, independent of the site UI locale.
export function ChapterReader({
  story,
  locale,
  chapterTitleAr,
  chapterTitleEn,
  openerImage,
  openerAlt,
  pdf,
  bodyAr,
  bodyEn,
}: {
  story: Story;
  locale: string;
  chapterTitleAr: string;
  chapterTitleEn: string;
  openerImage: string;
  openerAlt: string;
  pdf?: string;
  bodyAr: string;
  bodyEn: string;
}) {
  const en = locale === "en";
  const [lang, setLang] = useStoryLanguage();
  const english = lang === "en";
  return (
    <>
      <div dir={english ? "ltr" : "rtl"} className="text-start">
        <h1 className="mt-10 text-3xl font-extrabold leading-snug md:text-5xl">
          {english ? chapterTitleEn : chapterTitleAr}
        </h1>
        <p className="mt-6 text-neutral-400">
          {english
            ? "When Things Lie · The Guild of Product Designers"
            : `${story.title} · ${story.subtitle}`}
        </p>
      </div>
      <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
        <StoryLanguageSwitcher story={story} locale={locale} value={lang} onChange={setLang} />
        {pdf && (
          <a href={pdf} download className="rounded-xl border border-amber-500/60 px-6 py-2 font-bold text-amber-300 transition hover:bg-amber-500/10">
            {en ? "Download as PDF" : "تحميل بصيغة PDF"}
          </a>
        )}
      </div>
      <div className="mt-10 overflow-hidden rounded-2xl ring-1 ring-white/10">
        <Image src={openerImage} alt={openerAlt} width={1000} height={1414} className="h-auto w-full" priority />
      </div>
      <div dir={english ? "ltr" : "rtl"} lang={english ? "en" : "ar"} className="mt-8 text-start">
        <StoryMarkdown markdown={english ? bodyEn : bodyAr} />
      </div>
    </>
  );
}
