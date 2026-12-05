"use client";

import { motion } from "framer-motion";
import Link from "next/link";

const EASE = [0.16, 1, 0.3, 1] as const;

/**
 * Hero section rebuilt from the Figma design "Nwe-Hero section"
 * (file xh39O4wodawwyrmiNUbYmu, node 31:3).
 *
 * Dark-only section (#050505) with the giant Inter headline
 * "I DESIGN / DIGITAL / EXPERIENCES", the intro paragraph and the
 * yellow "Let's Work Together" pill. The site Navbar is kept as-is;
 * this component is only the headline block.
 */
export function HeroSection() {
  return (
    <section
      id="home"
      className="relative overflow-hidden bg-[#050505] text-white"
    >
      <div className="mx-auto w-full max-w-[1332px] px-5 pt-28 pb-16 sm:px-8 md:pt-32 lg:pt-36 lg:pb-20">
        <h1 className="font-sans uppercase leading-[0.85] tracking-[-0.05em]">
          {/* Row 1: I DESIGN + CTA pill */}
          <span className="flex flex-col items-start gap-6 lg:flex-row lg:items-end lg:justify-between lg:gap-8">
            <motion.span
              className="block font-bold text-[clamp(3rem,13.5vw,11.25rem)]"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: 0.2, ease: EASE }}
            >
              I Design
            </motion.span>
            <motion.span
              className="block shrink-0 pb-1"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.5, ease: EASE }}
            >
              <Link
                href="/contact"
                className="flex flex-col items-start rounded-full bg-[#ffe500] px-6 py-4 text-[#050505] transition-transform duration-300 hover:scale-[1.03] lg:px-[56px] lg:py-4 lg:pl-[79px]"
              >
                <span className="text-sm font-semibold uppercase leading-[1] tracking-[0.1em]">
                  Let&apos;s Work Together
                </span>
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 22 22"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                  className="mt-1"
                >
                  <path
                    d="M6.41667 6.41667H15.5833V15.5833"
                    stroke="#050505"
                    strokeWidth="1.375"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M6.41667 15.5833L15.5833 6.41667"
                    stroke="#050505"
                    strokeWidth="1.375"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </Link>
            </motion.span>
          </span>

          {/* Row 2: intro + DIGITAL */}
          <span className="mt-2 flex flex-col gap-6 lg:mt-0 lg:flex-row lg:items-center lg:justify-between lg:gap-8">
            <motion.span
              className="block w-full max-w-[391px] text-base normal-case leading-[1.5] tracking-normal text-[#a0a0a0]"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4, ease: EASE }}
            >
              <span className="block">
                Hey, I&apos;m{" "}
                <span className="font-semibold text-white">Sayed Ayman,</span>
              </span>
              <span className="block font-semibold text-white">
                UI/UX DESIGNER &amp; DESIGN ENGINEER
              </span>
              <span className="block">
                I design websites for SaaS, startups, and agencies that turn
                their value into clear digital experiences
              </span>
            </motion.span>
            <motion.span
              className="block text-right font-black text-[#ffe500] text-[clamp(3rem,13.5vw,11.25rem)]"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: 0.3, ease: EASE }}
            >
              Digital
            </motion.span>
          </span>

          {/* Row 3: EXPERIENCES */}
          <motion.span
            className="block font-bold text-[clamp(3rem,13.5vw,11.25rem)]"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.4, ease: EASE }}
          >
            Experiences
          </motion.span>
        </h1>
      </div>
    </section>
  );
}
