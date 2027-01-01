"use client";

import { useState, useEffect, useRef } from "react";
import { useTranslations, useLocale } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { useRouter as useNextRouter } from "next/navigation";
import { motion, useScroll, useMotionValueEvent, AnimatePresence } from "framer-motion";
import { useLenis } from "lenis/react";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { Container } from "./Container";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { Logo } from "@/components/ui/Logo";
import { useActiveSection } from "@/hooks/useActiveSection";
import { ArrowUpRight } from "lucide-react";
import { localeSwitch } from "@/lib/locale-switch";
import { setPreferredLocale } from "@/lib/locale-preference";
import { useLocaleTransition } from "@/components/LocaleTransitionProvider";

const menuVariants = {
  closed: {
    opacity: 0,
    transition: {
      duration: 0.5,
      ease: [0.16, 1, 0.3, 1] as const,
      when: "afterChildren"
    }
  },
  open: {
    opacity: 1,
    transition: {
      duration: 0.6,
      ease: [0.16, 1, 0.3, 1] as const,
      when: "beforeChildren",
      staggerChildren: 0.08
    }
  }
};

const linkVariants = {
  closed: {
    opacity: 0,
    y: 20,
    transition: {
      duration: 0.4,
      ease: [0.16, 1, 0.3, 1] as const
    }
  },
  open: {
    opacity: 1,
    y: 0,
    transition: {
      type: "spring" as const,
      stiffness: 90,
      damping: 18,
      mass: 0.8
    }
  }
};


const navLinks = [
  { key: "work", href: "/#work", id: "work" },
  { key: "services", href: "/#services", id: "services" },
  { key: "about", href: "/#about", id: "about" },
  { key: "articles", href: "/#journal", id: "journal" },
  { key: "certificates", href: "/certificates", id: "certificates" },
  { key: "stories", href: "/stories", id: "stories" },
  { key: "apps", href: "/apps", id: "apps" },
] as const;

