"use client";

import { StoryInline } from "@/components/stories/StoryMarkdown";

// Chapter language switcher. The chapter follows the site language by
// default, and this switcher changes the chapter text independently of
// the site UI. It lives inside the chapter page only — the novel page
// follows the site language with no switcher.
export type StoryLanguageCode = "ar" | "en";

export function StoryLanguageSwitcher({
  locale,
  value,
  onChange,
  englishAvailable,
}: {
  locale: string;
  value: StoryLanguageCode;
  onChange: (code: StoryLanguageCode) => void;
  englishAvailable: boolean;
}) {
  const en = locale === "en";
  const options: { code: StoryLanguageCode; label: string; available: boolean }[] = [
    { code: "ar", label: "العربية", available: true },
    { code: "en", label: "English", available: englishAvailable },
  ];
  return (
    <div className="flex flex-wrap items-center gap-3" aria-label={en ? "Story language" : "لغة الرواية"}>
      <span className="text-sm text-neutral-600 dark:text-neutral-400">{en ? "Story language:" : "لغة الرواية:"}</span>
      {options.map((lang) =>
        lang.available ? (
          <button
            key={lang.code}
            type="button"
            onClick={() => onChange(lang.code)}
            aria-pressed={value === lang.code}
            className={
              value === lang.code
                ? "rounded-full bg-amber-400 px-4 py-1 text-sm font-bold text-black"
                : "rounded-full border border-black/15 dark:border-white/15 px-4 py-1 text-sm text-neutral-700 dark:text-neutral-300 transition hover:border-amber-500/60 hover:text-amber-800 dark:hover:text-amber-300"
            }
          >
            {lang.label}
          </button>
        ) : (
          <span
            key={lang.code}
            aria-disabled="true"
            title={en ? "English edition coming soon" : "النسخة الإنجليزية قريبًا"}
            className="cursor-not-allowed rounded-full border border-black/15 dark:border-white/15 px-4 py-1 text-sm text-neutral-600 dark:text-neutral-400"
          >
            {lang.label} · {en ? "Coming soon" : "قريبًا"}
          </span>
        )
      )}
    </div>
  );
}

export function StoriesQuoteFooter({
  locale,
  quote,
}: {
  locale: string;
  quote: { ar: { text: string; author: string }; en: { text: string; author: string } };
}) {
  const q = locale === "en" ? quote.en : quote.ar;
  return (
    <footer className="border-t border-black/10 dark:border-white/10 py-14 text-center">
      <p className="mx-auto max-w-xl px-5 text-xl leading-10 text-neutral-800 dark:text-neutral-200"><StoryInline text={q.text} /></p>
      <p className="mt-3 text-amber-700 dark:text-amber-400">{q.author}</p>
    </footer>
  );
}
