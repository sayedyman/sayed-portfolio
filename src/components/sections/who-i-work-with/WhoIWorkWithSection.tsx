"use client";

import { useTranslations, useLocale } from "next-intl";
import { Container } from "@/components/layout/Container";
import { Grid } from "@/components/layout/Grid";
import { Section } from "@/components/layout/Section";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { motion } from "framer-motion";
import { staggerContainer, staggerItem } from "@/lib/design-system/motion";

// SaaS-only (Sayed, 1 Jan 2027): no agency/service-business projects to
// prove those cards, and Services below already covers capability. One
// focused panel instead: question hook, the problems he solves, and
// NASAQ as living proof he builds a SaaS product himself. No CTA links,
// no specialty badge — the yellow tint marks it.
export function WhoIWorkWithSection() {
  const t = useTranslations("whoIWorkWith");
  // Arabic-only spacing (Sayed, 8 Dec 2026): the wider title margin is an
  // Arabic readability fix; English keeps the original main value.
  const isRTL = useLocale() === "ar";
  const tags = t.raw("tags") as string[];
  const problems = t.raw("problems") as { title: string; desc: string }[];
  return (
    <Section
      id="who-i-work-with"
      padding="xl"
      className="bg-background relative border-t border-border/10"
    >
      <Container>
        <Grid>
          <div className="col-span-4 md:col-span-8 lg:col-span-12 mb-10 md:mb-14">
            <SectionHeader
              title={t("title")}
              subtitle={t("subtitle")}
              className="mb-4 md:mb-6"
              titleClassName={
                isRTL
                  ? "uppercase tracking-tighter leading-[0.9] !mb-6 md:!mb-8"
                  : "uppercase tracking-tighter leading-[0.9] !mb-3 md:!mb-4"
              }
              subtitleClassName="max-w-2xl"
            />
          </div>
        </Grid>

        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-10% 0px" }}
          className="border border-primary/50 bg-primary/[0.06] rounded-sm p-5 md:p-8 lg:p-10"
        >
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-14">
            {/* Hook + problem -> outcome */}
            <motion.div variants={staggerItem} className="flex flex-col">
              <p className="font-heading font-medium text-primary mb-4 leading-snug text-2xl md:text-4xl">
                {t("question")}
              </p>
              <p className="text-muted-foreground leading-relaxed md:text-lg mb-6">
                {t("desc")}
              </p>
              <div className="flex flex-wrap gap-2 mt-auto">
                {tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-4 py-1.5 rounded-full border border-border/30 bg-secondary/30 text-sm text-muted-foreground"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </motion.div>

            {/* The specific problems he solves */}
            <motion.div variants={staggerItem}>
              <h3 className="font-heading font-medium text-xl md:text-2xl mb-5">
                {t("problemsTitle")}
              </h3>
              <ul className="divide-y divide-border/20">
                {problems.map((problem, i) => (
                  <li key={problem.title} className="flex gap-4 py-4 first:pt-0 last:pb-0">
                    <span className="font-heading text-muted-foreground/50 text-lg leading-snug">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <div>
                      <p className="font-heading font-medium mb-1">{problem.title}</p>
                      <p className="text-muted-foreground leading-relaxed text-sm md:text-base">
                        {problem.desc}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </motion.div>
          </div>

          {/* NASAQ: living proof */}
          <motion.div
            variants={staggerItem}
            className="border-t border-primary/30 mt-10 pt-6 md:flex md:items-baseline md:gap-8"
          >
            <p className="font-heading font-medium text-lg md:text-xl mb-2 md:mb-0 shrink-0">
              {t("proofTitle")}
            </p>
            <p className="text-muted-foreground leading-relaxed max-w-3xl">
              {t("proofDesc")}
            </p>
          </motion.div>
        </motion.div>
      </Container>
    </Section>
  );
}
