import { getAllCertificates } from '@/lib/sanity/queries'
import { Container } from '@/components/layout/Container'
import { Grid } from '@/components/layout/Grid'
import { CertificatesGrid } from './CertificatesGrid'
import type { Metadata } from 'next'
import { setRequestLocale, getTranslations } from 'next-intl/server';
import { localizedPageMetadata } from '../seo'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return localizedPageMetadata(locale, 'certificates', '/certificates');
}

// Re-fetch from Sanity every 60 s — fallback in case the webhook isn’t fired.
export const revalidate = 60

/**
 * Server Component — fetches all published certificates from Sanity
 * and delegates interactive grid & modal rendering to CertificatesGrid.
 */
export default async function CertificatesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("certificates");
  const certificates = await getAllCertificates()

  return (
    <div className="relative min-h-[100dvh] pt-32 pb-24 overflow-hidden bg-background">
      <Container className="relative z-10">
        {/* HERO SECTION */}
        <Grid className="mb-14 md:mb-20">
          <div className="col-span-4 md:col-span-8 lg:col-span-12 mt-8 md:mt-16">
            <h1 className="text-[clamp(2.5rem,7vw,6.5rem)] font-heading font-medium leading-[0.95] tracking-tighter uppercase text-foreground mb-6">
              {t("title")}
            </h1>
            <p className="text-muted-foreground text-lg md:text-xl max-w-2xl leading-relaxed">
              {t("intro")}
            </p>
          </div>
        </Grid>

        {/* CERTIFICATES GRID (Equal height cards + View More Modal) */}
        <CertificatesGrid certificates={certificates} />
      </Container>
    </div>
  )
}

