"use client";

import { useTranslations, useLocale } from "next-intl";
import { Container } from "@/components/layout/Container";
import { Grid } from "@/components/layout/Grid";
import { Section } from "@/components/layout/Section";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { motion } from "framer-motion";
import { staggerContainer, staggerItem } from "@/lib/design-system/motion";

export function WhoIWorkWithSection() {
  const t = useTranslations("whoIWorkWith");
  // Arabic-only spacing (Sayed, 8 Dec 2026): the wider title margin is an
  // Arabic readability fix; English keeps the original main value.
  const isRTL = useLocale() === "ar";
  const items = t.raw("items") as {
    title: string;
    question: string;
    desc: string;
    tags: string[];
  }[];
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
          className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-6 lg:gap-8"
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-10% 0px" }}
        >
          {items.map((audience, i) => (
            <motion.div
              key={String(i + 1).padStart(2, "0")}
              variants={staggerItem}
              className="group relative flex flex-col border border-border/20 rounded-sm bg-secondary/20 p-5 md:px-6 md:py-8 transition-colors duration-300 hover:bg-secondary/40"
            >
              {/* Number */}
              <span className="text-xl md:text-2xl font-heading text-muted-foreground/50 mb-6">
                {String(i + 1).padStart(2, "0")}
              </span>

              {/* Category title */}
              <h3 className="text-xl md:text-2xl font-heading font-medium mb-3">
                {audience.title}
              </h3>

              {/* Problem / question */}
              <p className="text-lg md:text-xl font-heading font-medium text-primary mb-4 leading-snug md:min-h-[3.5rem]">
                {audience.question}
              </p>

              {/* How I help */}
              <p className="text-muted-foreground leading-relaxed mb-6 flex-1 md:min-h-[6.5rem]">
                {audience.desc}
              </p>

              {/* Tags */}
              <div className="flex flex-wrap gap-2">
                {audience.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-4 py-1.5 rounded-full border border-border/30 bg-secondary/30 text-sm text-muted-foreground"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </motion.div>
          ))}
        </motion.div>
      </Container>
    </Section>
  );
}
