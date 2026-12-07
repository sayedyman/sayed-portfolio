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
import { AnimatePresence, motion } from "framer-motion";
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
  const [isTransitioning, setIsTransitioning] = useState(false);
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
    setIsTransitioning(true);
  }, []);

  const endTransition = useCallback(() => {
    if (!transitioningRef.current) return;
    const elapsed = Date.now() - startedAtRef.current;
    const remaining = MIN_DISPLAY_MS - elapsed;
    if (remaining <= 0) {
      transitioningRef.current = false;
      setIsTransitioning(false);
    } else {
      hideTimeoutRef.current = setTimeout(() => {
        transitioningRef.current = false;
        setIsTransitioning(false);
      }, remaining);
    }
  }, []);

  // Clear a pending hide if the provider unmounts mid-transition.
  useEffect(() => {
    return () => {
      if (hideTimeoutRef.current) clearTimeout(hideTimeoutRef.current);
    };
  }, []);

  const target = targetLocale ?? "en";
  const copy = LOADING_TEXT[target];

  return (
    <LocaleTransitionContext.Provider
      value={{ isTransitioning, targetLocale, startTransition, endTransition }}
    >
      {children}
      <AnimatePresence
        onExitComplete={() => {
          // Only clear the target once the exit animation has finished, so
          // the overlay keeps its text while it fades out.
          setTargetLocale(null);
        }}
      >
        {isTransitioning && (
          <motion.div
            key="locale-transition"
            dir={target === "ar" ? "rtl" : "ltr"}
            className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-background"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{
              opacity: 0,
              y: -12,
              transition: { duration: 0.4, ease: "easeInOut" },
            }}
            transition={{ duration: 0.35, ease: "easeOut" }}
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
          </motion.div>
        )}
      </AnimatePresence>
    </LocaleTransitionContext.Provider>
  );
}
