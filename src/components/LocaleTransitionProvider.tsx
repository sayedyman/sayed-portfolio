"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import { Logo } from "@/components/ui/Logo";
import {
  getPreferredLocale,
  localeOfPath,
  pathInLocale,
} from "@/lib/locale-preference";

// Locale-switch transition overlay (Sayed, 8 Dec 2026): the language
// change should feel smooth, with the site's "Preparing the experience..."
// preloader appearing DURING the switch (instead of a dry instant swap),
// entering and leaving with a nice animation, and the target language
// revealed as the overlay fades out. The text is in the TARGET language:
// Arabic when switching to ar, English when switching to en.
//
// The provider lives in the ROOT layout (above [locale]), so its state
// survives the locale navigation, which re-renders the [locale] layout.
// The overlay is explicitly controlled by the switch (start/end), NOT a
// Next.js loading.tsx boundary (which was deleted in 23d13d9 because its
// bg-background resolved to light mid-switch and caused the white flash).
// The strings below match src/i18n/messages/{en,ar}.json "loading" exactly.
//
// SMOOTHNESS (8 Dec 2026): the overlay used to animate via framer-motion
// (JS-driven requestAnimationFrame). When router.replace runs, the main
// thread is busy fetching the RSC payload and re-rendering the new page,
// so animation frames were dropped and the opacity jumped in big steps
// (measured: 0.03 -> 0.51 -> 0.97, a "pop" instead of a dissolve). The
// overlay now animates with pure CSS transitions on opacity/transform
// (inline style), which the browser runs on the COMPOSITOR thread: once
// the transition starts, no main-thread JS is needed, so it stays smooth
// even while the navigation work runs. The enter renders at opacity 0
// first and flips to 1 after a double requestAnimationFrame, so the
// browser paints the start state before the transition begins (no pop at
// the start). `will-change` promotes the overlay to its own layer so the
// fade does not repaint the page underneath.
//
// SEQUENCING (8 Dec 2026): the navigation must NOT run while the overlay
// is still fading in. The prefetched navigation renders the new page
// almost immediately, so with only an 80ms head start the new page was
// already visible while the overlay was at ~0.23 opacity (measured: new
// page at t=423ms, overlay full opacity only at t=600ms) — the new
// language ghosted through the semi-transparent overlay, which is the
// "cut" Sayed saw in his video. The navbar therefore awaits
// waitForEnter() (resolved by the enter transitionend, 900ms fallback)
// before calling router.replace: the overlay reaches opacity 1 over the
// OLD page first, the new page renders underneath it (hidden), and the
// exit then reveals it. The added wait is ~0.4s; the switch stays ~1.3s.
// It cannot break prefetch reuse: the prefetch is at most a few seconds
// old when the navigation runs, far inside staleTimes.dynamic=30.

type TargetLocale = "ar" | "en";

const LOADING_TEXT: Record<
  TargetLocale,
  { title: string; text: string }
> = {
  en: {
    title: "Preparing the experience...",
    text: "Loading content and getting everything ready",
  },
  ar: {
    title: "نجهّز التجربة...",
    text: "نحمّل المحتوى ونجهّز كل شيء",
  },
};

// Minimum time the overlay stays visible, so a fast (prefetched) switch
// does not make it flash for a frame.
const MIN_DISPLAY_MS = 700;
// Fallback for the enter wait (below): the enter is 350ms after a
// double-rAF (~2 frames), so it normally completes in ~400ms. If the
// transitionend event never fires (throttled tab, interrupted transition),
// resolve the wait anyway so the navigation is never stuck behind it.
const ENTER_FALLBACK_MS = 900;

type Phase = "hidden" | "entering" | "visible" | "exiting";

interface LocaleTransitionContextValue {
  isTransitioning: boolean;
  targetLocale: TargetLocale | null;
  startTransition: (target: TargetLocale) => void;
  endTransition: () => void;
  // Resolves when the enter transition has finished (overlay at opacity 1).
  // The navbar awaits it before navigating, so the new page never renders
  // under a semi-transparent overlay. Resolves immediately when no
  // transition is in progress.
  waitForEnter: () => Promise<void>;
  // True for a grace period after a locale switch finishes. In-viewport
  // links (navbar, hero CTA) read it to suppress their prefetch while it
  // is true: after a switch, the remounted links point at the new locale's
  // routes and would otherwise prefetch them immediately — a second
  // prefetch round for routes already prefetched in the old locale.
  // 30s matches staleTimes.dynamic: inside that window the old locale's
  // prefetches are still fresh, so re-prefetching the same routes in the
  // new locale is duplicate work; after it, normal prefetching resumes.
  // This lives in the provider (root layout, survives the locale
  // navigation) rather than in the navbar, because the navbar and the hero
  // both read it and either may remount on the switch. It is NOT a global
  // prefetch disable: it only ever applies around a locale switch, and a
  // click still navigates (fetching on demand) during the cooldown.
  linkPrefetchCoolDown: boolean;
}

