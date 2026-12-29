"use client";

import { useState } from "react";
import Image from "next/image";
import { StoryMarkdown } from "@/components/stories/StoryMarkdown";
import { StoryLanguageSwitcher, type StoryLanguageCode } from "@/components/stories/StoryLanguage";

// Chapter reading area: follows the site language by default; the
// switcher changes the chapter text independently of the site UI.
export function ChapterReader({
  locale,
  chapterTitleAr,
  chapterTitleEn,
  storyTitleAr,
  storySubtitleAr,
  storyTitleEn,
  storySubtitleEn,
  openerImage,
  openerAlt,
  pdf,
  bodyAr,
  bodyEn,
}: {
  locale: string;
  chapterTitleAr: string;
  chapterTitleEn: string;
  storyTitleAr: string;
  storySubtitleAr: string;
  storyTitleEn: string;
  storySubtitleEn: string;
  openerImage: string;
  openerAlt: string;
  pdf?: string;
  bodyAr: string;
  bodyEn: string;
}) {
  const en = locale === "en";
  const [lang, setLang] = useState<StoryLanguageCode>(en && bodyEn ? "en" : "ar");
  const english = lang === "en" && Boolean(bodyEn);
  return (
    <>
      <div dir={english ? "ltr" : "rtl"} className="text-start">
        <h1 className="mt-10 text-3xl font-extrabold stories-title leading-[1.6] md:text-5xl md:leading-[1.5]">
          {english ? chapterTitleEn : chapterTitleAr}
        </h1>
        <p className="mt-6 text-neutral-600 dark:text-neutral-400">
          {english ? `${storyTitleEn} · ${storySubtitleEn}` : `${storyTitleAr} · ${storySubtitleAr}`}
        </p>
      </div>
      <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
        <StoryLanguageSwitcher locale={locale} value={lang} onChange={setLang} englishAvailable={Boolean(bodyEn)} />
        {pdf && (
          <a href={pdf} download className="rounded-xl border border-amber-500/60 px-6 py-2 font-bold text-amber-700 dark:text-amber-300 transition hover:bg-amber-500/10">
            {en ? "Download as PDF" : "تحميل بصيغة PDF"}
          </a>
        )}
      </div>
      {openerImage && (
        <div className="mt-10 overflow-hidden rounded-2xl ring-1 ring-black/10 dark:ring-white/10">
          <Image src={openerImage} alt={openerAlt} width={1000} height={1414} className="h-auto w-full" priority />
        </div>
      )}
      <div dir={english ? "ltr" : "rtl"} lang={english ? "en" : "ar"} className="mt-8 text-start">
        <StoryMarkdown markdown={english ? bodyEn : bodyAr} />
      </div>
    </>
  );
}
