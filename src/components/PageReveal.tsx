"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

// Page reveal: on arrival (pathname change, incl. back/forward), content
// rises into view top-to-bottom at fine granularity — page heading first,
// then its subtext, then each card/item individually — matching the
// scroll-reveal feel. SSR content is visible; JS only adds the animation,
// so no-JS never hides anything.
export function PageReveal() {
  const pathname = usePathname();
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const main = document.querySelector("main");
    if (!main) return;

    const picked: HTMLElement[] = [];
    const seen = new Set<HTMLElement>();
    const add = (el: HTMLElement | null) => {
      if (!el || seen.has(el)) return;
      // Skip anything nested inside an already-picked element (e.g. the
      // h2 inside a certificate card) so nothing animates twice.
      if (picked.some((p) => p.contains(el))) return;
      seen.add(el);
      picked.push(el);
    };

    // 1) Page heading, 2) the subtext right after it.
    const heading = main.querySelector<HTMLElement>("h1") ?? main.querySelector<HTMLElement>("h2");
    add(heading);
    if (heading) {
      const headerScope = heading.closest("section, header, div") ?? main;
      const sub = Array.from(headerScope.querySelectorAll<HTMLElement>("p")).find(
        (p) =>
          p.compareDocumentPosition(heading) & Node.DOCUMENT_POSITION_PRECEDING &&
          Math.abs(p.getBoundingClientRect().top - heading.getBoundingClientRect().top) < 600,
      );
      add(sub ?? null);
    }

    // 3) Cards/items: articles first; if a page has none, grid children.
    let items = Array.from(main.querySelectorAll<HTMLElement>("article"));
    if (items.length === 0) {
      const grids = Array.from(main.querySelectorAll<HTMLElement>("*"))
        .filter((el) => getComputedStyle(el).display === "grid" && el.children.length >= 2)
        .sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top);
      // Only the topmost grid's children, so nested/lower grids don't leak in.
      items = grids.length
        ? (Array.from(grids[0].children) as HTMLElement[]).filter(
            (el) => el.getBoundingClientRect().height > 40,
          )
        : [];
    }
    // Then section headings further down (e.g. home sections).
    const sectionHeadings = Array.from(main.querySelectorAll<HTMLElement>("h2"));

    const viewportLimit = window.innerHeight * 1.3;
    [...items, ...sectionHeadings]
      .filter((el) => el.getBoundingClientRect().top < viewportLimit)
      .sort((a, b) => {
        const ra = a.getBoundingClientRect();
        const rb = b.getBoundingClientRect();
        return ra.top - rb.top || ra.left - rb.left;
      })
      .forEach(add);

    // Fallback: whole blocks, as before.
    if (picked.length === 0) {
      Array.from(main.querySelectorAll<HTMLElement>(":scope section, :scope article"))
        .slice(0, 6)
        .forEach(add);
    }

    picked.slice(0, 9).forEach((el, i) => {
      el.style.animationDelay = `${i * 120}ms`;
      el.classList.remove("page-reveal-in");
      void el.offsetWidth; // restart animation on repeat visits
      el.classList.add("page-reveal-in");
    });
  }, [pathname]);
  return null;
}
