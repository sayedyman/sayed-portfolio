"use client";

import { useTranslations, useLocale } from "next-intl";
import { Container } from "@/components/layout/Container";
import { Grid } from "@/components/layout/Grid";
import { motion, useScroll, useTransform } from "framer-motion";
import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { useRef } from "react";

type FaqItem = { question: string; answer: string };
type PhilosophyItem = { title: string; desc: string };
type MilestoneItem = { year: string; title: string; org: string; desc: string };
type HighlightItem = { title: string; award: string; desc: string };

export default function AboutPage() {
  const t = useTranslations("about");
  const dirSign = useLocale() === "ar" ? -1 : 1;
  const philosophy = t.raw("philosophy") as PhilosophyItem[];
  const milestones = t.raw("milestones") as MilestoneItem[];
  const highlights = t.raw("highlights") as HighlightItem[];
  const faq = t.raw("faq") as FaqItem[];
  const paragraphs = t.raw("paragraphs") as string[];
  const containerRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  const heroY = useTransform(scrollYProgress, [0, 0.2], ["0%", "20%"]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.15], [1, 0]);

  return (
    <div ref={containerRef} className="relative min-h-[100dvh] overflow-hidden bg-background">
      {/* Background Ambient Noise Layer */}
      <div className="fixed inset-0 pointer-events-none z-50 bg-grain opacity-[0.03] mix-blend-overlay" />

      {/* 1. INTRO HERO */}
      <section className="relative min-h-screen flex flex-col justify-center pt-32 pb-24 overflow-hidden">
        {/* Soft Ambient Top Gradient */}
        <div className="absolute top-0 inset-x-0 h-[40vh] bg-gradient-to-b from-primary/5 to-transparent pointer-events-none blur-3xl opacity-50" />
        
        <Container className="relative z-10 flex-1 flex flex-col justify-center">
          <Grid>
            <motion.div 
              className="col-span-4 md:col-span-8 lg:col-span-12"
              style={{ y: heroY, opacity: heroOpacity }}
            >
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                className="mb-8 flex items-center gap-4 text-xs font-medium uppercase tracking-widest text-muted-foreground"
              >
                <span className="w-8 h-[1px] bg-accent-text"></span>
                {t("eyebrow")}
              </motion.div>
              
              <motion.h1 
                className="about-hero-title text-4xl md:text-6xl lg:text-[6vw] leading-[1.05] tracking-tight font-heading font-medium text-foreground max-w-5xl"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 1, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
              >
                {t.rich("heroTitle", {
                  em: (chunks) => (
                    <span className="text-muted-foreground italic font-editorial whitespace-nowrap">{chunks}</span>
                  ),
                  accent: (chunks) => (
                    <span className="text-primary italic font-editorial">{chunks}</span>
                  ),
                })}
              </motion.h1>
            </motion.div>
          </Grid>
        </Container>
      </section>

      {/* 2. PERSONAL NARRATIVE & 5. IMAGE SECTION */}
      <section className="relative py-32 overflow-hidden">
        {/* Transition Blurs */}
        <div className="absolute top-0 inset-x-0 h-32 bg-gradient-to-b from-background to-transparent z-10 pointer-events-none" />
        <div className="absolute -start-[20%] top-[20%] w-[50%] aspect-square rounded-full bg-primary/5 blur-[120px] pointer-events-none" />
        
        <Container>
          <Grid className="items-center">
            
            {/* Cinematic Portrait */}
            <motion.div 
              className="col-span-4 md:col-span-4 lg:col-span-5 relative aspect-[3/4] rounded-sm overflow-hidden mb-16 lg:mb-0"
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 1.5, ease: [0.16, 1, 0.3, 1] }}
            >
              <Image 
                src="/hero-portrait-real.jpg" 
                alt={t("portraitAlt")} 
                fill 
                className="object-cover filter contrast-[1.1] saturate-0 brightness-75"
              />
              {/* Fade Blending Edges */}
              <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent pointer-events-none" />
              <div className="absolute inset-0 bg-gradient-to-r from-background/30 via-transparent to-background/30 pointer-events-none" />
              <div className="absolute inset-0 bg-grain opacity-20 mix-blend-overlay pointer-events-none" />
            </motion.div>

            {/* Narrative */}
            <motion.div 
              className="col-span-4 md:col-span-4 lg:col-span-6 lg:col-start-7 flex flex-col gap-8"
              initial={{ opacity: 0, x: 30 * dirSign }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
            >
              <h2 className="text-3xl md:text-4xl font-heading font-medium leading-tight text-foreground">
                {t("storyTitleLine1")}<br />{t("storyTitleLine2")}
              </h2>
              
              <div className="text-muted-foreground text-lg leading-relaxed space-y-6">
                <p>
                  {t("greeting")}
                </p>
                <p>
                  {paragraphs[0]}
                </p>
                <p>
                  {paragraphs[1]}
                </p>
                <p>
                  {paragraphs[2]}
                </p>
                <p>
                  {t.rich("paragraphs.3", {
                    projects: (chunks) => (
                      <Link href="/projects" className="text-foreground hover:text-primary underline underline-offset-4 transition-colors">{chunks}</Link>
                    ),
                    articles: (chunks) => (
                      <Link href="/articles" className="text-foreground hover:text-primary underline underline-offset-4 transition-colors">{chunks}</Link>
                    ),
                  })}
                </p>
              </div>

              {/* 3. CURRENTLY STATEMENT */}
              <div className="mt-8 pt-8 border-t border-border/30">
                <p className="text-foreground/90 font-medium italic font-editorial text-xl">
                  {t("currentNote")}
                </p>
              </div>
            </motion.div>
          </Grid>
        </Container>
      </section>

      {/* 6. MINDSET PRINCIPLES */}
      <section className="relative py-16 md:py-24 lg:py-32 bg-black/5 dark:bg-secondary/10 border-y border-black/5 dark:border-white/5">
        <Container>
          <Grid className="gap-y-10 md:gap-y-12 lg:gap-y-0">
            <div className="col-span-4 md:col-span-8 lg:col-span-12 mb-0 lg:mb-16">
              <h2 className="text-sm tracking-widest text-muted-foreground uppercase">{t("philosophyTitle")}</h2>
            </div>
            
            {philosophy.map((principle, index) => (
              <motion.div 
                key={index}
                className="col-span-4 md:col-span-4 lg:col-span-4"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 0.8, delay: index * 0.1, ease: [0.16, 1, 0.3, 1] }}
              >
                <div className="h-full pe-0 md:pe-4 lg:pe-8">
                  <h3 className="text-2xl font-heading font-bold text-foreground dark:text-white mb-4">{principle.title}</h3>
                  <p className="text-muted-foreground leading-relaxed">{principle.desc}</p>
                </div>
              </motion.div>
            ))}
          </Grid>
        </Container>
      </section>

      {/* 4. GROWTH & TRANSFORMATION (Milestones) */}
      <section className="relative py-32 overflow-hidden">
        {/* Ambient background glow */}
        <div className="absolute end-[10%] top-[30%] w-[40%] aspect-square rounded-full bg-primary/5 blur-[120px] pointer-events-none" />

        <Container>
          <Grid>
            <div className="col-span-4 md:col-span-8 lg:col-span-12 mb-16">
              <h2 className="text-sm tracking-widest text-muted-foreground uppercase">
                {t("milestonesTitle")}
              </h2>
            </div>
            
            <div className="col-span-4 md:col-span-8 lg:col-span-12 flex flex-col gap-24">
              {milestones.map((milestone, index) => (
                <motion.div 
                  key={index}
                  className="relative group"
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-100px" }}
                  transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                >
                  <div className="flex flex-col md:flex-row md:items-baseline gap-4 md:gap-12">
                    <div className="text-black/20 dark:text-white/40 font-heading text-4xl md:text-5xl group-hover:text-foreground dark:group-hover:text-white transition-colors duration-500 shrink-0">
                      {milestone.year}
                    </div>
                    <div>
                      <h3 className="text-2xl md:text-3xl font-heading font-medium text-foreground mb-2">{milestone.title}</h3>
                      <span className="block text-sm uppercase tracking-widest text-muted-foreground mb-4">{milestone.org}</span>
                      <p className="text-muted-foreground/80 leading-relaxed max-w-xl">
                        {milestone.desc}
                      </p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </Grid>
        </Container>
      </section>

      {/* 7. PREMIUM HIGHLIGHTS */}
      <section className="relative py-24 bg-black/[0.02] dark:bg-secondary/5 border-t border-black/5 dark:border-white/5">
        <Container>
          <Grid className="items-center">
            <div className="col-span-4 md:col-span-8 lg:col-span-12 mb-12 flex flex-col md:flex-row gap-8 justify-between items-start md:items-end">
              <h2 className="text-3xl md:text-5xl font-heading font-medium tracking-tight">
                {t.rich("highlightsTitle", {
                  accent: (chunks) => (
                    <span className="text-foreground dark:text-white italic font-editorial">{chunks}</span>
                  ),
                })}
              </h2>
            </div>
            
            <div className="col-span-4 md:col-span-8 lg:col-span-12 grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-16">
              {highlights.map((award, index) => (
                <motion.div 
                  key={index}
                  className="p-8 border border-black/5 dark:border-white/10 bg-black/5 dark:bg-background/50 backdrop-blur-sm rounded-sm hover:border-black/15 dark:hover:border-primary/30 transition-colors"
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-50px" }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                >
                  <div className="flex justify-between items-start mb-6">
                    <span className="text-xs uppercase tracking-widest text-muted-foreground">{award.title}</span>
                    <span className="text-accent-text font-medium">{award.award}</span>
                  </div>
                  <p className="text-muted-foreground/90">{award.desc}</p>
                </motion.div>
              ))}
            </div>
          </Grid>
        </Container>
      </section>
      {/* 8. FAQ */}
      <section className="relative py-24 border-t border-black/5 dark:border-white/5">
        <Container>
          <Grid>
            <div className="col-span-4 md:col-span-8 lg:col-span-12 mb-12">
              <h2 className="text-sm tracking-widest text-muted-foreground uppercase">{t("faqTitle")}</h2>
            </div>
            <div className="col-span-4 md:col-span-8 lg:col-span-12 flex flex-col gap-10 max-w-3xl">
              {faq.map((item, index) => (
                <div key={index}>
                  <h3 className="text-2xl font-heading font-medium text-foreground mb-3">{item.question}</h3>
                  <p className="text-muted-foreground leading-relaxed">{item.answer}</p>
                </div>
              ))}
            </div>
          </Grid>
        </Container>
      </section>
    </div>
  );
}
