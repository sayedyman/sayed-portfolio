"use client";

import { useLocale, useTranslations } from "next-intl";
import { usePathname } from "@/i18n/navigation";

import { Container } from "./Container";
import { Grid } from "./Grid";
import { CtaButton } from "@/components/ui/CtaButton";
import { Section } from "./Section";

import { IconBrandLinkedin, IconBrandYoutube, IconBrandGithub, IconBrandBehance } from '@tabler/icons-react';
import { Logo } from "@/components/ui/Logo";

import { SocialIconButton } from "@/components/ui/SocialIconButton";

export function Footer() {
  const t = useTranslations("footer");
  const locale = useLocale();
  const isAr = locale === "ar";
  const pathname = usePathname();
  const isContactPage = pathname === "/contact";

  return (
    <footer className={`relative bg-background overflow-hidden border-t border-border ${isContactPage ? 'pt-8 md:pt-12' : 'pt-16 md:pt-24'} pb-[calc(env(safe-area-inset-bottom)+3rem)]`}>
      <Container>
        <Section reveal={!isContactPage} padding="none">
          {!isContactPage && (
            <Grid className="mb-24">
              <div className="col-span-4 md:col-span-8 lg:col-span-12 flex flex-col items-center text-center">
                <h2 className="font-heading text-[clamp(2.5rem,12vw,10rem)] leading-[0.9] tracking-tighter mb-8 text-foreground uppercase">
                  {t("ctaTitleLine1")}
                  {isAr ? " " : <br />}
                  <span className="text-primary italic font-editorial">{t("ctaTitleLine2")}</span>
                </h2>
                <p className="text-muted-foreground text-lg md:text-xl max-w-xl mx-auto mb-12">
                  {t("ctaText")}
                </p>
                <CtaButton variant="primary" size="lg" href="/contact">
                  {t("startConversation")}
                </CtaButton>
              </div>
            </Grid>
          )}
          
          <div className={`flex flex-col md:flex-row items-center justify-between gap-6 md:gap-8 text-sm text-muted-foreground text-center md:text-start ${!isContactPage ? 'pt-8 border-t border-border/50' : ''}`}>
            <div className="flex flex-col md:flex-row items-center gap-4">
              <div className="relative w-12 h-8 flex items-center">
                <Logo className="w-full h-full text-foreground" preserveAspectRatio="xMinYMid meet" />
              </div>
              <p>© {new Date().getFullYear()} {t("copyright")}</p>
            </div>

            <div className="flex items-center gap-3 sm:gap-4">
              {[
                { name: "LinkedIn", href: "https://www.linkedin.com/in/sayed-ayman/", Icon: IconBrandLinkedin },
                { name: "Behance", href: "https://www.behance.net/sayedelghanam1", Icon: IconBrandBehance },
                { name: "GitHub", href: "https://github.com/sayedyman", Icon: IconBrandGithub },
                { name: "YouTube", href: "https://www.youtube.com/@SayedUi-Ux", Icon: IconBrandYoutube }
              ].map((social) => (
                <SocialIconButton
                  key={social.name}
                  href={social.href}
                  icon={social.Icon}
                  label={social.name}
                />
              ))}
            </div>
          </div>
          <p className="mt-6 text-center text-xs text-muted-foreground">
            <a
              href="https://bestportfolio.in/portfolio/sayed-ayman-elghanam"
              target="_blank"
              rel="noopener noreferrer"
              className="underline-offset-4 transition-colors hover:text-foreground hover:underline"
            >
              Verified by BestPortfolio
            </a>
          </p>
        </Section>
      </Container>
    </footer>
  );
}
