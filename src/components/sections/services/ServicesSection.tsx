"use client";

import { useTranslations, useLocale } from "next-intl";
import { Container } from "@/components/layout/Container";
import { Grid } from "@/components/layout/Grid";
import { Section } from "@/components/layout/Section";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { motion } from "framer-motion";
import { useState } from "react";
import { CtaButton } from "@/components/ui/CtaButton";
import { ArrowRight } from "lucide-react";

// Slugs are URL values (contact ?service=), not UI copy, so they stay in
// code; display strings come from the services dictionary.
const serviceSlugs = ["website-design", "landing-page-design", "app-design", "ux-audit"];

export function ServicesSection() {
  const t = useTranslations("services");
  const locale = useLocale();
  const isRTL = locale === "ar";
  const [activeService, setActiveService] = useState<number>(0);
  const services = t.raw("items") as { title: string; desc: string; tags: string[] }[];

  return (
    <Section id="services" padding="xl" className="bg-background relative border-t border-border/10 overflow-hidden">
      <Container>
        <Grid>
          <div className="col-span-4 md:col-span-8 lg:col-span-12 mb-10 md:mb-14">
            <SectionHeader
              title={t("title")}
              subtitle={t("subtitle")}
              className="mb-4 md:mb-6"
              titleClassName="uppercase tracking-tighter leading-[0.9] !mb-3 md:!mb-4"
            />
          </div>
        </Grid>

        <div className="flex flex-col border-t border-border/20">
          {services.map((service, i) => {
            const isActive = activeService === i;
            const num = String(i + 1).padStart(2, "0");
            const slug = serviceSlugs[i];

            return (
              <motion.div
                key={num}
                className="border-b border-border/20 overflow-hidden cursor-pointer flex flex-col"
                onMouseEnter={() => setActiveService(i)}
                onClick={() => setActiveService(i)}
                layout
                transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }} // smooth easeOut
              >
                {/* Header Area (Always visible) */}
                <motion.div 
                  layout="position"
                  className={`py-6 md:py-8 flex items-center justify-between transition-opacity duration-300 ${isActive ? 'opacity-100' : 'opacity-60 hover:opacity-80'}`}
                >
                  <div className="flex items-center gap-6 md:gap-12">
                    <span className="text-xl md:text-2xl font-heading text-muted-foreground/50">{num}</span>
                    <h3 className="text-2xl md:text-4xl font-heading font-medium transition-colors duration-300">
                      {service.title}
                    </h3>
                  </div>
                  <motion.div 
                    animate={{ rotate: isActive ? (isRTL ? -45 : 45) : 0 }}
                    transition={{ duration: 0.3, ease: "easeOut" }}
                    className="w-10 h-10 rounded-full border border-border/30 flex items-center justify-center bg-secondary/50 shrink-0"
                  >
                    <ArrowRight className="w-5 h-5 text-muted-foreground rtl:-scale-x-100" />
                  </motion.div>
                </motion.div>

                {/* Expanded Content Area — crawlable in DOM across all services */}
                <motion.div
                  initial={false}
                  animate={{
                    height: isActive ? "auto" : 0,
                    opacity: isActive ? 1 : 0,
                  }}
                  transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                  className="overflow-hidden"
                >
                  <div className="pb-6 md:pb-8 pt-2 flex flex-col">
                    
                    {/* Details & CTA */}
                    <div className="w-full lg:w-2/3 flex flex-col">
                      <p className="text-lg md:text-xl text-muted-foreground/90 leading-relaxed mb-6">
                        {service.desc}
                      </p>
                      
                      <div className="flex flex-wrap gap-2 mb-8">
                        {service.tags.map((tag) => (
                          <span key={tag} className="px-4 py-1.5 rounded-full border border-border/30 bg-secondary/30 text-sm text-muted-foreground">
                            {tag}
                          </span>
                        ))}
                      </div>
                      
                      <div className="items-start flex">
                        <CtaButton variant="secondary" href={`/contact?service=${slug}`}>
                          {t("startProject")}
                        </CtaButton>
                      </div>
                    </div>
                    
                  </div>
                </motion.div>
              </motion.div>
            );
          })}
        </div>
      </Container>
    </Section>
  );
}
