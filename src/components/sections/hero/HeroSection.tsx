"use client";

import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { motion } from "framer-motion";
import { Link } from "@/i18n/navigation";
import { localeSwitch } from "@/lib/locale-switch";
import { useLocaleTransition } from "@/components/LocaleTransitionProvider";

const EASE = [0.16, 1, 0.3, 1] as const;

/**
 * Hero section rebuilt from the Figma design "Nwe-Hero section"
 * (file xh39O4wodawwyrmiNUbYmu, node 31:3).
 *
 * Dark-only section (#050505) with the giant Inter headline
 * "I DESIGN / DIGITAL / EXPERIENCES", the intro paragraph and the
 * yellow "Let's Work Together" pill. The site Navbar is kept as-is;
 * this component is only the headline block.
 *
 * Alignments (measured against the Figma frame, verified live):
 * - The h1 is shrink-to-fit (w-fit), so DIGITAL's L and EXPERIENCES' S
 *   share the same right edge (the widest line sets the width).
 * - The intro starts under the D of DESIGN: its inline-start offset is
 *   the width of "I " at the headline size (0.51em, measured).
 * - The pill spans from the T of DIGITAL to its L: its width is the
 *   T-to-L span (1.94em of the headline size, measured).
 *
 * i18n (Sayed, 8 Dec 2026): all visible text comes from the "hero"
 * dictionary (headlineFirst/Second/Third, introGreeting, introName,
 * eyebrow, intro, workCta). The layout mirrors in RTL through logical
 * properties (ms/ps/text-end) and the pill arrow mirrors with
 * rtl:-scale-x-100. The h1 uses font-heading so the Arabic headline
 * renders in Alexandria (the html[lang="ar"] rule) while English keeps
 * Inter (Clash Display is not loaded, so it falls back to Inter); the
 * intro and pill label use font-sans so the Arabic body/UI text renders
 * in IBM Plex Sans Arabic. The Arabic h1/h2 letter-spacing-0 and
 * line-height-1.05 rules in globals.css override the tracking/leading
 * utilities here, per Sayed's Arabic type spec. Arabic headline order is
 * أصمّم / تجارب / رقمية (Sayed's call, 8 Dec 2026) with the yellow on
 * تجارب. The hero h1 carries the .hero-headline class so Arabic renders
 * in the wide Changa face (globals.css), because Alexandria left the
 * Arabic headline too narrow to fill the page; nothing else uses Changa.
 */
export function HeroSection() {
  const t = useTranslations("hero");
  // Arabic hero size (Sayed, 8 Dec 2026): the Arabic headline words are
  // much shorter than the English ones, so at the English --hero-size the
  // Arabic h1 only reached ~973px vs the English 1235px (container 1332px)
  // and the hero looked sparse. The Arabic size is ~18vw (259px at 1440px)
  // so the h1 fills the page like the English one. The intro offset and
  // pill width are proportional (0.51em / 1.94em), so they scale with it.
  // English keeps the original 13.5vw.
  const locale = useLocale();
  const heroSize =
    locale === "ar" ? "clamp(3rem, 18vw, 16.25rem)" : "clamp(3rem, 13.5vw, 11.25rem)";
  // Suppress the /contact pill prefetch around a locale switch, like the
  // navbar links and main hero's CTA: after a switch the hero remounts in
  // the new locale and its in-viewport /contact link would otherwise
  // prefetch immediately — a second prefetch round for a route already
  // prefetched in the old locale. The cooldown lives in the provider and
  // starts when the transition finishes; a click still navigates (fetching
  // on demand).
  const { isTransitioning, linkPrefetchCoolDown } = useLocaleTransition();
  const suppressPillPrefetch = isTransitioning || linkPrefetchCoolDown;
  // After a locale switch, skip the mount animations so the hero appears at
  // full opacity immediately instead of fading in from invisible. Captured
  // once on mount (lazy state initializer); cleared in an effect so every
  // component mounting on the new locale sees the flag. Normal mounts still
  // animate. Same pattern as main's hero.
  const [skip] = useState(() => localeSwitch.justSwitched);
  useEffect(() => {
    if (skip) localeSwitch.justSwitched = false;
  }, [skip]);

  return (
    <section
      id="home"
      className="relative overflow-hidden bg-[#050505] text-white"
      style={{ "--hero-size": heroSize } as React.CSSProperties}
    >
      <div className="mx-auto w-full max-w-[1332px] px-5 pt-28 pb-16 sm:px-8 md:pt-32 lg:pt-36 lg:pb-20">
        <h1 className="hero-headline w-fit font-heading uppercase leading-[0.85] tracking-[-0.05em]">
          {/* Row 1: headline first line + CTA pill */}
          <span className="flex flex-col items-start gap-6 lg:flex-row lg:items-end lg:justify-between lg:gap-8">
            <motion.span
              className="block font-bold text-[length:var(--hero-size)]"
              initial={skip ? false : { opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: 0.2, ease: EASE }}
            >
              {t("headlineFirst")}
            </motion.span>
            <motion.span
              className="block shrink-0 pb-1"
              initial={skip ? false : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.5, ease: EASE }}
            >
              <Link
                href="/contact"
                prefetch={suppressPillPrefetch ? false : undefined}
                className="flex flex-col items-start rounded-full bg-[#ffe500] px-6 py-4 font-sans text-[#050505] transition-transform duration-300 hover:scale-[1.03] lg:px-[56px] lg:py-4 lg:ps-[79px] xl:w-[calc(var(--hero-size)*1.94)]"
              >
                <span className="whitespace-nowrap text-sm font-semibold uppercase leading-[1] tracking-[0.1em]">
                  {t("workCta")}
                </span>
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 22 22"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                  className="mt-1 rtl:-scale-x-100"
                >
                  <path
                    d="M6.41667 6.41667H15.5833V15.5833"
                    stroke="#050505"
                    strokeWidth="1.375"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M6.41667 15.5833L15.5833 6.41667"
                    stroke="#050505"
                    strokeWidth="1.375"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </Link>
            </motion.span>
          </span>

          {/* Row 2: intro + headline second line */}
          <span className="mt-2 flex flex-col gap-6 lg:mt-0 lg:flex-row lg:items-center lg:justify-between lg:gap-8">
            <motion.span
              className="block w-full max-w-[391px] font-sans text-base normal-case leading-[1.5] tracking-normal text-[#a0a0a0] lg:ms-[calc(var(--hero-size)*0.51)]"
              initial={skip ? false : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4, ease: EASE }}
            >
              <span className="block">
                {t("introGreeting")}{" "}
                <span className="font-semibold text-white">{t("introName")}</span>
              </span>
              <span className="block font-semibold text-white">
                {t("eyebrow")}
              </span>
              <span className="block">{t("intro")}</span>
            </motion.span>
            <motion.span
              className="block text-end font-black text-[#ffe500] text-[length:var(--hero-size)]"
              initial={skip ? false : { opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: 0.3, ease: EASE }}
            >
              {t("headlineSecond")}
            </motion.span>
          </span>

          {/* Row 3: headline third line */}
          <motion.span
            className="block font-bold text-[length:var(--hero-size)]"
            initial={skip ? false : { opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.4, ease: EASE }}
          >
            {t("headlineThird")}
          </motion.span>
        </h1>
      </div>
    </section>
  );
}
