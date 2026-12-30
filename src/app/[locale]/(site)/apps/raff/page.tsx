import Image from "next/image";
import { Container } from "@/components/layout/Container";

const copy = {
  ar: {
    title: "رَفّ — مكتبتك، مساحتك",
    intro: "برنامج مكتبة وقراءة كتب إلكترونية للينكس، بيجمع كتبك PDF وEPUB في مكان واحد، مع أدوات PDF كاملة للتحويل والتعديل والتوقيع والحماية.",
    story: "بدأت رَفّ لما كتاب EPUB رفض يفتح. بدل ما أدور على بديل، بنيت برنامجي: مكتبة هادية، قراءة مريحة بالعربي والإنجليزي، وأدوات PDF من غير ما تخرج من التطبيق.",
    featuresTitle: "المميزات",
    features: [
      "مكتبة بوسوم وحالة قراءة ومفضلة، ومتابعة من آخر صفحة",
      "قراءة PDF وEPUB، عربي RTL وإنجليزي، دارك ولايت",
      "تحويل بين PDF وEPUB وWord وPowerPoint وصور وHTML ونص",
      "تعديل وتوقيع وحماية وتعليقات ونماذج وOCR",
      "تحديث ذاتي، وتبليغ عن مشكلة من جوه البرنامج",
    ],
    installTitle: "التثبيت",
    github: "المشروع على GitHub",
  },
  en: {
    title: "Raff — Your Books. Your Space.",
    intro: "An ebook library and reader for Linux that keeps your PDF and EPUB books in one place, with full PDF tools for converting, editing, signing, and protecting.",
    story: "Raff started when an EPUB would not open. Instead of looking for a replacement, I built my own app: a calm library, comfortable Arabic and English reading, and PDF tools without leaving the app.",
    featuresTitle: "Features",
    features: [
      "Library with tags, reading status, favorites, resume from last page",
      "PDF and EPUB reading, Arabic RTL and English, dark and light",
      "Convert between PDF, EPUB, Word, PowerPoint, images, HTML, and text",
      "Edit, sign, protect, comment, forms, and OCR",
      "Self-update and in-app problem reporting",
    ],
    installTitle: "Install",
    github: "Project on GitHub",
  },
};

export default async function RaffPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const c = locale === "ar" ? copy.ar : copy.en;
  const shots = ["/raff/library-dark.png", "/raff/reader.png", "/raff/convert.png", "/raff/library-light.png"];
  return (
    <main className="min-h-[100dvh] bg-background pt-32 pb-24">
      <Container>
        <h1 className="text-4xl md:text-6xl font-heading font-medium tracking-tight text-foreground">{c.title}</h1>
        <p className="mt-6 max-w-3xl text-lg text-muted-foreground leading-relaxed">{c.intro}</p>
        <p className="mt-4 max-w-3xl text-lg text-muted-foreground leading-relaxed">{c.story}</p>
        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {shots.map((src) => (
            <Image key={src} src={src} alt="Raff" width={1280} height={800} className="rounded-xl border border-border w-full h-auto" />
          ))}
        </div>
        <h2 className="mt-16 text-2xl md:text-3xl font-heading font-medium text-foreground">{c.featuresTitle}</h2>
        <ul className="mt-6 space-y-3 max-w-3xl text-muted-foreground leading-relaxed list-disc ps-6">
          {c.features.map((f) => <li key={f}>{f}</li>)}
        </ul>
        <h2 className="mt-16 text-2xl md:text-3xl font-heading font-medium text-foreground">{c.installTitle}</h2>
        <pre dir="ltr" className="mt-6 max-w-3xl overflow-x-auto rounded-xl border border-border bg-card p-5 text-sm text-foreground">curl -fsSL https://raw.githubusercontent.com/sayedyman/RAFF/main/install.sh | sh</pre>
        <a href="https://github.com/sayedyman/RAFF" target="_blank" rel="noreferrer" className="mt-8 inline-block rounded-lg bg-primary px-6 py-3 text-primary-foreground font-medium">{c.github}</a>
      </Container>
    </main>
  );
}
