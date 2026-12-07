"use client";

import { useTranslations } from "next-intl";
import { Container } from "@/components/layout/Container";
import { Grid } from "@/components/layout/Grid";
import { Section } from "@/components/layout/Section";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { CtaButton } from "@/components/ui/CtaButton";
import { siteConfig } from "@/config/site";

export function ExpertiseSection() {
  const t = useTranslations("expertise");
  const tCommon = useTranslations("common");
  const present = t("present");
  const skills = t.raw("skills") as string[];
  const jobs = t.raw("jobs") as {
    role: string;
    company: string;
    period: string;
    desc: string;
  }[];
  return (
    <Section id="experience" padding="xl" className="bg-secondary/30">
      <Container>
        <Grid className="mb-10 md:mb-12">
          <div className="col-span-4 md:col-span-8 lg:col-span-12 flex flex-col">
            <SectionHeader
              title={t.rich("title", {
                accent: (chunks) => (
                  <span className="text-foreground dark:text-white italic font-editorial">{chunks}</span>
                ),
              })}
              className="mb-4"
              titleClassName="leading-tight"
            />
            <p className="text-muted-foreground text-lg md:text-xl max-w-2xl leading-relaxed">
              {t("intro")}
            </p>
          </div>
        </Grid>

        <Grid>
          <div className="col-span-4 md:col-span-4 lg:col-span-5">
            <div className="flex flex-col gap-4">
              {skills.map((skill) => (
                <div key={skill} className="flex items-center justify-between border-b border-border/50 pb-3">
                  <span className="text-lg font-medium">{skill}</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-primary/50" />
                </div>
              ))}
            </div>
            <div className="mt-12 flex items-start">
              <CtaButton 
                variant="secondary" 
                href={siteConfig.resumeUrl}
                target="_blank" 
                rel="noopener noreferrer"
              >
                {tCommon("viewResume")}
              </CtaButton>
            </div>
          </div>
          <div className="col-span-4 md:col-span-4 lg:col-span-6 lg:col-start-7 mt-16 md:mt-0">
            <div className="flex flex-col gap-12">
              {jobs.map((job, i) => (
                <div key={i} className="group relative">
                  <div className="absolute -start-12 top-2 bottom-0 w-[2px] bg-border/50 overflow-hidden hidden md:block">
                    <div className="absolute top-0 left-0 w-full h-full bg-primary origin-top scale-y-0 group-hover:scale-y-100 transition-transform duration-500 ease-out" />
                  </div>
                  <div className="absolute -start-[53px] top-2 w-3 h-3 rounded-full border-2 border-background bg-border group-hover:bg-primary transition-colors duration-300 hidden md:block" />
                  <span className="text-foreground dark:text-white text-sm font-medium mb-2 block">
                    {job.period.includes(present) ? (
                      <>
                        {job.period.replace(` — ${present}`, "")} <span className="text-muted-foreground">—</span> <span className="text-accent-text">{present}</span>
                      </>
                    ) : (
                      job.period
                    )}
                  </span>
                  <h3 className="text-2xl font-heading font-medium mb-1">{job.role}</h3>
                  <span className="text-muted-foreground mb-4 block font-medium">{job.company}</span>
                  <p className="text-muted-foreground/80 leading-relaxed">{job.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </Grid>
      </Container>
    </Section>
  );
}
