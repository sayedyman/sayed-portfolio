"use client";

import { useSyncExternalStore } from "react";
import { storiesQuote, type Story, type StoryLanguageCode } from "@/data/stories";

// The story's own language, independent of the site UI language.
// Arabic and English editions of chapter one are published; the choice
// is remembered in localStorage so it carries between the novel page
// and chapter pages.
const STORAGE_KEY = "story-language";

const listeners = new Set<() => void>();
function subscribe(onChange: () => void) {
  listeners.add(onChange);
  return () => { listeners.delete(onChange); };
}
function snapshot(): StoryLanguageCode {
  return window.localStorage.getItem(STORAGE_KEY) === "en" ? "en" : "ar";
}
export function useStoryLanguage(): [StoryLanguageCode, (code: StoryLanguageCode) => void] {
  const lang = useSyncExternalStore(subscribe, snapshot, () => "ar" as StoryLanguageCode);
  const choose = (code: StoryLanguageCode) => {
    window.localStorage.setItem(STORAGE_KEY, code);
    listeners.forEach((notify) => notify());
  };
  return [lang, choose];
}

export function StoryLanguageSwitcher({
  story,
  locale,
  value,
  onChange,
}: {
  story: Story;
  locale: string;
  value?: StoryLanguageCode;
  onChange?: (code: StoryLanguageCode) => void;
}) {
  const en = locale === "en";
  const [internal, setInternal] = useStoryLanguage();
  const current = value ?? internal;
  const choose = onChange ?? setInternal;
  return (
    <div className="flex flex-wrap items-center gap-3" aria-label={en ? "Story language" : "لغة الرواية"}>
      <span className="text-sm text-neutral-400">{en ? "Story language:" : "لغة الرواية:"}</span>
      {story.languages.map((lang) =>
        lang.status === "available" ? (
          <button
            key={lang.code}
            type="button"
            onClick={() => choose(lang.code)}
            aria-pressed={current === lang.code}
            className={
              current === lang.code
                ? "rounded-full bg-amber-400 px-4 py-1 text-sm font-bold text-black"
                : "rounded-full border border-white/15 px-4 py-1 text-sm text-neutral-300 transition hover:border-amber-500/60 hover:text-amber-300"
            }
          >
            {lang.label}
          </button>
        ) : (
          <span
            key={lang.code}
            aria-disabled="true"
            title={en ? "English edition coming soon" : "النسخة الإنجليزية قريبًا"}
            className="cursor-not-allowed rounded-full border border-white/15 px-4 py-1 text-sm text-neutral-400"
          >
            {lang.label} · {en ? "Coming soon" : "قريبًا"}
          </span>
        )
      )}
    </div>
  );
}

export function StoriesQuoteFooter({ locale }: { locale: string }) {
  const quote = locale === "en" ? storiesQuote.en : storiesQuote.ar;
  return (
    <footer className="border-t border-white/10 py-14 text-center">
      <p className="mx-auto max-w-xl px-5 text-xl leading-10 text-neutral-200">{quote.text}</p>
      <p className="mt-3 text-amber-400">{quote.author}</p>
    </footer>
  );
}
