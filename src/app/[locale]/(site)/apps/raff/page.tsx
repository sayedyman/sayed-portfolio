import Image from "next/image";
import { Container } from "@/components/layout/Container";
import { CommandBlock } from "./CommandBlock";

const INSTALL = "curl -fsSL https://raw.githubusercontent.com/sayedyman/RAFF/main/install.sh | sh";
const APK = "https://github.com/sayedyman/RAFF/releases/download/android-v0.3.11/raff-android.apk";
const FORM = "https://docs.google.com/forms/d/e/1FAIpQLScZcTpN1Gii1dDHAXwW0E_31IKC4Qn8pZyLtnfm4cfGIJi7aA/viewform";

const copy = {
  ar: {
    title: "رَفّ — مكتبتك، مساحتك",
    intro: "مكتبة وقارئ كتب إلكترونية للينكس، بيجمع كتبك PDF وEPUB في مكان واحد هادي، مع أدوات PDF كاملة للتحويل والتعديل والتوقيع والحماية، من غير ما تخرج من التطبيق.",
    story: "بدأت رَفّ لما كتاب EPUB رفض يفتح. بدل ما أدور على بديل، بنيت برنامجي. رَفّ فورك من مشروع PdfCraft مفتوح المصدر، بنيت عليه المكتبة والقارئ وكل اللي شايفه هنا.",
    meta: "لينكس · AppImage · النسخة الحالية معمولة لفيدورا، وباقي التوزيعات (Debian وUbuntu وArch) جاية بعدين · عربي وإنجليزي · مجاني ومفتوح المصدر",
    installNote: "أمر واحد يثبت رَفّ ويضيفه لقائمة البرامج. لو عندك أحدث نسخة هيقولك إنك متحدث ومش هينزل حاجة.",
    github: "المشروع على GitHub",
    android: "تحميل نسخة التليفون (APK)",
    androidNote: "نسخة أندرويد من رَفّ: نفس المكتبة والقارئ على تليفونك، من غير إعلانات، وبتفحص التحديثات بنفسها.",
    whatTitle: "هتاخد إيه؟",
    whatSub: "مكتبة بتحترم كتبك، وقارئ بيريح عينك، وأدوات بتخلص شغلك في نفس المكان.",
    features: [
      ["مكتبة على ذوقك", "وسوم وحالة قراءة ومفضلة وبحث وترتيب، ومتابعة القراءة من آخر صفحة وقفت عندها بالظبط."],
      ["قراءة عربي بجد", "PDF وEPUB بالعربي RTL والإنجليزي، دارك ولايت، وحجم خط وموضع محفوظين لكل كتاب."],
      ["تحويل من غير لف", "بين PDF وEPUB وWord وPowerPoint وExcel وصور وHTML ونص، من نفس قائمة Convert."],
      ["EPUB من غير لف", "قراءة EPUB بفصولها وحفظ مكانك، وتحويل EPUB لـ PDF والعكس، وكل اختيارات Convert شغالة على الاتنين."],
      ["أدوات PDF كاملة", "تعديل وتعليقات وتوقيع وحماية بكلمة سر ونماذج وOCR وتعرف على النص."],
      ["إمكانية وصول وJavaScript", "Make accessible وFix reading order لترتيب القراءة، وJavaScript Console لتشغيل سكريبتات على المستند، وتصدير Spreadsheet بصيغة xlsx."],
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
    howTitle: "عملته إزاي؟",
    how: [
      ["الفكرة", "كتاب EPUB رفض يفتح، فبدل ما ألف على بدائل قررت أبني برنامجي. مكتبة واحدة تجمع PDF وEPUB، وتفتح أي كتاب من غير ما تفكر في صيغته."],
      ["الأساس", "بدأت من PdfCraft مفتوح المصدر كفورك، وشلت منه اللي مش شبهي، وبنيت فوقه المكتبة وقارئ EPUB والتحويل بين الصيغتين والتحديث الذاتي."],
      ["التصميم والتنفيذ", "أنا Design Engineer وبعرف أكود، بس التطبيق مكتوب بـ Rust، لغة ما اتعلمتهاش، فكان لازم أستعين بالـ AI. صممت الشاشات بسرعة على Google Stitch، ووصفت له بالتفصيل اللي عايزه وهو نفذ."],
      ["اللي اتعلمته", "إن المنتج الحقيقي مش مميزات كتير، هو إن كل حاجة تشتغل وتتكمل: تثبيت وتحديث وإزالة وبلاغ عن مشكلة، وتجربة كل شاشة قبل ما توصل لحد."],
    ],
    howClosing: "باقي التفاصيل، من أول الفكرة لحد التنفيذ، حكيتها في المقالة. ولو رَفّ مش على ذوقك أو عايز تزود عليه، اعمل fork من رَفّ أو من PdfCraft وابنِ نسختك الخاصة.",
    articleBtn: "شوف المقالة من هنا",
    installTitle: "التثبيت والتحديث",
    steps: [
      ["١ · ثبت", INSTALL, "بينزل أحدث نسخة ويضيف رَفّ لقائمة البرامج وأمر raff في الطرفية."],
      ["٢ · حدث", "raff --update", "بيشوف نسختك الأول: لو متحدث يقولك، ولو فيه أحدث يسألك قبل ما ينزل."],
      ["٣ · شيله لو حبيت", "raff --uninstall", "بيشيل البرنامج ويسيب كتبك وإعداداتك زي ما هي."],
    ],
    reportTitle: "قابلتك مشكلة؟",
    reportText: "بلغ عنها من الفورم، اكتب المشكلة وحصلت إزاي، وهنصلحها في النسخ الجاية. أو من زرار «بلغ عن مشكلة» جوه البرنامج نفسه.",
    reportBtn: "بلغ عن مشكلة",
    copy: "نسخ",
    copied: "اتنسخ",
  },
  en: {
    title: "Raff — Your Books. Your Space.",
    intro: "An ebook library and reader for Linux that keeps your PDF and EPUB books in one calm place, with full PDF tools for converting, editing, signing, and protecting, without leaving the app.",
    story: "Raff started when an EPUB would not open. Instead of looking for a replacement, I built my own app. Raff is a fork of the open-source PdfCraft project, with the library, reader, and everything you see here built on top of it.",
    meta: "Linux · AppImage · Current version made for Fedora, other distros (Debian, Ubuntu, Arch) coming later · Arabic and English · Free and open source",
    installNote: "One command installs Raff and adds it to your applications. If you already have the latest version, it says so and downloads nothing.",
    github: "Project on GitHub",
    android: "Download the phone version (APK)",
    androidNote: "Raff for Android: the same library and reader on your phone, no ads, and it checks for its own updates.",
    whatTitle: "What you get",
    whatSub: "A library that respects your books, a reader that rests your eyes, and tools that finish the job in the same place.",
    features: [
      ["A library your way", "Tags, reading status, favorites, search and sort, and resume exactly from the last page you stopped at."],
      ["Real Arabic reading", "PDF and EPUB in Arabic RTL and English, dark and light, with font size and position saved per book."],
      ["Convert without detours", "Between PDF, EPUB, Word, PowerPoint, Excel, images, HTML, and text, from one Convert menu."],
      ["EPUB without detours", "Read EPUB with chapters and saved position, convert EPUB to PDF and back, with every Convert option working on both."],
      ["Full PDF tools", "Edit, comment, sign, protect with a password, forms, OCR, and text recognition."],
      ["Accessibility and JavaScript", "Make accessible and Fix reading order, a JavaScript Console for document scripts, and Spreadsheet (.xlsx) export."],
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
    howTitle: "How I built it",
    how: [
      ["The idea", "An EPUB refused to open, so instead of hunting for alternatives I decided to build my own app: one library for PDF and EPUB, opening any book without thinking about its format."],
      ["The foundation", "I started from the open-source PdfCraft as a fork, removed what was not mine, and built the library, EPUB reader, conversion between the two formats, and self-updating on top."],
      ["Design and build", "I am a Design Engineer and I can code, but the app is written in Rust, a language I have not learned, so I had to bring in AI help. I designed the screens fast in Google Stitch, described exactly what I wanted, and it built them."],
      ["What I learned", "A real product is not many features, it is everything working end to end: install, update, uninstall, problem reporting, and testing every screen before it reaches anyone."],
    ],
    howClosing: "The rest of the details, from the idea to the build, are in the article. And if Raff is not to your taste or you want to add to it, fork Raff or PdfCraft and build your own version.",
    articleBtn: "Read the article here",
    installTitle: "Install and update",
    steps: [
      ["1 · Install", INSTALL, "Downloads the latest version, adds Raff to your applications and a raff command in the terminal."],
      ["2 · Update", "raff --update", "Checks your version first: if you are up to date it says so, if there is newer it asks before downloading."],
      ["3 · Remove it if you like", "raff --uninstall", "Removes the app and leaves your books and settings untouched."],
    ],
    reportTitle: "Hit a problem?",
    reportText: "Report it in the form, write what happened and how, and it gets fixed in upcoming versions. Or use the Report a problem button inside the app.",
    reportBtn: "Report a problem",
    copy: "Copy",
    copied: "Copied",
  },
};

export default async function RaffPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const c = locale === "ar" ? copy.ar : copy.en;
  return (
    <main className="min-h-[100dvh] bg-background pt-32 pb-24">
      <Container>
        <h1 className="text-heading text-foreground">{c.title}</h1>
        <p className="mt-6 max-w-3xl text-body">{c.intro}</p>
        <p className="mt-3 max-w-3xl text-body">{c.story}</p>
        <CommandBlock command={INSTALL} copyLabel={c.copy} copiedLabel={c.copied} className="mt-8 max-w-3xl" />
        <p className="mt-3 max-w-3xl text-sm text-muted-foreground leading-relaxed">{c.installNote}</p>
        <p className="mt-4 text-sm text-muted-foreground">{c.meta}</p>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <a href="https://github.com/sayedyman/RAFF" target="_blank" rel="noreferrer" className="inline-block rounded-full bg-primary px-6 py-3 text-primary-foreground hover:brightness-105 transition font-medium">{c.github}</a>
          <a href={APK} className="inline-block rounded-full border border-primary px-6 py-3 text-foreground hover:bg-primary hover:text-primary-foreground transition font-medium">{c.android}</a>
        </div>
        <p className="mt-3 max-w-3xl text-sm text-muted-foreground leading-relaxed">{c.androidNote}</p>

        <Image src="/raff/library-dark.png" alt="Raff" width={1280} height={800} className="mt-14 rounded-2xl border border-border w-full h-auto" priority />

        <h2 className="mt-20 text-3xl md:text-4xl font-heading font-medium tracking-tight text-foreground">{c.whatTitle}</h2>
        <p className="mt-3 max-w-3xl text-muted-foreground leading-relaxed">{c.whatSub}</p>
        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {c.features.map(([t, d]) => (
            <section key={t} className="rounded-2xl border border-border bg-card p-6">
              <h3 className="text-lg font-heading font-medium text-foreground">{t}</h3>
              <p className="mt-2 text-muted-foreground leading-relaxed">{d}</p>
            </section>
          ))}
        </div>

        <h2 className="mt-20 text-3xl md:text-4xl font-heading font-medium tracking-tight text-foreground">{c.closerTitle}</h2>
        <p className="mt-3 max-w-3xl text-muted-foreground leading-relaxed">{c.closerSub}</p>
        <div className="mt-10 space-y-14">
          {c.shots.map(([src, t, d], i) => (
            <section key={src} className="grid items-center gap-8 md:grid-cols-2">
              <Image src={src} alt={t} width={1280} height={800} className={`rounded-2xl border border-border w-full h-auto ${i % 2 ? "md:order-2" : ""}`} />
              <div className={i % 2 ? "md:order-1" : ""}>
                <h3 className="text-2xl font-heading font-medium text-foreground">{t}</h3>
                <p className="mt-3 text-muted-foreground leading-relaxed">{d}</p>
              </div>
            </section>
          ))}
        </div>

        <h2 className="mt-20 text-3xl md:text-4xl font-heading font-medium tracking-tight text-foreground">{c.howTitle}</h2>
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {c.how.map(([t, d]) => (
            <section key={t} className="rounded-2xl border border-border bg-card p-6">
              <h3 className="text-lg font-heading font-medium text-foreground">{t}</h3>
              <p className="mt-2 text-muted-foreground leading-relaxed">{d}</p>
            </section>
          ))}
        </div>
        <section className="mt-6 flex w-full flex-col gap-5 rounded-2xl border border-border bg-card p-6 md:flex-row md:items-center md:justify-between md:p-8">
          <p className="max-w-3xl text-muted-foreground leading-relaxed">{c.howClosing}</p>
          <a href={`${locale === "ar" ? "/ar" : ""}/articles/from-design-to-code-the-journey-of-building-raff`} className="shrink-0 rounded-full bg-primary px-6 py-3 text-center text-primary-foreground hover:brightness-105 transition font-medium">{c.articleBtn}</a>
        </section>

        <h2 className="mt-20 text-3xl md:text-4xl font-heading font-medium tracking-tight text-foreground">{c.installTitle}</h2>
        <div className="mt-10 space-y-6">
          {c.steps.map(([t, cmd, d]) => (
            <section key={t} className="rounded-2xl border border-border bg-card p-6">
              <h3 className="text-lg font-heading font-medium text-foreground">{t}</h3>
              <CommandBlock command={cmd} copyLabel={c.copy} copiedLabel={c.copied} className="mt-4" />
              <p className="mt-3 text-muted-foreground leading-relaxed">{d}</p>
            </section>
          ))}
        </div>

        <section className="mt-20 rounded-2xl border border-primary/40 bg-card p-8">
          <h2 className="text-2xl md:text-3xl font-heading font-medium text-foreground">{c.reportTitle}</h2>
          <p className="mt-3 max-w-3xl text-muted-foreground leading-relaxed">{c.reportText}</p>
          <a href={FORM} target="_blank" rel="noreferrer" className="mt-6 inline-block rounded-full bg-primary px-6 py-3 text-primary-foreground hover:brightness-105 transition font-medium">{c.reportBtn}</a>
        </section>
      </Container>
    </main>
  );
}
