import Image from "next/image";
import { Container } from "@/components/layout/Container";

const INSTALL = "curl -fsSL https://raw.githubusercontent.com/sayedyman/RAFF/main/install.sh | sh";
const FORM = "https://docs.google.com/forms/d/e/1FAIpQLScZcTpN1Gii1dDHAXwW0E_31IKC4Qn8pZyLtnfm4cfGIJi7aA/viewform";

const copy = {
  ar: {
    kicker: "برنامج لينكس من صنعي",
    title: "رَفّ — مكتبتك، مساحتك",
    intro: "مكتبة وقارئ كتب إلكترونية للينكس، بيجمع كتبك PDF وEPUB في مكان واحد هادي، مع أدوات PDF كاملة للتحويل والتعديل والتوقيع والحماية، من غير ما تخرج من التطبيق.",
    story: "بدأت رَفّ لما كتاب EPUB رفض يفتح. بدل ما أدور على بديل، بنيت برنامجي.",
    meta: "لينكس · AppImage · عربي وإنجليزي · مجاني ومفتوح المصدر",
    installNote: "أمر واحد يثبت رَفّ ويضيفه لقائمة البرامج. لو عندك أحدث نسخة هيقولك إنك متحدث ومش هينزل حاجة.",
    github: "المشروع على GitHub",
    whatTitle: "هتاخد إيه؟",
    whatSub: "مكتبة بتحترم كتبك، وقارئ بيريح عينك، وأدوات بتخلص شغلك في نفس المكان.",
    features: [
      ["مكتبة على ذوقك", "وسوم وحالة قراءة ومفضلة وبحث وترتيب، ومتابعة القراءة من آخر صفحة وقفت عندها بالظبط."],
      ["قراءة عربي بجد", "PDF وEPUB بالعربي RTL والإنجليزي، دارك ولايت، وحجم خط وموضع محفوظين لكل كتاب."],
      ["تحويل من غير لف", "بين PDF وEPUB وWord وPowerPoint وExcel وصور وHTML ونص، من نفس قائمة Convert."],
      ["أدوات PDF كاملة", "تعديل وتعليقات وتوقيع وحماية بكلمة سر ونماذج وOCR وتعرف على النص."],
      ["كتبك مكانها", "رَفّ بيقرأ من مجلدك اللي اخترته، الكتب ما بتتنقلش ولا بتترفع في حتة."],
      ["بيحدث نفسه", "بيشوف النسخ الجديدة ويحدث نفسه، ولو قابلتك مشكلة فيه زرار تبليغ من جوه البرنامج."],
    ],
    closerTitle: "نظرة أقرب",
    closerSub: "تلات شاشات بيلخصوا رَفّ: المكتبة، القراءة، والتحويل.",
    shots: [
      ["/raff/library-dark.png", "المكتبة", "كل كتبك قدامك بأغلفتها، وآخر كتاب فتحته مستنيك تكمل منه."],
      ["/raff/reader.png", "القراءة", "قارئ هادي بالعربي والإنجليزي، فصول وعلامات وتمييز وبحث جوه الكتاب."],
      ["/raff/convert.png", "التحويل", "اختيارات Convert كلها في مكان واحد، من PDF لأي صيغة والعكس."],
    ],
    lightAlt: "رَفّ في الوضع الفاتح",
    lightText: "والوضع الفاتح موجود لكل الشاشات، أو خليه يمشي مع نظامك.",
    installTitle: "التثبيت والتحديث",
    steps: [
      ["١ · ثبت", INSTALL, "بينزل أحدث نسخة ويضيف رَفّ لقائمة البرامج وأمر raff في الطرفية."],
      ["٢ · حدث", "raff --update", "بيشوف نسختك الأول: لو متحدث يقولك، ولو فيه أحدث يسألك قبل ما ينزل."],
      ["٣ · شيله لو حبيت", "raff --uninstall", "بيشيل البرنامج ويسيب كتبك وإعداداتك زي ما هي."],
    ],
    reportTitle: "قابلتك مشكلة؟",
    reportText: "بلغ عنها من الفورم، اكتب المشكلة وحصلت إزاي، وهنصلحها في النسخ الجاية. أو من زرار «بلغ عن مشكلة» جوه البرنامج نفسه.",
    reportBtn: "بلغ عن مشكلة",
  },
  en: {
    kicker: "A Linux app I built",
    title: "Raff — Your Books. Your Space.",
    intro: "An ebook library and reader for Linux that keeps your PDF and EPUB books in one calm place, with full PDF tools for converting, editing, signing, and protecting, without leaving the app.",
    story: "Raff started when an EPUB would not open. Instead of looking for a replacement, I built my own app.",
    meta: "Linux · AppImage · Arabic and English · Free and open source",
    installNote: "One command installs Raff and adds it to your applications. If you already have the latest version, it says so and downloads nothing.",
    github: "Project on GitHub",
    whatTitle: "What you get",
    whatSub: "A library that respects your books, a reader that rests your eyes, and tools that finish the job in the same place.",
    features: [
      ["A library your way", "Tags, reading status, favorites, search and sort, and resume exactly from the last page you stopped at."],
      ["Real Arabic reading", "PDF and EPUB in Arabic RTL and English, dark and light, with font size and position saved per book."],
      ["Convert without detours", "Between PDF, EPUB, Word, PowerPoint, Excel, images, HTML, and text, from one Convert menu."],
      ["Full PDF tools", "Edit, comment, sign, protect with a password, forms, OCR, and text recognition."],
      ["Your books stay put", "Raff reads from the folder you chose. Books are never moved or uploaded anywhere."],
      ["Updates itself", "It checks for new versions and updates itself, and if something breaks there is a report button inside the app."],
    ],
    closerTitle: "A closer look",
    closerSub: "Three screens sum up Raff: the library, reading, and converting.",
    shots: [
      ["/raff/library-dark.png", "The library", "All your books with their covers, and the last one you opened waiting for you to continue."],
      ["/raff/reader.png", "Reading", "A calm Arabic and English reader with chapters, bookmarks, highlights, and search inside the book."],
      ["/raff/convert.png", "Converting", "Every Convert option in one place, from PDF to any format and back."],
    ],
    lightAlt: "Raff in light mode",
    lightText: "Light mode covers every screen, or let it follow your system.",
    installTitle: "Install and update",
    steps: [
      ["1 · Install", INSTALL, "Downloads the latest version, adds Raff to your applications and a raff command in the terminal."],
      ["2 · Update", "raff --update", "Checks your version first: if you are up to date it says so, if there is newer it asks before downloading."],
      ["3 · Remove it if you like", "raff --uninstall", "Removes the app and leaves your books and settings untouched."],
    ],
    reportTitle: "Hit a problem?",
    reportText: "Report it in the form, write what happened and how, and it gets fixed in upcoming versions. Or use the Report a problem button inside the app.",
    reportBtn: "Report a problem",
  },
};

