"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

// Page reveal: on arrival (pathname change, incl. back/forward), page
// blocks fade+rise top-to-bottom once. SSR content is visible; JS only
// adds the animation, so no-JS never hides anything.
export function PageReveal() {
  const pathname = usePathname();
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const main = document.querySelector("main");
    if (!main) return;
    let blocks = Array.from(main.querySelectorAll<HTMLElement>(":scope section, :scope article"));
    if (blocks.length === 0) {
      blocks = Array.from(main.querySelectorAll<HTMLElement>(":scope > * > *, :scope > *"));
    }
    blocks.sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top);
    blocks.slice(0, 6).forEach((el, i) => {
      el.style.animationDelay = `${i * 140}ms`;
      el.classList.remove("page-reveal-in");
      void el.offsetWidth; // restart animation on repeat visits
      el.classList.add("page-reveal-in");
    });
  }, [pathname]);
  return null;
}
