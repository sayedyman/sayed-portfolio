"use client";

import { useTranslations, useLocale } from "next-intl";
import { Container } from "@/components/layout/Container";
import { Grid } from "@/components/layout/Grid";
import { CtaButton } from "@/components/ui/CtaButton";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowUpRight, CheckCircle2, ChevronDown, AlertCircle } from "lucide-react";
import { useState, useRef, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { siteConfig } from "@/config/site";

type ServiceKey = "websiteDesign" | "landingPageDesign" | "appDesign" | "uxAudit" | "general";
type ProjectTypeKey =
  | "webDesign"
  | "mobileAppDesign"
  | "dashboardDesign"
  | "landingPageDesign"
  | "uxAudit"
  | "other";

const SERVICE_PARAM_TO_KEY: Record<string, ServiceKey> = {
  "website-design": "websiteDesign",
  "landing-page-design": "landingPageDesign",
  "app-design": "appDesign",
  "ux-audit": "uxAudit",
};

const PROJECT_TYPE_KEYS: ProjectTypeKey[] = [
  "webDesign",
  "mobileAppDesign",
  "dashboardDesign",
  "landingPageDesign",
  "uxAudit",
  "other",
];

// English project-type names are the stored submission values (the data
// contract with the admin inbox), not UI copy. The dropdown shows the
// locale labels from contact.projectTypes; state holds the stable key.
const PROJECT_TYPE_EN: Record<ProjectTypeKey, string> = {
  webDesign: "Web Design",
  mobileAppDesign: "Mobile App Design",
  dashboardDesign: "Dashboard Design",
  landingPageDesign: "Landing Page Design",
  uxAudit: "UX Audit",
  other: "Other",
};

function ContactContent({ serviceParam }: { serviceParam: string }) {
  const t = useTranslations("contact");
  const tc = useTranslations("common");
  const dirSign = useLocale() === "ar" ? -1 : 1;
  const serviceKey: ServiceKey = SERVICE_PARAM_TO_KEY[serviceParam] ?? "general";
  const service = t.raw(`service.${serviceKey}`) as {
    heading: string;
    subtitle: string;
    defaultProjectType: string;
  };
  const projectTypeLabels = t.raw("projectTypes") as string[];
  // Pre-select the project type from the service the visitor came through
  // (e.g. app-design → Mobile App Design). This must be a direct
  // serviceKey → ProjectTypeKey map: the old lookup matched the
  // dictionary's defaultProjectType against the English stored values,
  // which never matches in Arabic (the Arabic dictionary translates it),
  // so nothing was ever pre-selected on /ar (Sayed, 7 Dec 2026).
  const SERVICE_TO_PROJECT_TYPE: Record<ServiceKey, ProjectTypeKey | ""> = {
    websiteDesign: "webDesign",
    landingPageDesign: "landingPageDesign",
    appDesign: "mobileAppDesign",
    uxAudit: "uxAudit",
    general: "",
  };
  const defaultTypeKey = SERVICE_TO_PROJECT_TYPE[serviceKey];

  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [projectType, setProjectType] = useState<ProjectTypeKey | "">(defaultTypeKey);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Success message shows for 4 seconds, then the empty form returns
  // on its own (Sayed, 24 Dec 2026) so nobody has to refresh.
  useEffect(() => {
    if (!isSubmitted) return;
    const timer = setTimeout(() => setIsSubmitted(false), 4000);
    return () => clearTimeout(timer);
  }, [isSubmitted]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setIsSubmitting(true);

    const form = e.currentTarget;
    const formData = new FormData(form);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: String(formData.get("name") || "").trim(),
          email: String(formData.get("email") || "").trim(),
          whatsapp: String(formData.get("whatsapp") || "").trim(),
          project_type: String(formData.get("projectType") || "").trim(),
          budget: String(formData.get("budget") || "").trim(),
          message: String(formData.get("message") || "").trim(),
        }),
      });

      if (!res.ok) {
        throw new Error(`Contact submission failed: ${res.status}`);
      }

      setIsSubmitted(true);
      setSubmitError("");
      form.reset();
    } catch {
      setSubmitError(t("form.submitError"));
    } finally {
      setIsSubmitting(false);
    }
  };

  const placeholder = projectType
    ? t(`projectTypePlaceholders.${projectType}`)
    : t("form.defaultPlaceholder");
  const projectTypeLabel = projectType
    ? projectTypeLabels[PROJECT_TYPE_KEYS.indexOf(projectType)]
    : t("form.selectProjectType");

  return (
    <div className="relative min-h-[100svh] pt-20 md:pt-24 lg:pt-28 pb-24 overflow-hidden bg-background">
      {/* Background gradients for cinematic transition */}
      <div className="absolute top-0 inset-x-0 h-[50vh] bg-gradient-to-b from-primary/5 via-transparent to-transparent opacity-50 pointer-events-none" />
      
      <Container className="relative z-10">
        <Grid>
          <div className="col-span-4 md:col-span-8 lg:col-span-12">
            
            {/* Availability Status */}
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              className="flex items-center gap-3 mb-12 mt-8 md:mt-12"
            >
              <div className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-success opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-success"></span>
              </div>
              <span className="text-sm font-medium text-muted-foreground uppercase tracking-widest">
                {t("available")}
              </span>
            </motion.div>

            {/* Hero Section */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
              className="max-w-5xl"
            >
              <h1 className="text-4xl md:text-5xl lg:text-[5.5rem] font-heading font-medium leading-[1] tracking-tighter uppercase mb-6">
                {t.rich(`service.${serviceKey}.heading`, {
                  accent: (chunks) => (
                    <span className="text-foreground dark:text-white italic font-editorial">{chunks}</span>
                  ),
                })}
              </h1>
              
              <p className="text-lg md:text-xl text-muted-foreground max-w-xl leading-relaxed mb-16">
                {service.subtitle}
              </p>
            </motion.div>
          </div>
        </Grid>

        <Grid className="relative">
          {/* Subtle separator */}
          <div className="col-span-4 md:col-span-8 lg:col-span-12 mb-16 h-px w-full bg-gradient-to-r rtl:bg-gradient-to-l from-border/50 via-border/10 to-transparent" />

          {/* Contact Methods (Left Column) */}
          <motion.div 
            initial={{ opacity: 0, x: -20 * dirSign }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="col-span-4 md:col-span-3 lg:col-span-4 flex flex-col gap-12 mb-16 md:mb-0"
          >
            <div>
              <h2 className="text-xs font-semibold tracking-widest text-muted-foreground uppercase mb-8">{t("details")}</h2>
              <div className="flex flex-col gap-8">
                <a href="https://www.linkedin.com/in/sayed-ayman/" target="_blank" rel="noopener noreferrer" className="group flex items-start gap-4">
                  <div className="w-12 h-12 rounded-full border border-border/50 flex items-center justify-center bg-secondary/20 group-hover:bg-primary group-hover:border-primary transition-colors">
                    <ArrowUpRight className="w-5 h-5 text-muted-foreground group-hover:text-primary-foreground transition-colors rtl:-scale-x-100" />
                  </div>
                  <div className="pt-1">
                    <div className="text-xs text-muted-foreground uppercase tracking-widest mb-1">{t("linkedin")}</div>
                    <div className="text-lg font-medium group-hover:text-accent-text transition-colors">Sayed Elghanam</div>
                  </div>
                </a>
              </div>
            </div>
            
            <div className="pt-8 border-t border-border/30 flex items-start">
              <CtaButton 
                variant="secondary" 
                href={siteConfig.resumeUrl}
                target="_blank" 
                rel="noopener noreferrer"
              >
                {tc("viewResume")}
              </CtaButton>
            </div>
          </motion.div>

          {/* Contact Form (Right Column) */}
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="col-span-4 md:col-span-5 lg:col-span-7 lg:col-start-6 relative min-h-[550px]"
          >
            <AnimatePresence mode="wait">
              {!isSubmitted ? (
                <motion.form 
                  key="form"
                  initial={{ opacity: 0, filter: "blur(4px)" }}
                  animate={{ opacity: 1, filter: "blur(0px)" }}
                  exit={{ opacity: 0, filter: "blur(8px)", scale: 0.98 }}
                  transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                  onSubmit={handleSubmit}
                  className="bg-white/60 dark:bg-secondary/10 border border-black/5 dark:border-border/30 rounded-2xl p-8 md:p-12 backdrop-blur-[2px]"
                >
                  <div className="grid md:grid-cols-2 gap-10 mb-10">
                    <div className="space-y-3">
                      <label htmlFor="name" className="text-xs font-medium text-muted-foreground uppercase tracking-widest">{t("form.name")}</label>
                      <input 
                        type="text" 
                        id="name"
                        name="name" 
                        required
                        maxLength={100}
                        className="w-full bg-transparent border-b border-black/10 dark:border-border/50 px-0 py-3 text-foreground placeholder:text-black/60 dark:placeholder:text-white/60 focus:outline-none focus:border-accent-text transition-colors"
                        placeholder={t("form.namePlaceholder")}
                      />
                    </div>
                    <div className="space-y-3">
                      <label htmlFor="email" className="text-xs font-medium text-muted-foreground uppercase tracking-widest">{t("form.email")}</label>
                      <input 
                        type="email" 
                        id="email"
                        name="email" 
                        required
                        maxLength={254}
                        className="w-full bg-transparent border-b border-black/10 dark:border-border/50 px-0 py-3 text-foreground placeholder:text-black/60 dark:placeholder:text-white/60 focus:outline-none focus:border-accent-text transition-colors"
                        placeholder={t("form.emailPlaceholder")}
                      />
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-10 mb-10">
                    <div className="space-y-3">
                      <label htmlFor="whatsapp" className="text-xs font-medium text-muted-foreground uppercase tracking-widest">{t("form.whatsapp")}</label>
                      <input 
                        type="tel" 
                        id="whatsapp"
                        name="whatsapp" 
                        maxLength={30}
                        className="w-full bg-transparent border-b border-black/10 dark:border-border/50 px-0 py-3 text-foreground placeholder:text-black/60 dark:placeholder:text-white/60 focus:outline-none focus:border-accent-text transition-colors"
                        placeholder={t("form.whatsappPlaceholder")}
                      />
                    </div>
                    <div className="space-y-3">
                      <label htmlFor="type" className="text-xs font-medium text-muted-foreground uppercase tracking-widest">{t("form.projectType")}</label>
                      <div className="relative flex items-center" ref={dropdownRef}>
                        <input type="hidden" name="projectType" value={projectType ? PROJECT_TYPE_EN[projectType] : ""} required />
                        <div 
                          className="w-full bg-transparent border-b border-black/10 dark:border-border/50 px-0 py-3 pe-8 text-foreground focus:outline-none focus:border-accent-text transition-colors cursor-pointer relative"
                          onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                          tabIndex={0}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ") {
                              e.preventDefault();
                              setIsDropdownOpen(!isDropdownOpen);
                            }
                          }}
                        >
                          <span className={projectType ? "text-foreground" : "text-black/60 dark:text-white/60"}>
                            {projectTypeLabel}
                          </span>
                          <ChevronDown className={`absolute end-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground pointer-events-none transition-transform duration-300 ${isDropdownOpen ? 'rotate-180' : ''}`} />
                        </div>
                        
                        <AnimatePresence>
                          {isDropdownOpen && (
                            <motion.div 
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: 10 }}
                              transition={{ duration: 0.2 }}
                              className="absolute inset-x-0 top-full mt-2 bg-white dark:bg-[#0a0a0a] border border-black/10 dark:border-border/50 rounded-lg shadow-xl overflow-hidden z-50 flex flex-col"
                            >
                              {PROJECT_TYPE_KEYS.map((type, index) => (
                                <div
                                  key={type}
                                  className="px-4 py-3 text-sm text-foreground hover:bg-black/5 dark:hover:bg-primary/15 transition-colors cursor-pointer"
                                  onClick={() => {
                                    setProjectType(type);
                                    setIsDropdownOpen(false);
                                  }}
                                  tabIndex={0}
                                  onKeyDown={(e) => {
                                    if (e.key === "Enter" || e.key === " ") {
                                      e.preventDefault();
                                      setProjectType(type);
                                      setIsDropdownOpen(false);
                                    }
                                  }}
                                >
                                  {projectTypeLabels[index]}
                                </div>
                              ))}
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-10 mb-10">
                    <div className="space-y-3">
                      <label htmlFor="budget" className="text-xs font-medium text-muted-foreground uppercase tracking-widest">{t("form.budget")}</label>
                      <input 
                        type="text" 
                        id="budget"
                        name="budget" 
                        maxLength={100}
                        className="w-full bg-transparent border-b border-black/10 dark:border-border/50 px-0 py-3 text-foreground placeholder:text-black/60 dark:placeholder:text-white/60 focus:outline-none focus:border-accent-text transition-colors"
                        placeholder={t("form.budgetPlaceholder")}
                      />
                    </div>
                  </div>

                  <div className="space-y-3 mb-14">
                    <label htmlFor="message" className="text-xs font-medium text-muted-foreground uppercase tracking-widest">{t("form.message")}</label>
                    <textarea 
                      id="message"
                      name="message" 
                      required
                      maxLength={5000}
                      rows={4}
                      className="w-full bg-transparent border-b border-black/10 dark:border-border/50 px-0 py-3 text-foreground placeholder:text-black/60 dark:placeholder:text-white/60 focus:outline-none focus:border-accent-text transition-colors resize-none"
                      placeholder={placeholder}
                    />
                  </div>

                  {submitError && (
                    <motion.div 
                      initial={{ opacity: 0, y: -10 }} 
                      animate={{ opacity: 1, y: 0 }}
                      className="mb-8 p-4 bg-destructive/5 border border-destructive/20 rounded-lg flex items-start gap-3 text-destructive"
                      role="alert"
                      aria-live="polite"
                    >
                      <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                      <p className="text-sm font-medium">{submitError}</p>
                    </motion.div>
                  )}

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                    <p className="text-[11px] text-muted-foreground tracking-widest uppercase whitespace-nowrap">
                      {t("form.repliesWithin")}
                    </p>
                    <CtaButton 
                      type="submit" 
                      variant="primary" 
                      size="md"
                      loading={isSubmitting}
                      className="whitespace-nowrap w-max"
                    >
                      {t("form.submit")}
                    </CtaButton>
                  </div>
                </motion.form>
              ) : (
                <motion.div 
                  key="success"
                  initial={{ opacity: 0, scale: 0.95, filter: "blur(8px)" }}
                  animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                  transition={{ duration: 0.8, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute inset-0 flex flex-col items-center justify-center text-center bg-white/60 dark:bg-secondary/5 border border-black/5 dark:border-border/20 rounded-2xl p-10"
                >
                  <div className="w-20 h-20 rounded-full bg-success/10 flex items-center justify-center mb-8">
                    <CheckCircle2 className="w-10 h-10 text-success" />
                  </div>
                  <h4 className="text-4xl font-heading font-medium mb-6">{t("form.successTitle")}</h4>
                  <p className="text-muted-foreground text-lg max-w-md mx-auto leading-relaxed">
                    {t("form.successText")}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>

        </Grid>
      </Container>
    </div>
  );
}

function ContactPageWrapper() {
  const searchParams = useSearchParams();
  const serviceParam = searchParams.get("service") || "";
  return <ContactContent key={serviceParam} serviceParam={serviceParam} />;
}

export default function ContactPage() {
  return (
    <Suspense fallback={<div className="min-h-[100svh] bg-background" />}>
      <ContactPageWrapper />
    </Suspense>
  );
}
