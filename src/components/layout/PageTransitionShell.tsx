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
// same flow character (quick slide through strong motion blur) as an
// enter animation on the real content, which cannot snapshot blank.
// The page key strips the /ar prefix so switching language (same page,
// other locale) does not animate; only real page changes play.
export function PageTransitionShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname() ?? "/";
  const pageKey = pathname.replace(/^\/ar(?=\/|$)/, "") || "/";
  const ref = useRef<HTMLDivElement>(null);
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const el = ref.current;
    if (!el) return;
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    // Arabic is RTL: forward enters from the left, like the demo mirrored.
    const from =
      document.documentElement.dir === "rtl" ? "-45%" : "45%";
    const animation = el.animate(
      reduce
        ? [{ opacity: 0 }, { opacity: 1 }]
        : [
            {
              opacity: 0.35,
              transform: `translateX(${from})`,
              filter: "blur(16px)",
            },
            { opacity: 1, transform: "none", filter: "blur(0px)" },
          ],
      {
        duration: reduce ? 200 : 550,
        easing: "cubic-bezier(0.22, 1, 0.36, 1)",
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