export default async function RaffPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const c = locale === "ar" ? copy.ar : copy.en;
  return (
    <main className="min-h-[100dvh] bg-background pt-32 pb-24">
      <Container>
        <p className="text-sm font-medium tracking-wide text-[#65734F] dark:text-[#87966A]">{c.kicker}</p>
        <h1 className="mt-3 text-4xl md:text-6xl font-heading font-medium tracking-tight text-foreground">{c.title}</h1>
        <p className="mt-6 max-w-3xl text-lg text-muted-foreground leading-relaxed">{c.intro}</p>
        <p className="mt-3 max-w-3xl text-lg text-muted-foreground leading-relaxed">{c.story}</p>
        <pre dir="ltr" className="mt-8 max-w-3xl overflow-x-auto rounded-xl border border-border bg-card p-5 text-sm text-foreground">{INSTALL}</pre>
        <p className="mt-3 max-w-3xl text-sm text-muted-foreground leading-relaxed">{c.installNote}</p>
        <p className="mt-4 text-sm text-muted-foreground">{c.meta}</p>
        <a href="https://github.com/sayedyman/RAFF" target="_blank" rel="noreferrer" className="mt-6 inline-block rounded-lg bg-[#65734F] dark:bg-[#87966A] px-6 py-3 text-white dark:text-[#0D0D0D] font-medium">{c.github}</a>

        <Image src="/raff/library-dark.png" alt="Raff" width={1280} height={800} className="mt-14 rounded-2xl border border-border w-full h-auto" priority />

        <h2 className="mt-20 text-3xl md:text-4xl font-heading font-medium text-foreground">{c.whatTitle}</h2>
        <p className="mt-3 max-w-3xl text-muted-foreground leading-relaxed">{c.whatSub}</p>
        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {c.features.map(([t, d]) => (
            <section key={t} className="rounded-2xl border border-border bg-card p-6">
              <h3 className="text-lg font-heading font-medium text-foreground">{t}</h3>
              <p className="mt-2 text-muted-foreground leading-relaxed">{d}</p>
            </section>
          ))}
        </div>

        <h2 className="mt-20 text-3xl md:text-4xl font-heading font-medium text-foreground">{c.closerTitle}</h2>
        <p className="mt-3 max-w-3xl text-muted-foreground leading-relaxed">{c.closerSub}</p>
        <div className="mt-10 space-y-14">
          {c.shots.map(([src, t, d], i) => (
            <section key={src} className={`grid items-center gap-8 md:grid-cols-2 ${i % 2 ? "md:[direction:ltr]" : ""}`}>
              <Image src={src} alt={t} width={1280} height={800} className="rounded-2xl border border-border w-full h-auto" />
              <div className={i % 2 ? "md:[direction:rtl] rtl:text-right ltr:text-left" : ""}>
                <h3 className="text-2xl font-heading font-medium text-foreground">{t}</h3>
                <p className="mt-3 text-muted-foreground leading-relaxed">{d}</p>
              </div>
            </section>
          ))}
        </div>
        <Image src="/raff/library-light.png" alt={c.lightAlt} width={1280} height={800} className="mt-14 rounded-2xl border border-border w-full h-auto" />
        <p className="mt-3 text-muted-foreground">{c.lightText}</p>

        <h2 className="mt-20 text-3xl md:text-4xl font-heading font-medium text-foreground">{c.installTitle}</h2>
        <div className="mt-10 space-y-6">
          {c.steps.map(([t, cmd, d]) => (
            <section key={t} className="rounded-2xl border border-border bg-card p-6">
              <h3 className="text-lg font-heading font-medium text-foreground">{t}</h3>
              <pre dir="ltr" className="mt-4 overflow-x-auto rounded-xl border border-border bg-background p-4 text-sm text-foreground">{cmd}</pre>
              <p className="mt-3 text-muted-foreground leading-relaxed">{d}</p>
            </section>
          ))}
        </div>

        <section className="mt-20 rounded-2xl border border-[#65734F]/40 dark:border-[#87966A]/40 bg-card p-8">
          <h2 className="text-2xl md:text-3xl font-heading font-medium text-foreground">{c.reportTitle}</h2>
          <p className="mt-3 max-w-3xl text-muted-foreground leading-relaxed">{c.reportText}</p>
          <a href={FORM} target="_blank" rel="noreferrer" className="mt-6 inline-block rounded-lg bg-[#65734F] dark:bg-[#87966A] px-6 py-3 text-white dark:text-[#0D0D0D] font-medium">{c.reportBtn}</a>
        </section>
      </Container>
    </main>
  );
}
