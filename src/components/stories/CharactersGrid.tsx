"use client";

import { useState, useEffect, useCallback, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { useLenis } from "lenis/react";
import { StoryMarkdown, StoryInline } from "@/components/stories/StoryMarkdown";
import type { Pair, StoryCharacterData } from "@/lib/sanity/queries/stories";

const loc = (pair: Pair, locale: string) => (locale === "en" ? pair.en : pair.ar);

// Characters grid + popup, modelled on the certificates popup: clicking
// an available character opens a large dialog with the portrait and the
// detailed description; closing returns to the same place. Language
// follows the site locale only — no separate switcher here.
// Coming-soon characters arrive from Sanity with no name, description or
// image at all, so their card is only a question mark and "coming soon".

const emptySubscribe = () => () => {};

export function CharactersGrid({
  characters,
  locale,
}: {
  characters: StoryCharacterData[];
  locale: string;
}) {
  const en = locale === "en";
  const [selected, setSelected] = useState<StoryCharacterData | null>(null);
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);
  const lenis = useLenis();

  const closeModal = useCallback(() => setSelected(null), []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeModal();
    };
    if (selected) {
      window.addEventListener("keydown", handleKeyDown);
      lenis?.stop();
      const originalOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        window.removeEventListener("keydown", handleKeyDown);
        lenis?.start();
        document.body.style.overflow = originalOverflow || "unset";
      };
    }
  }, [selected, closeModal, lenis]);

  if (!characters.length) {
    return (
      <p className="text-neutral-600 dark:text-neutral-400">
        {en ? "Characters are on their way." : "الشخصيات في الطريق."}
      </p>
    );
  }

  return (
    <>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {characters.map((character, i) => {
          const available = character.status === "available";
          if (!available) {
            return (
              <div
                key={i}
                aria-disabled="true"
                className="flex h-full flex-col overflow-hidden rounded-2xl border border-black/10 dark:border-white/10 bg-black/[0.02] dark:bg-white/[0.02] opacity-80"
              >
                <div className="flex aspect-[4/5] items-center justify-center bg-neutral-200 dark:bg-black/60">
                  <span aria-hidden="true" className="text-8xl font-extrabold text-amber-600/50 dark:text-amber-500/40">؟</span>
                </div>
                <div className="flex-1 p-5 text-center">
                  <p className="text-lg font-extrabold text-neutral-600 dark:text-neutral-400">؟؟؟</p>
                  <p className="mt-1 text-sm font-bold text-neutral-500">
                    {en ? "Coming soon" : "قريبًا"}
                  </p>
                </div>
              </div>
            );
          }
          const name = loc(character.name, locale);
          return (
            <button
              key={i}
              type="button"
              onClick={() => setSelected(character)}
              aria-label={en ? `About ${name}` : `عن ${name}`}
              className="group flex h-full flex-col overflow-hidden rounded-2xl border border-black/10 dark:border-white/10 bg-black/[0.02] dark:bg-white/[0.02] text-start transition hover:border-amber-400 hover:bg-amber-500/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
            >
              {character.image && (
                <div className="relative shrink-0 overflow-hidden">
                  <Image
                    src={character.image}
                    alt={name}
                    width={640}
                    height={800}
                    className="aspect-[4/5] w-full object-cover object-[50%_20%] [filter:saturate(0.82)_contrast(1.05)_brightness(0.92)_sepia(0.12)] transition duration-500 group-hover:scale-105"
                  />
                  <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-black/10" />
                </div>
              )}
              <div className="flex-1 p-5">
                <h3 className="text-xl font-extrabold leading-[1.7]">{name}</h3>
                <p className="mt-1 min-h-14 text-sm leading-7 text-neutral-600 dark:text-neutral-400">
                  <StoryInline text={loc(character.shortDescription, locale)} />
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {mounted &&
        createPortal(
          <AnimatePresence>
            {selected && (
              <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="modal-character-title"
                data-lenis-prevent
                dir={en ? "ltr" : "rtl"}
                className="stories-page fixed inset-0 z-[99999] flex items-center justify-center p-4 sm:p-6 md:p-8 overscroll-contain text-foreground"
              >
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  onClick={closeModal}
                  className="fixed inset-0 bg-black/85 backdrop-blur-md"
                />
                <motion.div
                  initial={{ opacity: 0, scale: 0.96, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96, y: 10 }}
                  transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                  onClick={(e) => e.stopPropagation()}
                  data-lenis-prevent
                  className="relative z-10 flex max-h-[calc(100dvh-32px)] w-full max-w-[calc(100vw-32px)] flex-col overflow-y-auto rounded-2xl border border-amber-500/30 bg-white/95 dark:bg-[#050505]/95 shadow-2xl backdrop-blur-xl overscroll-contain md:h-[720px] md:max-h-[calc(100vh-80px)] md:w-[1000px] md:max-w-[calc(100vw-64px)] md:flex-row md:overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={closeModal}
                    aria-label={en ? "Close" : "إغلاق"}
                    className="absolute end-4 top-4 z-20 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-black/20 dark:border-white/20 bg-white/80 dark:bg-black/60 text-neutral-900 dark:text-neutral-100 transition-colors hover:text-amber-800 dark:hover:text-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                  >
                    <X className="h-5 w-5" />
                  </button>

                  {selected.image && (
                    <div className="relative min-h-[320px] w-full shrink-0 bg-neutral-200 dark:bg-black/40 sm:min-h-[420px] md:h-full md:min-h-0 md:w-1/2">
                      <Image
                        src={selected.image}
                        alt={loc(selected.name, locale)}
                        fill
                        sizes="(max-width: 768px) 100vw, 500px"
                        className="object-cover"
                        priority
                      />
                    </div>
                  )}

                  <div
                    data-lenis-prevent
                    className="min-h-0 w-full p-6 sm:p-8 md:h-full md:w-1/2 md:overflow-y-auto md:p-10 overscroll-contain"
                  >
                    <h2
                      id="modal-character-title"
                      className="pe-10 text-3xl font-extrabold leading-[1.6] md:text-4xl"
                    >
                      {loc(selected.name, locale)}
                    </h2>
                    <p className="mt-2 font-bold text-amber-700 dark:text-amber-300">
                      <StoryInline text={loc(selected.shortDescription, locale)} />
                    </p>
                    <div className="mt-5 text-start leading-8 text-neutral-700 dark:text-neutral-300 [&_p]:my-3">
                      <StoryMarkdown markdown={loc(selected.detailedDescription, locale)} />
                    </div>
                  </div>
                </motion.div>
              </div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </>
  );
}
