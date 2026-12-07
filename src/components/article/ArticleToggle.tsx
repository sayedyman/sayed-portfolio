"use client";

import { useTranslations } from "next-intl";
import type { Locale } from "@/lib/sanity/locale";

// In-article language toggle (plan ADR-03): flips ONLY the article, never
// the site language, the URL, or any persisted state. Option labels are
// language autonyms computed with Intl.DisplayNames ("English", "العربية"),
// so no dictionary edit and no hardcoded JSX literal are needed.
const LANGUAGE_CODES: Locale[] = ["en", "ar"];

function autonym(code: Locale): string {
  return new Intl.DisplayNames([code], { type: "language" }).of(code) ?? code;
}

export function ArticleToggle({
  current,
  onChange,
}: {
  current: Locale;
  onChange: (lang: Locale) => void;
}) {
  const t = useTranslations("nav");
  return (
    <div
      data-testid="article-language-toggle"
      role="group"
      aria-label={t("switchLanguage")}
      className="inline-flex items-center rounded-full border border-border/50 p-1"
    >
      {LANGUAGE_CODES.map((code) => {
        const active = code === current;
        return (
          <button
            key={code}
            type="button"
            data-article-lang={code}
            aria-pressed={active}
            onClick={() => onChange(code)}
            // Plex Sans Arabic for the Arabic autonym even on the English
            // page, where --font-sans is still Inter.
            style={code === "ar" ? { fontFamily: "var(--font-arabic-sans)" } : undefined}
            className={`px-3 py-1.5 rounded-full text-xs font-medium tracking-wide transition-colors duration-300 touch-active ${
              active
                ? "bg-foreground text-background"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {autonym(code)}
          </button>
        );
      })}
    </div>
  );
}
