"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/**
 * PageTransition (28 Dec 2026): smooth fade/rise between internal pages
 * using the browser View Transitions API (same tech as the circular theme
 * reveal). React 19.2 has no <ViewTransition> component, so this
 * intercepts plain internal link clicks and drives startViewTransition
 * manually around router.push.
 *
 * Guardrails: same-origin only, no modifier keys, no target=_blank, no
 * hash-only links, no locale change (language switch keeps its own
 * overlay and in-place behaviour), reduced-motion and unsupported
 * browsers navigate normally. Back/forward are untouched.
 */
export function PageTransition() {
  const router = useRouter();

  useEffect(() => {
    if (typeof document.startViewTransition !== "function") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const localeOf = (path: string) =>
      path === "/ar" || path.startsWith("/ar/") ? "ar" : "en";

    const onClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }
      const anchor = (event.target as HTMLElement).closest?.("a");
      if (!anchor) return;
      const href = anchor.getAttribute("href");
      if (!href || href.startsWith("#")) return;
      if (anchor.target && anchor.target !== "_self") return;
      if (anchor.hasAttribute("download")) return;

      const url = new URL(href, window.location.href);
      if (url.origin !== window.location.origin) return;
      if (url.pathname === window.location.pathname) return;
      // Never animate a locale change: the language switch has its own
      // overlay, and back-navigation locale handling must stay untouched.
      if (localeOf(url.pathname) !== localeOf(window.location.pathname)) return;

      event.preventDefault();
      // Capture phase: keep Next Link's own click handler from racing a
      // second navigation against the transition.
      event.stopPropagation();
      const destination = url.pathname + url.search + url.hash;
      document.documentElement.classList.add("page-vt");
      const transition = document.startViewTransition(async () => {
        router.push(destination);
        // Wait for the new route to commit (or give up after 800ms so a
        // slow fetch never freezes the old page snapshot).
        const deadline = performance.now() + 800;
        while (
          window.location.pathname !== url.pathname &&
          performance.now() < deadline
        ) {
          await new Promise((resolve) => setTimeout(resolve, 16));
        }
        // No rAF here: rendering is suppressed during the transition
        // callback, so rAF would deadlock until the browser aborts it.
        await new Promise((resolve) => setTimeout(resolve, 50));
      });
      transition.finished.finally(() => {
        document.documentElement.classList.remove("page-vt");
      });
    };

    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [router]);

  return null;
}
