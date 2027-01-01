"use client";

import { useTranslations, useLocale } from "next-intl";
import { Container } from "@/components/layout/Container";
import { Grid } from "@/components/layout/Grid";
import { Section } from "@/components/layout/Section";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { motion } from "framer-motion";
import { Link } from "@/i18n/navigation";
import { ArrowUpRight } from "lucide-react";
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
    cta: string;
  }[];
  // Next step per audience: product/agency readers go to the work,
  // service businesses go straight to contact.
  const ctaHrefs = ["/#work", "/#work", "/contact"];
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
          className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8"
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-10% 0px" }}
        >
          {items.map((audience, i) => {
            // SaaS is the specialty, so its card carries the section:
            // wider, taller, highlighted. The other two support it.
            const hero = i === 0;
            return (
            <motion.div
              key={String(i + 1).padStart(2, "0")}
              variants={staggerItem}
              className={`group relative flex flex-col border rounded-sm p-5 md:px-6 md:py-8 transition-colors duration-300 ${
                hero
                  ? "lg:col-span-12 border-primary/50 bg-primary/[0.06] hover:bg-primary/[0.09] lg:p-10"
                  : "lg:col-span-6 border-border/20 bg-secondary/20 hover:bg-secondary/40"
              }`}
            >
              {/* Number + specialty badge */}
              <div className="flex items-center justify-between mb-6">
                <span className="text-xl md:text-2xl font-heading text-muted-foreground/50">
                  {String(i + 1).padStart(2, "0")}
                </span>
                {hero && (
                  <span className="px-3 py-1 rounded-full bg-primary text-primary-foreground text-xs font-heading font-medium">
                    {t("specialty")}
                  </span>
                )}
              </div>

              {/* Category title */}
              <h3 className={`font-heading font-medium mb-3 ${hero ? "text-2xl md:text-4xl" : "text-xl md:text-2xl"}`}>
                {audience.title}
              </h3>

              {/* Problem / question */}
              <p className={`font-heading font-medium text-primary mb-4 leading-snug ${hero ? "text-xl md:text-3xl" : "text-lg md:text-xl"}`}>
                {audience.question}
              </p>

              {/* Problem -> outcome */}
              <p className={`text-muted-foreground leading-relaxed mb-6 flex-1 ${hero ? "md:text-lg max-w-xl" : ""}`}>
                {audience.desc}
              </p>

              {/* Tags */}
              <div className="flex flex-wrap gap-2 mb-6">
                {audience.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-4 py-1.5 rounded-full border border-border/30 bg-secondary/30 text-sm text-muted-foreground"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              {/* Next step */}
              <Link
                href={ctaHrefs[i]}
                className="inline-flex items-center gap-1.5 font-heading font-medium text-foreground underline decoration-primary decoration-2 underline-offset-4 hover:text-primary transition-colors w-fit"
              >
                {audience.cta}
                <ArrowUpRight className="size-4 rtl:-scale-x-100" aria-hidden />
              </Link>
            </motion.div>
            );
          })}
        </motion.div>
      </Container>
    </Section>
  );
}