export function Navbar() {
  const t = useTranslations("nav");
  const locale = useLocale();
  // Raw Next router (not next-intl's): next-intl's router always forces a
  // locale prefix when a `locale` option is passed, so switching to English
  // built `/en`, which the middleware 307-redirects to `/` — a wasted
  // round trip on every prefetch/navigation, and it broke prefetch reuse
  // (prefetch cached under `/`, navigation requested `/en`, so the click
  // re-fetched the RSC payload). The raw router navigates to the exact
  // canonical path we pass. localeCookie is false, so nothing is lost by
  // skipping next-intl's cookie sync; usePathname (next-intl) still gives
  // the path without the locale prefix.
  const router = useNextRouter();
  const { scrollY } = useScroll();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();
  const lenis = useLenis();
  const { startTransition, waitForEnter, isTransitioning, linkPrefetchCoolDown } =
    useLocaleTransition();
  const { activeId, setManualActiveId } = useActiveSection([
    "home",
    "work",
    "services",
    "about",
    "journal",
  ]);

  // Same path in the other locale, keeping any query string and hash.
  // Canonical URL for the target locale: English (default, as-needed) has
  // no prefix; Arabic lives under /ar. Using the canonical path (instead
  // of next-intl's forced `/en`) avoids the 307 redirect and keeps the
  // prefetch cache key identical to the navigation URL, so the click
  // reuses the hover prefetch instead of re-fetching the RSC payload.
  const targetLocaleUrl = () => {
    const nextLocale: "ar" | "en" = locale === "ar" ? "en" : "ar";
    const suffix =
      typeof window === "undefined"
        ? ""
        : window.location.search + window.location.hash;
    const path =
      nextLocale === "ar"
        ? pathname === "/"
          ? "/ar"
          : `/ar${pathname}`
        : pathname;
    return { nextLocale, url: `${path}${suffix}` };
  };

  // Prefetch the other locale so the switch is instant: the RSC payload is
  // already cached when he clicks. Called on hover/focus of the language
  // button and again right before the replace. kind "full" (not the
  // default "auto"): "auto" only prefetches the App Shell for a dynamic
  // page, so the click still fetched the full 34kB RSC; "full" fetches the
  // whole payload, so the navigation reuses it and issues no fetch.
  // Deduped by URL (hover + focus can fire twice for one hover).
  const lastPrefetchRef = useRef<{ url: string; at: number } | null>(null);
  const prefetchLocale = () => {
    const { url } = targetLocaleUrl();
    const last = lastPrefetchRef.current;
    if (last && last.url === url && Date.now() - last.at < 30000) return;
    lastPrefetchRef.current = { url, at: Date.now() };
    router.prefetch(url, { kind: "full" });
  };

  // Links prefetch only when neither the overlay nor the post-switch
  // cooldown suppresses them. The cooldown lives in the provider (root
  // layout, survives the locale navigation) and starts the moment a
  // transition finishes, in the same batched update that unmounts the
  // overlay — so no render ever sees the overlay gone with the cooldown
  // still off, which is when the remounted links would prefetch in the
  // new locale. See the provider for why the window is 30s.
  const suppressLinkPrefetch = isTransitioning || linkPrefetchCoolDown;

  const switchLocale = async () => {
    // Mark the switch so the new locale's hero/sections skip their enter
    // animations and appear at full opacity immediately.
    localeSwitch.justSwitched = true;
    prefetchLocale();
    const { nextLocale, url } = targetLocaleUrl();
    // Remember the explicit choice: Back/Forward restore history entries
    // written in the old locale, and the provider rewrites those to this
    // locale so the language only changes when he switches it.
    setPreferredLocale(nextLocale);
    // Show the "Preparing the experience..." overlay in the TARGET
    // language; it fades out when the new locale's page loads, revealing
    // the new language as it disappears.
    startTransition(nextLocale);
    // Wait until the overlay has FULLY faded in (opacity 1) before
    // navigating. The prefetched navigation renders the new page almost
    // immediately, so navigating earlier shows the new page through the
    // still-transparent overlay (measured: new page visible at overlay
    // opacity 0.23, full opacity only ~180ms later). The enter is 0.35s,
    // so this adds ~0.4s and the switch stays ~1.3s total. The wait is
    // resolved by the enter transitionend (900ms fallback), and it cannot
    // break prefetch reuse: the prefetch is at most a few seconds old
    // when the navigation runs, far inside staleTimes.dynamic=30.
    await waitForEnter();
    router.replace(url);
  };

  const isLinkActive = (link: (typeof navLinks)[number]) => {
    if (link.href === "/certificates" || link.href === "/stories" || link.href === "/apps") {
      return pathname === link.href || pathname.startsWith(`${link.href}/`);
    }
    if (link.href.startsWith("/#")) {
      return pathname === "/" && activeId === link.id;
    }
    return false;
  };

  useEffect(() => {
    // mounted state removed as it is no longer needed
  }, []);

  // Escape key close
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Close on route change
  useEffect(() => {
    const timer = setTimeout(() => setIsOpen(false), 0);
    return () => clearTimeout(timer);
  }, [pathname]);

  // Lock scrolling when drawer open
  useEffect(() => {
    if (isOpen) {
      lenis?.stop();
    } else {
      lenis?.start();
    }
    return () => {
      lenis?.start();
    };
  }, [isOpen, lenis]);

  useMotionValueEvent(scrollY, "change", (latest) => {
    if (latest > 50) {
      setIsScrolled(true);
    } else {
      setIsScrolled(false);
    }
  });

  const handleScroll = (e: React.MouseEvent<HTMLAnchorElement, MouseEvent>) => {
    const href = e.currentTarget.getAttribute("href");
    if (!href) return;

    // The rendered href carries the locale prefix ("/ar/#work"), so parse the
    // hash out of it instead of matching the "/#" prefix, and use the
    // locale-stripped pathname for the same-page check.
    const hashIndex = href.indexOf("#");
    const isHome = pathname === "/";

    if (hashIndex === -1) {
      // Only the logo (href "/" or "/ar") scrolls to top on the homepage.
      // Any other non-hash link (/certificates, /contact) must navigate
      // normally: the previous check intercepted every non-hash href on the
      // homepage, so Certificates and Contact did nothing there (they just
      // scrolled to top). This restores origin/main's behaviour (main only
      // intercepted href === "/" and "/#" links), adapted for the /ar prefix.
      const isLogo = href === "/" || href === "/ar";
      if (isLogo && isHome) {
        e.preventDefault();
        if (lenis) {
          lenis.start();
          lenis.scrollTo(0, { offset: 0, duration: 1.5 });
        } else {
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
      }
      return;
    }

    const target = href.slice(hashIndex);
    if (isHome) {
      e.preventDefault();
      if (lenis) {
        lenis.start();
        lenis.scrollTo(target, { offset: -80, duration: 1.5 });
      } else {
        const element = document.querySelector(target);
        if (element) {
          const top = element.getBoundingClientRect().top + window.scrollY - 80;
          window.scrollTo({ top, behavior: "smooth" });
        }
      }
    }
  };

  const handleMobileLinkClick = (e: React.MouseEvent<HTMLAnchorElement, MouseEvent>) => {
    // 1. Execute navigation/scroll first
    handleScroll(e);
    
    // 2. Ensure scrolling is unlocked if it was locked by the drawer
    lenis?.start();

    // 3. Delay closing the menu slightly so navigation has priority
    setTimeout(() => {
      setIsOpen(false);
    }, 150);
  };

  const menuButtonLabel = isOpen ? t("menuClose") : t("menuOpen");

  return (
    <>
      <motion.header 
        className="fixed top-0 left-0 w-full z-50 pointer-events-none"
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      >
        <Container>
          <div className={`pointer-events-auto relative mx-auto w-full transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] flex items-center justify-between ${
            isScrolled 
              ? "mt-3 sm:mt-5 max-w-[960px] bg-background/80 backdrop-blur-md border border-border/40 shadow-sm rounded-2xl py-2 px-4 sm:px-6"
              : "mt-0 max-w-full pt-[max(env(safe-area-inset-top),1.5rem)] md:pt-[max(env(safe-area-inset-top),2rem)] pb-4 md:pb-6 lg:pb-8 px-0 bg-transparent border-transparent"
          }`}>
            <Link href="/" prefetch={suppressLinkPrefetch ? false : true} onClick={handleScroll} aria-label={t("logoHome")} className="z-50 relative shrink-0 h-[36px] md:h-[48px] w-[140px] lg:w-[150px] xl:w-[180px] ms-2 md:ms-4 flex items-center justify-start group">
              <Logo 
                className="h-full w-auto max-w-full text-foreground group-hover:scale-[1.03] group-hover:opacity-90 touch-active transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] drop-shadow-md"
                preserveAspectRatio="xMinYMid meet"
              />
            </Link>

            <nav className="hidden lg:flex flex-1 items-center justify-center gap-5 xl:gap-6 px-4 dark:mix-blend-difference">
              {navLinks.map((link) => {
                const active = isLinkActive(link);
                return (
                  <Link 
                    key={link.key}
                    href={link.href} 
                    // While the locale-switch overlay is up (and for a
                    // grace period after it ends), do not let the navbar
                    // links prefetch their routes (certificates, contact,
                    // home): the switch remounts the navbar and the links
                    // would otherwise fire a prefetch round in the new
                    // locale. Prefetch resumes normally 30s after the
                    // transition ends (see linkPrefetchCoolDown).
                    prefetch={suppressLinkPrefetch || link.href.startsWith("/#") ? false : true}
                    onClick={(e) => {
                      handleScroll(e);
                      if (link.href.startsWith("/#")) setManualActiveId(link.id);
                    }} 
                    className={`text-sm whitespace-nowrap transition-all duration-300 touch-active hover:opacity-70 ${
                      active ? "text-primary font-bold" : "font-medium"
                    }`}
                  >
                    {t(link.key)}
                  </Link>
                );
              })}
            </nav>

            {/* Desktop CTA Only */}
            <div className="hidden lg:flex shrink-0 items-center gap-3 xl:gap-4">
              <button
                type="button"
                onClick={switchLocale}
                onMouseEnter={prefetchLocale}
                onFocus={prefetchLocale}
                aria-label={`${t("switchLanguage")}: ${t("otherLanguage")}`}
                className="text-sm font-medium px-3 py-2 rounded-full border border-border/50 hover:border-primary/50 transition-colors"
              >
                {t("otherLanguage")}
              </button>
              <ThemeToggle />
              <Link href="/contact" prefetch={suppressLinkPrefetch ? false : true} passHref className="cursor-pointer">
                <motion.div
                  initial="idle"
                  whileHover="hover"
                  variants={{
                    idle: { scale: 1 },
                    hover: { scale: 1.04 }
                  }}
                  transition={{ type: "spring", stiffness: 400, damping: 25 }}
                  className="cursor-pointer"
                >
                  <MagneticButton 
                    variant="secondary" 
                    className="cursor-pointer relative py-2.5 px-6 text-sm animate-idle-shimmer group overflow-hidden border border-border/50 hover:border-transparent transition-colors duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:shadow-[0_0_20px_rgba(255,229,0,0.15)] [&>span]:static"
                  >
                    <span className="absolute inset-0 w-full h-full bg-primary origin-start scale-x-0 group-hover:scale-x-100 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]" />
                    <span className="relative flex flex-col items-start justify-start h-[20px] w-full">
                      <span className="leading-none mt-[3px] group-hover:-translate-y-[8px] transition-transform duration-300 ease-out group-hover:text-black">
                        {t("hireMe")}
                      </span>
                      <span className="opacity-0 group-hover:opacity-100 group-hover:-translate-y-[8px] transition-all duration-300 ease-out text-black mt-1">
                        <ArrowUpRight className="w-4 h-4 stroke-[2] rtl:-scale-x-100" />
                      </span>
                    </span>
                  </MagneticButton>
                </motion.div>
              </Link>
            </div>

            {/* Mobile Hamburger Trigger Dial */}
              <div className="flex lg:hidden items-center z-50">
                <MagneticButton 
                  variant="secondary" 
                  onClick={() => setIsOpen(!isOpen)}
                  ariaLabel={menuButtonLabel}
                  ariaExpanded={isOpen}
                  className="w-11 h-11 p-0 rounded-full flex items-center justify-center animate-idle-shimmer"
                >
                  <div className="relative w-5 h-5 flex items-center justify-center">
                    <motion.span 
                      animate={isOpen ? { rotate: 45, y: 0 } : { rotate: 0, y: -5 }}
                      className="absolute w-5 h-[1.5px] bg-foreground rounded-full"
                      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                    />
                    <motion.span 
                      animate={isOpen ? { opacity: 0, scale: 0.8 } : { opacity: 1, scale: 1 }}
                      className="absolute w-5 h-[1.5px] bg-foreground rounded-full"
                      transition={{ duration: 0.2 }}
                    />
                    <motion.span 
                      animate={isOpen ? { rotate: -45, y: 0 } : { rotate: 0, y: 5 }}
                      className="absolute w-5 h-[1.5px] bg-foreground rounded-full"
                      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                    />
                  </div>
                </MagneticButton>
              </div>
          </div>
        </Container>
      </motion.header>

      {/* Cinematic Fullscreen Mobile Drawer */}
        <AnimatePresence>
          {isOpen && (
            <motion.nav
              variants={menuVariants}
              initial="closed"
              animate="open"
              exit="closed"
              className="fixed inset-0 z-40 bg-background/98 backdrop-blur-lg border-b border-border/40 flex flex-col justify-between h-screen h-dvh overflow-x-hidden"
            >
              <div 
                onClick={() => setIsOpen(false)} 
                className="absolute inset-0 z-0 bg-transparent"
              />
              <div data-lenis-prevent className="relative z-10 flex-1 min-h-0 flex flex-col justify-between pt-[calc(max(env(safe-area-inset-top),1.5rem)+5.5rem)] px-6 pb-[calc(max(env(safe-area-inset-bottom),2rem)+1.5rem)] overflow-y-auto overscroll-contain touch-pan-y w-full">
                <div className="flex flex-col gap-8 mt-4">
                  {navLinks.map((link, idx) => {
                    const active = isLinkActive(link);
                    return (
                    <motion.div key={link.key} variants={linkVariants}>
                      <Link 
                        href={link.href} 
                        prefetch={suppressLinkPrefetch || link.href.startsWith("/#") ? false : true}
                        onClick={(e) => {
                          handleMobileLinkClick(e);
                          if (link.href.startsWith("/#")) setManualActiveId(link.id);
                        }}
                        className="group flex items-baseline gap-4 py-3 border-b border-border/5 touch-active"
                      >
                        <span className={`font-heading text-sm font-semibold tracking-widest transition-colors duration-300 ${active ? 'text-accent-text' : 'text-accent-text/50'}`}>0{idx + 1}</span>
                        <span className={`text-3xl font-heading tracking-tight uppercase group-hover:text-primary transition-all duration-300 ${active ? 'text-primary font-bold' : 'font-medium'}`}>
                          {t(link.key)}
                        </span>
                      </Link>
                    </motion.div>
                  )})}
                </div>

                <div className="flex flex-col gap-8 mt-12 w-full">
                  <motion.div variants={linkVariants} className="flex items-center justify-between w-full">
                    <span className="text-xs font-semibold tracking-widest uppercase text-muted-foreground">{t("theme")}</span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={switchLocale}
                        onMouseEnter={prefetchLocale}
                        onFocus={prefetchLocale}
                        aria-label={`${t("switchLanguage")}: ${t("otherLanguage")}`}
                        className="text-sm font-medium px-3 py-2 rounded-full border border-border/50 hover:border-primary/50 transition-colors"
                      >
                        {t("otherLanguage")}
                      </button>
                      <ThemeToggle />
                    </div>
                  </motion.div>
                  <motion.div variants={linkVariants} className="flex flex-col gap-4 w-full">
                    <Link href="/contact" prefetch={suppressLinkPrefetch ? false : true} passHref onClick={handleMobileLinkClick} className="w-full">
                      <MagneticButton className="w-full justify-center px-8 py-4 text-xs font-semibold tracking-widest uppercase touch-active">
                        {t("menuCta")}
                      </MagneticButton>
                    </Link>
                    <Link href="/#work" passHref onClick={handleMobileLinkClick} className="w-full">
                      <MagneticButton variant="ghost" className="w-full justify-center px-8 py-4 text-xs font-semibold tracking-widest uppercase border border-border/50 touch-active">
                        {t("menuProjects")}
                      </MagneticButton>
                    </Link>
                  </motion.div>

                  <motion.div 
                    variants={linkVariants} 
                    className="flex items-center justify-between border-t border-border/10 pt-6 text-[10px] font-medium text-muted-foreground uppercase tracking-[0.25em]"
                  >
                    {[
                      { name: "LinkedIn", href: "https://www.linkedin.com/in/sayed-ayman/" },
                      { name: "Behance", href: "https://www.behance.net/sayedelghanam1" },
                      { name: "GitHub", href: "https://github.com/sayedyman" }
                    ].map((social) => (
                      <a 
                        key={social.name}
                        href={social.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="opacity-70 hover:opacity-100 hover:text-foreground dark:hover:text-primary transition-colors"
                      >
                        {social.name}
                      </a>
                    ))}
                  </motion.div>
                </div>
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
    </>
  );
}
