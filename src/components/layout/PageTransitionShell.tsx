"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

// Experiment (1 Jan 2027): Animate UI "flow" page transition around page
// content only, so Navbar/Footer stay still.
//
// Why not the Animate UI ViewTransition component itself: verified with
// screencast frames on a production build, its snapshots painted blank
// here — the new page is captured before its reveal animations run
// (sections start at opacity 0), so navigation read as old page ->
// blank -> new page and Sayed saw no animation at all. This plays the
// same flow character (slide through strong motion blur) as an enter
// animation on the real content, which cannot snapshot blank.
//
// Sayed's tuning (1 Jan 2027): slower and more prominent (0.85s), and
// direction tied to the navigation movement, not just the language:
// - Between top-level pages (Navbar order), moving to a later page
//   travels one way and coming back to an earlier page reverses it.
//   Arabic certificates -> stories moves toward the left, stories ->
//   certificates toward the right; English mirrors.
// - Into a deeper page (stories -> novel -> chapter) direction follows
//   the language: Arabic enters from the left moving right, English
//   from the right moving left. Coming back up reverses it.
// - Switching language on the same page does not animate: the page key
//   strips the /ar prefix, so only real page changes play. Browser
//   back/forward animate too, via previous-path tracking.

// Top-level route order, following the Navbar (home sections first,
// then certificates, stories, apps, contact last).
const ROUTE_ORDER = [
  "/",
  "/projects",
  "/articles",
  "/certificates",
  "/stories",
  "/apps",
  "/about",
  "/contact",
];

function segments(path: string): string[] {
  return path.split("/").filter(Boolean);
}

function topIndex(path: string): number {
  const top = segments(path)[0];
  const idx = ROUTE_ORDER.indexOf(top ? `/${top}` : "/");
  return idx === -1 ? ROUTE_ORDER.length : idx;
}

// Returns the translateX sign the new page enters FROM:
// -1 = enters from the left (moves right), +1 = from the right
// (moves left).
function enterFromSign(prev: string, next: string, rtl: boolean): number {
  const prevDepth = segments(prev).length;
  const nextDepth = segments(next).length;
  if (nextDepth !== prevDepth) {
    // Deeper: by language (Arabic from the left, English from the
    // right). Back up: reversed.
    const deeper = nextDepth > prevDepth;
    const from = rtl ? -1 : 1;
    return deeper ? from : -from;
  }
  const prevTop = topIndex(prev);
  const nextTop = topIndex(next);
  if (nextTop !== prevTop) {
    // Later page in Navbar order: Arabic travels toward the left
    // (enters from the right), English toward the right (enters from
    // the left). Earlier page reverses.
    const later = nextTop > prevTop;
    const from = rtl ? 1 : -1;
    return later ? from : -from;
  }
  // Same depth, same section (e.g. novel -> novel): language default.
  return rtl ? -1 : 1;
}

export function PageTransitionShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname() ?? "/";
  const pageKey = pathname.replace(/^\/ar(?=\/|$)/, "") || "/";
  const ref = useRef<HTMLDivElement>(null);
  const prevKey = useRef<string | null>(null);

  useEffect(() => {
    const prev = prevKey.current;
    prevKey.current = pageKey;
    if (prev === null || prev === pageKey) return;
    const el = ref.current;
    if (!el) return;
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const rtl = document.documentElement.dir === "rtl";
    const sign = enterFromSign(prev, pageKey, rtl);
    const from = `${sign * 50}%`;
    const animation = el.animate(
      reduce
        ? [{ opacity: 0 }, { opacity: 1 }]
        : [
            {
              opacity: 0.3,
              transform: `translateX(${from})`,
              filter: "blur(18px)",
            },
            { opacity: 1, transform: "none", filter: "blur(0px)" },
          ],
      {
        duration: reduce ? 200 : 850,
        // Even, confident travel with a short settle — no long tail
        // that reads as lag at the end.
        easing: "cubic-bezier(0.25, 0.8, 0.35, 1)",
      },
    );
    return () => animation.cancel();
  }, [pageKey]);

  return (
    <div ref={ref} className="overflow-x-clip">
      {children}
    </div>
  );
}
