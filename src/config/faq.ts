// FAQ content lives in the i18n dictionaries (about.faq) — the single source
// of truth. The visible FAQ section in (site)/about/page.tsx and the FAQPage
// JSON-LD in (site)/about/layout.tsx both read from the dictionaries, so the
// schema and the page can never drift apart. This module keeps only the
// shared item type.
export type FaqItem = {
  question: string;
  answer: string;
};
