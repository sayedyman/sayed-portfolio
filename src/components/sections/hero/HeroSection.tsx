"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations, useLocale } from "next-intl";
import Image from "next/image";
import { AnimatePresence, motion, useMotionValue } from "framer-motion";
import { Link } from "@/i18n/navigation";
import { localeSwitch } from "@/lib/locale-switch";
import { useLocaleTransition } from "@/components/LocaleTransitionProvider";

const EASE = [0.16, 1, 0.3, 1] as const;

/**
 * Hero section rebuilt from the Figma design "Nwe-Hero section"
 * (file xh39O4wodawwyrmiNUbYmu, node 31:3).
 *
 * Theme-aware section (Sayed, 9 Dec 2026): it follows the site theme
 * instead of staying dark. Background and headline use bg-background /
 * text-foreground (#f8f8f6 / #111111 in light, #050505 / white in dark),
 * the yellow DIGITAL uses text-primary (#F4CC00 in light, #FFE500 in
 * dark), the intro uses text-muted-foreground, and the pill uses the
 * primary tokens. The old hero on main was already theme-aware; this
 * brings the new hero in line.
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
 * تجارب. The Arabic headline is stretched with kashida (tatweel, U+0640)
 * in the dictionary (أصـــمم / رقمية with tatweel, تجارب plain) so the
 * headline fills the page at the original size instead of a bigger font.
 *
 * Intro portrait preview (Sayed, 8 Dec 2026): hovering the intro block
 * (greeting + name + role) shows a small circular portrait at the
 * cursor, following the mouse. It is a fixed, pointer-events-none
 * element rendered outside the section (so the section's overflow-hidden
 * never clips it), gated to fine pointers (mouse only, no touch), and
 * animated with framer-motion (fade + scale in/out). The portrait is
 * /hero-portrait-real.jpg, the same cinematic portrait as the About page.
 *
 * Discoverability (Sayed, 9 Dec 2026): the hover is a hidden
 * interaction, so the name carries a subtle dotted underline and the
 * intro block uses cursor-pointer, signalling that hovering the name
 * reveals the portrait. The underline also pulses (underline-pulse
 * keyframes in globals.css, decoration colour only) until the visitor
 * hovers the intro once, then it goes back to its static dotted state;
 * disabled for prefers-reduced-motion.
 */
