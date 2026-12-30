import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { Container } from "@/components/layout/Container";

const copy = {
  ar: {
    title: "تطبيقاتي",
    sub: "برامج بنيتها لنفسي الأول، وبعدين شاركتها مع الناس. كل تطبيق له صفحته بتفاصيله وطريقة تثبيته.",
    apps: [
      {
        href: "/apps/raff",
        img: "/raff/library-dark.png",
        name: "رَفّ — مكتبتك، مساحتك",
        desc: "مكتبة وقارئ كتب إلكترونية للينكس، PDF وEPUB في مكان واحد هادي، مع أدوات PDF كاملة للتحويل والتعديل والتوقيع والحماية.",
        meta: "لينكس · Fedora · عربي وإنجليزي · مجاني ومفتوح المصدر",
        cta: "شوف التفاصيل",
      },
    ],
  },
  en: {
    title: "My Apps",
    sub: "Apps I built for myself first, then shared with everyone. Each app has its own page with details and install instructions.",
    apps: [
      {
        href: "/apps/raff",
        img: "/raff/library-dark.png",
        name: "Raff — Your Books. Your Space.",
        desc: "An ebook library and reader for Linux, PDF and EPUB in one calm place, with full PDF tools for converting, editing, signing, and protecting.",
        meta: "Linux · Fedora · Arabic and English · Free and open source",
        cta: "View details",
      },
    ],
  },
};

export default async function AppsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const c = locale === "ar" ? copy.ar : copy.en;
  return (
    <main className="min-h-[100dvh] bg-background pt-32 pb-24">
      <Container>
        <h1 className="text-heading text-foreground">{c.title}</h1>
        <p className="mt-6 max-w-3xl text-body">{c.sub}</p>
        <div className="mt-14 grid gap-8 md:grid-cols-2">
          {c.apps.map((app) => (
            <Link
              key={app.href}
              href={app.href}
              className="group block overflow-hidden rounded-2xl border border-border bg-card transition hover:border-primary/60"
            >
              <Image src={app.img} alt={app.name} width={1280} height={800} className="w-full h-auto" priority />
              <div className="p-6">
                <h2 className="text-2xl font-heading font-medium text-foreground">{app.name}</h2>
                <p className="mt-3 text-muted-foreground leading-relaxed">{app.desc}</p>
                <p className="mt-4 text-sm text-muted-foreground">{app.meta}</p>
                <span className="mt-5 inline-block rounded-full bg-primary px-5 py-2.5 text-primary-foreground font-medium group-hover:brightness-105 transition">
                  {app.cta}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </Container>
    </main>
  );
}
