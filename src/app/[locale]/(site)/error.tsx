"use client";

import { useEffect } from "react";
import { useTranslations } from "next-intl";
import { Container } from "@/components/layout/Container";
import { Grid } from "@/components/layout/Grid";
import { CtaButton } from "@/components/ui/CtaButton";
import { AlertCircle } from "lucide-react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const t = useTranslations("error");
  useEffect(() => {
    console.error("Runtime Error:", error);
  }, [error]);

  return (
    <div className="relative min-h-[100dvh] pt-32 pb-24 flex items-center justify-center overflow-hidden bg-background">
      {/* Cinematic Gradient Background */}
      <div className="absolute top-0 inset-x-0 h-[50vh] bg-gradient-to-b from-destructive/5 via-transparent to-transparent opacity-50 pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[60vw] h-[60vw] bg-destructive/5 blur-[120px] rounded-full pointer-events-none opacity-50" />
      
      <Container className="relative z-10 text-center flex flex-col items-center">
        <Grid>
          <div className="col-span-4 md:col-span-8 lg:col-span-12 flex flex-col items-center justify-center">
            <div className="mb-6 flex justify-center">
              <AlertCircle className="w-16 h-16 text-destructive opacity-80" />
            </div>
            <h2 className="text-3xl md:text-4xl font-heading font-medium mb-4">
              {t("title")}
            </h2>
            
            <p className="text-muted-foreground text-lg mb-10 max-w-md mx-auto">
              {t("message")}
            </p>
            
            <div className="flex flex-col sm:flex-row items-center gap-6">
              <CtaButton variant="primary" onClick={() => reset()} className="w-full sm:w-auto">
                {t("retry")}
              </CtaButton>
              
              <CtaButton variant="secondary" href="/" className="w-full sm:w-auto">
                {t("home")}
              </CtaButton>
            </div>
          </div>
        </Grid>
      </Container>
    </div>
  );
}
