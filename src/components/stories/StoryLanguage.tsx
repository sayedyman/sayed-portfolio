import { storiesQuote, type Story } from "@/data/stories";

// The story's own language, independent of the site UI language.
// Arabic content is published; English is declared in the data as
// coming-soon and shown disabled until a real translation exists.
export function StoryLanguageSwitcher({ story, locale }: { story: Story; locale: string }) {
  const en = locale === "en";
  return (
    <div className="flex flex-wrap items-center gap-3" aria-label={en ? "Story language" : "لغة الرواية"}>
      <span className="text-sm text-neutral-400">{en ? "Story language:" : "لغة الرواية:"}</span>
      {story.languages.map((lang) =>
        lang.status === "available" ? (
          <span
            key={lang.code}
            aria-current="true"
            className="rounded-full bg-amber-400 px-4 py-1 text-sm font-bold text-black"
          >
            {lang.label}
          </span>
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
