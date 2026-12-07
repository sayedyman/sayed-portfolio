// Locale helpers for the bilingual (English/Arabic) site.
//
// Convention: existing Sanity fields hold the English value; the `*Ar`
// twin holds the Arabic value. Both are optional, so every locale pick
// must fall back to the other language when the requested one is missing
// (see plan §7 "Fallback rules": symmetric in both directions).

export type Locale = 'en' | 'ar'

function isMissing(value: unknown): boolean {
  if (value === null || value === undefined) return true
  if (typeof value === 'string') return value.trim() === ''
  if (Array.isArray(value)) return value.length === 0
  return false
}

/**
 * Pick the value for the requested locale, falling back to the other
 * language when the requested variant is missing (null, undefined, an
 * empty/whitespace-only string, or an empty array, e.g. an empty
 * Portable Text body). Returns `undefined` when both variants are missing.
 */
export function pickLocale<T>(
  en: T | null | undefined,
  ar: T | null | undefined,
  locale: Locale,
): T | undefined {
  const preferred = locale === 'ar' ? ar : en
  if (!isMissing(preferred)) return preferred as T
  const fallback = locale === 'ar' ? en : ar
  if (!isMissing(fallback)) return fallback as T
  return undefined
}

/**
 * True only when BOTH language variants are present. Used for the
 * in-article language toggle: the toggle is shown only when the article
 * exists in both languages (plan [D6]). Call it on the body pair for
 * the toggle decision — `hasBothLanguages(article.body, article.bodyAr)` —
 * so a flip never shows one language's title over the other language's body.
 */
export function hasBothLanguages(en: unknown, ar: unknown): boolean {
  return !isMissing(en) && !isMissing(ar)
}