// Link-prefetch cooldown after a locale switch (see the context field).
const LINK_PREFETCH_COOLDOWN_MS = 30000;
// Fallback unmount delay for the exit. The exit normally unmounts via the
// transitionend event (below); this is only a safety net in case the event
// never fires (interrupted transition). It is deliberately longer than the
// 400ms exit so it can never cut the fade short: the unmount timeout must
// NOT be tied to when hide() is called, because the CSS transition only
// starts once React has applied the style change, which can lag the call
// by ~200ms while the new page renders (measured: overlay unmounted at
// opacity 0.87 when the timeout fired on schedule but the transition
// started late).
const EXIT_FALLBACK_MS = 1000;

const LocaleTransitionContext =
  createContext<LocaleTransitionContextValue | null>(null);

export function useLocaleTransition() {
  const ctx = useContext(LocaleTransitionContext);
  if (!ctx) {
    throw new Error(
      "useLocaleTransition must be used inside LocaleTransitionProvider",
    );
  }
  return ctx;
}

export function LocaleTransitionProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [phase, setPhase] = useState<Phase>("hidden");
  const [targetLocale, setTargetLocale] = useState<TargetLocale | null>(null);
  // Overlay theme, captured at switch time (see startTransition): the
  // overlay's colours are derived from this STATE, not from the `dark`
  // class on <html>. The `dark` class is briefly wiped on a locale
  // navigation (React applies a cached RSC payload that can predate the
  // theme cookie), and every colour on the overlay (bg, title, subtitle)
  // transitions over 300ms via the global rule in globals.css — so during
  // a long wipe the overlay would visibly wash out toward light. By
  // pinning the colours to the theme read at switch time (cookie, falling
  // back to the system preference), the overlay is immune to the wipe no
  // matter how long it lasts. Values mirror globals.css (--background,
  // --foreground, --muted-foreground) for .dark and :root.
  const [overlayTheme, setOverlayTheme] = useState<"dark" | "light">("dark");
  const readTheme = useCallback((): "dark" | "light" => {
    if (typeof document === "undefined") return "dark";
    const m = document.cookie.match(/(?:^|; )theme=(dark|light)/);
    if (m) return m[1] as "dark" | "light";
    return window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  }, []);
  const router = useRouter();
  const pathname = usePathname();
  const startedAtRef = useRef(0);
  const hideTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const transitioningRef = useRef(false);
  // Link-prefetch cooldown state (see the context field): set when a
  // transition finishes, cleared 30s later.
  const [linkPrefetchCoolDown, setLinkPrefetchCoolDown] = useState(false);
  const linkCoolDownTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );
  // Enter-wait plumbing (see waitForEnter): the pending promise and its
  // resolver, plus the fallback timeout that resolves it if transitionend
  // never fires.
  const enterPromiseRef = useRef<Promise<void> | null>(null);
  const enterResolveRef = useRef<(() => void) | null>(null);
  const enterFallbackRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const resolveEnter = useCallback(() => {
    if (enterFallbackRef.current) {
      clearTimeout(enterFallbackRef.current);
      enterFallbackRef.current = null;
    }
    enterResolveRef.current?.();
    enterResolveRef.current = null;
    enterPromiseRef.current = null;
  }, []);

  const waitForEnter = useCallback(() => {
    return enterPromiseRef.current ?? Promise.resolve();
  }, []);

  // Start the post-switch link-prefetch cooldown (see the context field).
  const startLinkCoolDown = useCallback(() => {
    setLinkPrefetchCoolDown(true);
    if (linkCoolDownTimeoutRef.current) {
      clearTimeout(linkCoolDownTimeoutRef.current);
    }
    linkCoolDownTimeoutRef.current = setTimeout(() => {
      setLinkPrefetchCoolDown(false);
      linkCoolDownTimeoutRef.current = null;
    }, LINK_PREFETCH_COOLDOWN_MS);
  }, []);

  // Shared finish path for both exit completions (transitionend and the
  // fallback timeout): unmount the overlay AND start the link-prefetch
  // cooldown in the same batched update, so no render ever sees the
  // overlay gone with the cooldown still off — that one-render gap is
  // when the remounted links would prefetch in the new locale.
  const finishTransition = useCallback(() => {
    setPhase("hidden");
    setTargetLocale(null);
    startLinkCoolDown();
  }, [startLinkCoolDown]);

  const startTransition = useCallback((target: TargetLocale) => {
    // Capture the theme NOW (before the navigation can wipe `dark`): the
    // overlay's colours are pinned to this, so they cannot wash out.
    setOverlayTheme(readTheme());
    if (hideTimeoutRef.current) {
      clearTimeout(hideTimeoutRef.current);
      hideTimeoutRef.current = null;
    }
    // A previous enter wait, if any, is superseded by this new transition:
    // drop it WITHOUT resolving, so a stale await can never fire a
    // navigation to the old target (the newer flow navigates instead).
    // Its fallback timeout is cleared with it.
    if (enterFallbackRef.current) {
      clearTimeout(enterFallbackRef.current);
      enterFallbackRef.current = null;
    }
    enterResolveRef.current = null;
    enterPromiseRef.current = null;
    startedAtRef.current = Date.now();
    transitioningRef.current = true;
    setTargetLocale(target);
    // The navbar awaits this promise before navigating, so the new page
    // only renders once the overlay is fully opaque. Resolved by the enter
    // transitionend (below), or by the fallback if that never fires.
    enterPromiseRef.current = new Promise<void>((resolve) => {
      enterResolveRef.current = resolve;
    });
    enterFallbackRef.current = setTimeout(
      resolveEnter,
      ENTER_FALLBACK_MS,
    );
    // Mount at opacity 0; the effect below flips to "visible" after the
    // browser has painted the start state, so the CSS transition runs.
    setPhase("entering");
  }, [resolveEnter, readTheme]);

  const endTransition = useCallback(() => {
    if (!transitioningRef.current) return;
    const hide = () => {
      transitioningRef.current = false;
      setPhase("exiting");
      // Safety net only: the exit normally unmounts via transitionend on
      // the overlay (see below), which fires when the fade actually
      // finishes. This timeout only covers a transitionend that never
      // fires; it is long enough never to cut the fade short.
      hideTimeoutRef.current = setTimeout(() => {
        finishTransition();
      }, EXIT_FALLBACK_MS);
    };
    const elapsed = Date.now() - startedAtRef.current;
    const remaining = MIN_DISPLAY_MS - elapsed;
    if (remaining <= 0) {
      hide();
    } else {
      hideTimeoutRef.current = setTimeout(hide, remaining);
    }
  }, [finishTransition]);

  // Unmount when the exit fade actually finishes. transitionend fires once
  // per transitioned property; only the opacity one unmounts. The same
  // event also resolves the enter wait: when the phase is "visible" and the
  // opacity transition ends, the overlay is at opacity 1 and the navbar
  // may navigate (the new page then renders under the opaque overlay).
  const handleTransitionEnd = useCallback(
    (e: React.TransitionEvent<HTMLDivElement>) => {
      if (e.propertyName !== "opacity") return;
      if (phase === "visible") {
        resolveEnter();
        return;
      }
      if (phase === "exiting") {
        if (hideTimeoutRef.current) {
          clearTimeout(hideTimeoutRef.current);
          hideTimeoutRef.current = null;
        }
        finishTransition();
      }
    },
    [phase, resolveEnter, finishTransition],
  );

  // After the overlay mounts at opacity 0, flip it to visible on the next
  // paint (double rAF) so the enter transition has a painted start state.
  useEffect(() => {
    if (phase !== "entering") return;
    let raf1 = 0;
    let raf2 = 0;
    raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => setPhase("visible"));
    });
    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
    };
  }, [phase]);

  // Back/Forward keep the chosen language (28 Dec 2026): the switch
  // rewrites only the current history entry (router.replace), so entries
  // written before it still carry the old locale's URL and Back used to
  // resurrect the old language. On popstate, if the restored URL's
  // locale differs from the locale he explicitly chose (localStorage,
  // written only by the switch), replace it with the same page in the
  // chosen locale. No overlay: Back should feel instant, and the
  // replace targets the entry just restored, so history depth and the
  // Forward entry are untouched. No preference stored (never switched)
  // means no interference at all.
  // The replace must wait until Next has committed the restored entry:
  // replacing inside the popstate handler races Next's own history
  // restore, which then overwrites the replace (measured: Back to an
  // English entry after switching to Arabic stayed English). So popstate
  // only arms a flag, and the pathname effect below rewrites once the
  // restored pathname is actually rendered.
  const popStateAtRef = useRef(0);
  // No wrong-locale paint (28 Dec 2026, Sayed's live test): the rewrite
  // above landed correctly but the restored English page PAINTED first,
  // then visibly refreshed to Arabic. So on popstate — synchronously,
  // before the browser can paint the restored entry — cover the viewport
  // with the theme background, prefetch the corrected route, and reveal
  // only once the corrected pathname has committed (double rAF, so the
  // reveal itself never shows a half-rendered frame). The cover is a
  // plain DOM node, not React state: it must exist in the same task as
  // the popstate, before Next commits the restored entry.
  const coverRef = useRef<HTMLDivElement | null>(null);
  const coverTargetRef = useRef<string | null>(null);
  const coverTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const showCover = useCallback(
    (targetPath: string) => {
      coverTargetRef.current = targetPath;
      if (!coverRef.current) {
        const cover = document.createElement("div");
        cover.setAttribute("aria-hidden", "true");
        cover.dataset.localeCover = "true";
        cover.style.cssText =
          "position:fixed;inset:0;z-index:2147483647;pointer-events:none;";
        cover.style.backgroundColor =
          readTheme() === "dark" ? "#050505" : "#f8f8f6";
        document.body.appendChild(cover);
        coverRef.current = cover;
      }
      // Safety net: never leave the site covered if the corrected
      // navigation somehow never commits.
      if (coverTimeoutRef.current) clearTimeout(coverTimeoutRef.current);
      coverTimeoutRef.current = setTimeout(() => {
        coverRef.current?.remove();
        coverRef.current = null;
        coverTargetRef.current = null;
      }, 15000);
    },
    [readTheme],
  );
  const hideCover = useCallback(() => {
    if (coverTimeoutRef.current) {
      clearTimeout(coverTimeoutRef.current);
      coverTimeoutRef.current = null;
    }
    coverTargetRef.current = null;
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        coverRef.current?.remove();
        coverRef.current = null;
      });
    });
  }, []);
  useEffect(() => {
    const onPopState = () => {
      popStateAtRef.current = Date.now();
      const preferred = getPreferredLocale();
      const { pathname: path, search, hash } = window.location;
      if (!preferred || localeOfPath(path) === preferred) return;
      const target = `${pathInLocale(path, preferred)}${search}${hash}`;
      showCover(target);
      router.prefetch(target);
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [router, showCover]);
  useEffect(() => {
    if (!pathname) return;
    // Corrected route committed: reveal.
    if (
      coverTargetRef.current &&
      pathname === coverTargetRef.current.split(/[?#]/)[0]
    ) {
      hideCover();
      return;
    }
    if (Date.now() - popStateAtRef.current > 5000) return;
    const preferred = getPreferredLocale();
    if (!preferred || localeOfPath(pathname) === preferred) return;
    popStateAtRef.current = 0;
    const { search, hash } = window.location;
    router.replace(`${pathInLocale(pathname, preferred)}${search}${hash}`, {
      scroll: false,
    });
  }, [pathname, router, hideCover]);
  // Full-load history (entries from separate documents, restored from
  // bfcache or reloaded): no popstate reaches this document, so check on
  // mount/pageshow when the navigation itself was Back/Forward. A fresh
  // visit or shared link (type "navigate") and a reload are untouched —
  // the URL's locale renders as-is.
  useEffect(() => {
    const rewriteIfBackForward = () => {
      const nav = performance.getEntriesByType(
        "navigation",
      )[0] as PerformanceNavigationTiming | undefined;
      if (nav?.type !== "back_forward") return;
      const preferred = getPreferredLocale();
      const { pathname: path, search, hash } = window.location;
      if (!preferred || localeOfPath(path) === preferred) return;
      const target = `${pathInLocale(path, preferred)}${search}${hash}`;
      showCover(target);
      router.replace(target, { scroll: false });
    };
    rewriteIfBackForward();
    window.addEventListener("pageshow", rewriteIfBackForward);
    return () => window.removeEventListener("pageshow", rewriteIfBackForward);
  }, [router, showCover]);

  // Clear any pending hide / enter fallback / link cooldown if the
  // provider unmounts mid-transition.
  useEffect(() => {
    return () => {
      if (hideTimeoutRef.current) clearTimeout(hideTimeoutRef.current);
      if (enterFallbackRef.current) clearTimeout(enterFallbackRef.current);
      if (linkCoolDownTimeoutRef.current) {
        clearTimeout(linkCoolDownTimeoutRef.current);
      }
    };
  }, []);

  const target = targetLocale ?? "en";
  const copy = LOADING_TEXT[target];
  const isTransitioning = phase !== "hidden";
  const isVisible = phase === "visible";
  // Overlay colours pinned to the theme captured at switch time (see the
  // overlayTheme state above): immune to the `dark`-class wipe on
  // navigation. The bg-background / text-foreground /
  // text-muted-foreground classes stay as fallbacks; the inline styles
  // win and never reference the `dark`-dependent CSS variables.
  const overlayBg = overlayTheme === "dark" ? "#050505" : "#f8f8f6";
  const overlayFg = overlayTheme === "dark" ? "#ffffff" : "#111111";
  const overlayMuted = overlayTheme === "dark" ? "#A0A0A0" : "#666666";

  return (
    <LocaleTransitionContext.Provider
      value={{
        isTransitioning,
        targetLocale,
        startTransition,
        endTransition,
        waitForEnter,
        linkPrefetchCoolDown,
      }}
    >
      {children}
      {phase !== "hidden" && (
        <div
          key="locale-transition"
          dir={target === "ar" ? "rtl" : "ltr"}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-background"
          style={{
            // Compositor-driven transition: opacity + transform only, so
            // the fade stays smooth while the main thread is busy with
            // the navigation. Enter 0.35s ease-out, exit 0.4s ease-in-out.
            // background-color is ALSO transitioned (300ms, matching the
            // global rule in globals.css). It is now only a safety net:
            // the overlay's colours are pinned to overlayTheme (captured
            // at switch time, see above), so they do not depend on the
            // `dark` class at all and cannot wash out when it is wiped
            // on navigation — no matter how long the wipe lasts. (An
            // earlier fix relied on this transition alone to hide a
            // 1-frame wipe; Sayed still saw the flash on the live
            // preview, because the wipe can last long enough for the bg
            // to travel visibly toward light. Pinning the colours to
            // state removes the dependency instead of racing it.) The
            // transitionend handler below only reacts to `opacity`, so
            // the extra background-color transitionend events are ignored.
            opacity: isVisible ? 1 : 0,
            // Pinned to the theme captured at switch time (overlayBg): the
            // overlay's bg can no longer wash out when `dark` is wiped on
            // navigation, no matter how long the wipe lasts.
            backgroundColor: overlayBg,
            transform: isVisible
              ? "translateY(0)"
              : phase === "exiting"
                ? "translateY(-12px)"
                : "translateY(16px)",
            transition:
              phase === "exiting"
                ? "opacity 400ms ease-in-out, transform 400ms ease-in-out, background-color 300ms cubic-bezier(0.4, 0, 0.2, 1)"
                : "opacity 350ms ease-out, transform 350ms ease-out, background-color 300ms cubic-bezier(0.4, 0, 0.2, 1)",
            willChange: "opacity, transform",
          }}
          onTransitionEnd={handleTransitionEnd}
        >
          <div className="relative w-24 h-24 animate-pulse mb-8 flex justify-center items-center">
            <Logo className="w-full h-full" />
          </div>
          <div className="text-center">
            <p
              className="text-foreground font-heading font-medium text-lg uppercase tracking-widest mb-2"
              style={{
                // Pinned to the switch-time theme (overlayFg): the title
                // cannot dim toward the light value when `dark` is wiped.
                color: overlayFg,
                // Pin the font to the TARGET language: while the overlay
                // is up, <html> still carries the OLD locale's lang, so
                // the font-heading/body variables would resolve to the
                // old language's faces. These stacks mirror globals.css
                // (--font-heading is "Clash Display", Inter; Clash
                // Display is not loaded, so Inter is what renders).
                fontFamily:
                  target === "ar"
                    ? "var(--font-arabic-display)"
                    : '"Clash Display", "Inter", sans-serif',
              }}
            >
              {copy.title}
            </p>
            <p
              className="text-muted-foreground text-sm max-w-sm mx-auto"
              style={{
                // Pinned to the switch-time theme (overlayMuted).
                color: overlayMuted,
                fontFamily:
                  target === "ar"
                    ? "var(--font-arabic-sans)"
                    : '"Inter", sans-serif',
              }}
            >
              {copy.text}
            </p>
          </div>
        </div>
      )}
    </LocaleTransitionContext.Provider>
  );
}
