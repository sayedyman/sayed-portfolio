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
import { Logo } from "@/components/ui/Logo";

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

type Phase = "hidden" | "entering" | "visible" | "exiting";

interface LocaleTransitionContextValue {
  isTransitioning: boolean;
  targetLocale: TargetLocale | null;
  startTransition: (target: TargetLocale) => void;
  endTransition: () => void;
}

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
  const startedAtRef = useRef(0);
  const hideTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const transitioningRef = useRef(false);

  const startTransition = useCallback((target: TargetLocale) => {
    if (hideTimeoutRef.current) {
      clearTimeout(hideTimeoutRef.current);
      hideTimeoutRef.current = null;
    }
    startedAtRef.current = Date.now();
    transitioningRef.current = true;
    setTargetLocale(target);
    // Mount at opacity 0; the effect below flips to "visible" after the
    // browser has painted the start state, so the CSS transition runs.
    setPhase("entering");
  }, []);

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
        setPhase("hidden");
        setTargetLocale(null);
      }, EXIT_FALLBACK_MS);
    };
    const elapsed = Date.now() - startedAtRef.current;
    const remaining = MIN_DISPLAY_MS - elapsed;
    if (remaining <= 0) {
      hide();
    } else {
      hideTimeoutRef.current = setTimeout(hide, remaining);
    }
  }, []);

  // Unmount when the exit fade actually finishes. transitionend fires once
  // per transitioned property; only the opacity one unmounts.
  const handleTransitionEnd = useCallback(
    (e: React.TransitionEvent<HTMLDivElement>) => {
      if (phase === "exiting" && e.propertyName === "opacity") {
        if (hideTimeoutRef.current) {
          clearTimeout(hideTimeoutRef.current);
          hideTimeoutRef.current = null;
        }
        setPhase("hidden");
        setTargetLocale(null);
      }
    },
    [phase],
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

  // Clear any pending hide if the provider unmounts mid-transition.
  useEffect(() => {
    return () => {
      if (hideTimeoutRef.current) clearTimeout(hideTimeoutRef.current);
    };
  }, []);

  const target = targetLocale ?? "en";
  const copy = LOADING_TEXT[target];
  const isTransitioning = phase !== "hidden";
  const isVisible = phase === "visible";

  return (
    <LocaleTransitionContext.Provider
      value={{ isTransitioning, targetLocale, startTransition, endTransition }}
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
            opacity: isVisible ? 1 : 0,
            transform: isVisible
              ? "translateY(0)"
              : phase === "exiting"
                ? "translateY(-12px)"
                : "translateY(16px)",
            transition:
              phase === "exiting"
                ? "opacity 400ms ease-in-out, transform 400ms ease-in-out"
                : "opacity 350ms ease-out, transform 350ms ease-out",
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