export function HeroSection() {
  const t = useTranslations("hero");
  const locale = useLocale();
  // AR only (Sayed, 8 Dec 2026): raise the pill ~8px above تجارب — the
  // wrapper's bottom padding goes from pb-1 (4px) to pb-3 (12px) in Arabic
  // so the pill sits clear of the yellow word below it. English keeps pb-1.
  const pillWrapPadding = locale === "ar" ? "pb-3" : "pb-1";
  // AR only (Sayed, 9 Dec 2026): the pill label "لنعمل معا" is
  // font-weight 700 at 17px. The label is centred in the pill, but the
  // arrow is NOT centred under it: it sits at the label's right edge
  // (inline-start), like the "كل المشاريع" CtaButton style Sayed pointed
  // to. So the label + arrow live in a fit-content wrapper that is
  // centred in the pill, and the arrow aligns to the wrapper's start
  // (self-start = right in RTL). English keeps the left-aligned stacked
  // layout (text-sm / font-semibold).
  const pillLayout = locale === "ar" ? "items-center justify-center" : "flex-col items-start";
  const pillPadding = locale === "ar" ? "lg:ps-[56px]" : "lg:ps-[79px]";
  const pillLabel = locale === "ar" ? "text-[17px] font-bold" : "text-sm font-semibold";
  // Intro portrait preview: position lives in motion values so following
  // the mouse does not re-render the hero on every mousemove; only the
  // visibility boolean is state. The preview is 112px, offset 24px to the
  // inline-end side of the cursor and centred on it vertically, clamped
  // inside the viewport so it never overflows near an edge.
  const PREVIEW_SIZE = 112;
  const previewX = useMotionValue(0);
  const previewY = useMotionValue(0);
  const [showPreview, setShowPreview] = useState(false);
  // Pulse the name's dotted underline until the visitor hovers the intro
  // once (Sayed, 9 Dec 2026): the pulse draws the eye to the hidden
  // portrait-on-hover; once they have hovered they have discovered it, so
  // the underline goes back to its static dotted state.
  const [hasHoveredIntro, setHasHoveredIntro] = useState(false);
  const finePointer = useRef(false);
  useEffect(() => {
    finePointer.current = window.matchMedia("(pointer: fine)").matches;
  }, []);
  const updatePreviewPos = (e: React.MouseEvent) => {
    const x = Math.min(
      e.clientX + 24,
      window.innerWidth - PREVIEW_SIZE - 16,
    );
    const y = Math.max(
      16,
      Math.min(
        e.clientY - PREVIEW_SIZE / 2,
        window.innerHeight - PREVIEW_SIZE - 16,
      ),
    );
    previewX.set(x);
    previewY.set(y);
  };
  const handleIntroEnter = (e: React.MouseEvent) => {
    if (!finePointer.current) return;
    setHasHoveredIntro(true);
    updatePreviewPos(e);
    setShowPreview(true);
  };
  const handleIntroMove = (e: React.MouseEvent) => {
    updatePreviewPos(e);
  };
  const handleIntroLeave = () => setShowPreview(false);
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
    <>
    <section
      id="home"
      className="relative overflow-hidden bg-background text-foreground"
      style={{ "--hero-size": "clamp(3rem, 13.5vw, 11.25rem)" } as React.CSSProperties}
    >
      <div className="mx-auto w-full max-w-[1332px] px-5 pt-28 pb-16 sm:px-8 md:pt-32 lg:pt-36 lg:pb-20">
        <h1 className="w-fit font-heading uppercase leading-[0.85] tracking-[-0.05em]">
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
              className={`block shrink-0 ${pillWrapPadding}`}
              initial={skip ? false : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.5, ease: EASE }}
            >
              <Link
                href="/contact"
                prefetch={suppressPillPrefetch ? false : undefined}
                className={`flex ${pillLayout} rounded-full bg-primary px-6 py-4 font-sans text-primary-foreground transition-transform duration-300 hover:scale-[1.03] lg:px-[56px] lg:py-4 ${pillPadding} xl:w-[calc(var(--hero-size)*1.94)]`}
              >
                <span className={locale === "ar" ? "flex flex-col" : "contents"}>
                  <span className={`whitespace-nowrap ${pillLabel} uppercase leading-[1] tracking-[0.1em]`}>
                    {t("workCta")}
                  </span>
                  <svg
                    width="22"
                    height="22"
                    viewBox="0 0 22 22"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    aria-hidden="true"
                    className={`mt-1 rtl:-scale-x-100 ${locale === "ar" ? "self-start" : ""}`}
                  >
                  <path
                    d="M6.41667 6.41667H15.5833V15.5833"
                    stroke="currentColor"
                    strokeWidth="1.375"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M6.41667 15.5833L15.5833 6.41667"
                    stroke="currentColor"
                    strokeWidth="1.375"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                </span>
              </Link>
            </motion.span>
          </span>

          {/* Row 2: intro + headline second line */}
          <span className="mt-2 flex flex-col gap-6 lg:mt-0 lg:flex-row lg:items-center lg:justify-between lg:gap-8">
            <motion.span
              className="block w-full max-w-[391px] cursor-pointer font-sans text-base normal-case leading-[1.5] tracking-normal text-muted-foreground lg:ms-[calc(var(--hero-size)*0.51)]"
              initial={skip ? false : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4, ease: EASE }}
              onMouseEnter={handleIntroEnter}
              onMouseMove={handleIntroMove}
              onMouseLeave={handleIntroLeave}
            >
              <span className="block">
                {t("introGreeting")}{" "}
                <span className={`font-semibold text-foreground underline decoration-dotted underline-offset-4 decoration-foreground/40 ${hasHoveredIntro ? "" : "animate-underline-pulse"}`}>{t("introName")}</span>
              </span>
              <span className="block font-semibold text-foreground">
                {t("eyebrow")}
              </span>
              <span className="block">{t("intro")}</span>
            </motion.span>
            <motion.span
              className="block text-end font-black text-primary text-[length:var(--hero-size)]"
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
      {/* Preload the portrait (Sayed, 9 Dec 2026): the hover portrait only
          mounts on first hover, so without this the browser would have to
          fetch + optimize the image at hover time (2.4s locally, 5-10s on
          Vercel cold), leaving an empty circle. This hidden priority Image
          warms the cache at page load, so the hover portrait appears
          instantly. Same src/dimensions as the visible portrait so the
          cached optimized image is reused. */}
      <div aria-hidden="true" className="hidden">
        <Image
          src="/hero-portrait-real.jpg"
          alt=""
          width={258}
          height={359}
          priority
        />
      </div>
      {/* Cursor-following portrait preview for the intro hover. Rendered
          outside the section so it is never clipped, fixed to the
          viewport, pointer-events-none so it never intercepts clicks. */}
      <AnimatePresence>
        {showPreview && (
          <motion.div
            aria-hidden="true"
            dir="ltr"
            className="pointer-events-none fixed left-0 top-0 z-[100]"
            style={{ x: previewX, y: previewY }}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{ duration: 0.25, ease: EASE }}
          >
            <div className="relative h-[112px] w-[112px] overflow-hidden rounded-full ring-2 ring-foreground/20 shadow-xl shadow-black/40">
              {/* Face-centred crop of the full-body portrait (734x1024):
                  rendered at 258x359 (0.35x) so the ~200px head is ~70px,
                  then translated so the face centre (130, 81) lands on the
                  circle centre (56, 56). The img is absolutely positioned
                  at the circle's physical top-left (and the subtree is
                  dir="ltr") so the crop anchors the same in RTL: an inline
                  img would sit at the inline-start (right in Arabic) and
                  the -74px translate would crop the photo's far right edge
                  instead of the face. */}
              <Image
                src="/hero-portrait-real.jpg"
                alt={t("portraitAlt")}
                width={258}
                height={359}
                className="absolute left-0 top-0 h-[359px] w-[258px] max-w-none"
                style={{ transform: "translate(-74px, -25px)" }}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
