import type { SanityArticleDetail } from '@/types'

// Temporary bilingual drafts (Sayed, 7 Dec 2026): neither live article
// exists in both languages yet, so the in-article language toggle never
// appears. These query-layer drafts fill the missing language so Sayed can
// test the toggle on both articles. A real value in Sanity always wins;
// remove this module (and the getArticle call to applyArticleDrafts) once
// Sayed adds the original content in Studio. Same pattern as the
// testimonials fallback in ./testimonials.ts.
//
// AI article: the live body is English; bodyAr is a CONDENSED Arabic
// draft summarising the real English body (no new claims).
// NASAQ article: the live body is the Arabic original (pre-i18n). It is
// moved to bodyAr and a CONDENSED English draft takes its place, so the
// flip is complete; the excerpt (also Arabic today) is swapped the same
// way. When Sayed adds real content, the Studio body must be the real
// English text and bodyAr the real Arabic text, and this fallback goes away.

export const AI_ARTICLE_SLUG = 'will-ai-replace-ux-designers-in-2026'
export const NASAQ_ARTICLE_SLUG = 'rethinking-nasaq-s-landing-page'

const DRAFT_MARKER_AR =
  '[مسودة] ترجمة مختصرة لتجربة زر تبديل اللغة — ليست المحتوى النهائي.'
const DRAFT_MARKER_EN =
  '[Draft] Condensed translation for testing the language toggle — not final content.'

// Portable Text block builders. Keys are deterministic so the same draft
// always renders the same keys (React reconciliation, no hydration drift).
function block(
  key: string,
  style: 'normal' | 'h3' | 'blockquote',
  text: string,
) {
  return {
    _key: key,
    _type: 'block',
    children: [{ _key: `${key}-s`, _type: 'span', marks: [], text }],
    markDefs: [],
    style,
  }
}

// --- AI article: condensed Arabic draft of the real English body --------

const AI_BODY_AR = [
  block('draft-ai-ar-01', 'normal', DRAFT_MARKER_AR),
  block(
    'draft-ai-ar-02',
    'h3',
    'هل سيحل الذكاء الاصطناعي محل مصممي تجربة المستخدم؟ أم أننا ندخل عصرًا يختفي فيه «المصمم التقليدي»؟',
  ),
  block(
    'draft-ai-ar-03',
    'normal',
    'كثير من الناس خائفون الآن، وأنا أفهم لماذا. افتح لينكدإن أو يوتيوب أو تيك توك خمس دقائق وستجد من يقول: «بنيت منتجًا كاملًا في 10 دقائق بالذكاء الاصطناعي»، وآخر يقول: «لن نحتاج مصممي UI/UX بعد الآن».',
  ),
  block(
    'draft-ai-ar-04',
    'normal',
    'المشكلة أن معظم من يقولون ذلك لا يفهمون ما هي تجربة المستخدم أصلًا. يظنون أنها شاشات جميلة وبعض الـ Auto Layout ونموذج تفاعلي، فإذا رأوا الذكاء الاصطناعي يولّد واجهات جذابة افترضوا أن المصمم صار بلا فائدة. لكن تجربة المستخدم لم تكن أبدًا مجرد إطارات وألوان؛ تجربة المستخدم الحقيقية هي فهم: لماذا يشعر المستخدم بالارتباك، ولماذا يخرج من التدفق، ولماذا يبدو المنتج جميلًا لكن لا أحد يستخدمه فعلًا. والذكاء الاصطناعي ما زال يعاني في هذا الجزء.',
  ),
  block(
    'draft-ai-ar-05',
    'h3',
    'الذكاء الاصطناعي سيحل محل بعض المصممين. لكن غالبًا ليس من يفهمون تجربة المستخدم فعلًا',
  ),
  block(
    'draft-ai-ar-06',
    'normal',
    'المصممون الأكثر عرضة للخطر هم من كان كل عملهم: «اصنع لي شاشة جميلة»، أو نسخ تصاميم من Dribbble، أو إعادة ترتيب مكونات دون فهم المشكلة. هذا النوع من العمل في خطر حقيقي: الوايرفريمات التي كانت تستغرق ساعات تُولَّد الآن في دقائق، وتنويعات الواجهات تظهر فورًا، وحتى كود الواجهات الأمامية بدأ يخرج نصف جاهز وقابلًا للاستخدام.',
  ),
  block(
    'draft-ai-ar-07',
    'normal',
    'وهناك خطر أعمق: قد يزيل الذكاء الاصطناعي المرحلة التي كان يتعلم من خلالها المبتدئون. العمل المبتدئ هو أول ما يمتصه الذكاء الاصطناعي، والشركات تقلل توظيف المبتدئين بالفعل، لأن الذكاء الاصطناعي ينفذ كثيرًا من المهام المتكررة أسرع وأرخص. فإذا توقفت الشركات عن الاستثمار في المبتدئين، فمن أين سيأتي كبار المصممين في المستقبل؟ الخبرة لا تسقط من السماء: الناس يتعلمون من خلال الأخطاء والتكرار والمشاريع الحقيقية والمعاناة.',
  ),
  block(
    'draft-ai-ar-08',
    'h3',
    'الذكاء الاصطناعي يعرف «كيف». وما زال لا يفهم «لماذا»',
  ),
  block(
    'draft-ai-ar-09',
    'normal',
    'الذكاء الاصطناعي ممتاز في: توليد الأفكار الأولية، وكتابة النصوص، وإنشاء التنويعات، وتسريع سير العمل. لكنه ما زال يعاني في: فهم المشاعر الإنسانية، وقراءة سلوك المستخدم الحقيقي، واتخاذ قرارات التصميم الصعبة، ومعرفة متى يكون الحل «الصحيح» خاطئًا بالنسبة للمستخدمين. وهذا هو جوهر المهنة.',
  ),
  block(
    'draft-ai-ar-10',
    'h3',
    'التهديد الحقيقي ليس الذكاء الاصطناعي',
  ),
  block(
    'draft-ai-ar-11',
    'normal',
    'التهديد الحقيقي هو مصمم آخر يستخدم الذكاء الاصطناعي أفضل منك. الجيل القادم من المصممين الناجحين لن يكون من يصنعون أجمل واجهة، بل من يفهمون المستخدمين بعمق، ويفكرون نقديًا، ولديهم ذوق قوي، ويحلون المشكلات جيدًا، ويعرفون متى لا يثقون في المخرجات.',
  ),
  block('draft-ai-ar-12', 'h3', 'أفكار أخيرة'),
  block(
    'draft-ai-ar-13',
    'normal',
    'ستحتاج الشركات على الأرجح إلى عدد أقل من المصممين في بعض المجالات، لكن الأهم أنها ستحتاج نوعًا مختلفًا تمامًا من المصممين: مصممين يستخدمون الذكاء الاصطناعي دون أن يفقدوا قدرتهم على التفكير. القيمة الحقيقية الآن هي: كيف تفكر، وكم تفهم البشر بعمق، وهل تستطيع أن تعطي معنى لشيء لا يفهمه الجهاز نفسه حقًا. المستقبل لا ينتمي لمن يقاومون الذكاء الاصطناعي، ولا لمن يعتمدون عليه تمامًا، بل لمن تعلموا كيف يستخدمونه دون أن يفقدوا طريقة تفكيرهم.',
  ),
]

const AI_TITLE_AR = 'هل سيحل الذكاء الاصطناعي محل مصممي تجربة المستخدم في 2026؟'
const AI_EXCERPT_AR =
  'هل تعتقد أن الذكاء الاصطناعي سيحل محلنا في 2026؟ وما مستقبل المصممين؟'

// --- NASAQ article: condensed English draft of the real Arabic body -----

const NASAQ_BODY_EN = [
  block('draft-nasaq-en-01', 'normal', DRAFT_MARKER_EN),
  block('draft-nasaq-en-02', 'h3', "Rethinking NASAQ's landing page"),
  block(
    'draft-nasaq-en-03',
    'normal',
    "NASAQ is a SaaS product that helps online store owners in Egypt organise and manage customer orders arriving through chats. With Zomi, NASAQ's AI assistant, a merchant turns chat details into organised draft orders, reviews and edits them, then confirms the order himself. The landing page was supposed to communicate that value clearly — but after opening early access, only five merchants signed up in the first week.",
  ),
  block(
    'draft-nasaq-en-04',
    'normal',
    'Those numbers were not enough to name the cause, but they were a signal to review the whole page: was it really explaining the product\u2019s value in a way that helps a merchant understand why he needs NASAQ? Instead of assuming the problem was the visuals, I reviewed the content, the information order, how the product is presented, and the steps a visitor takes before signing up.',
  ),
  block('draft-nasaq-en-05', 'h3', 'Understanding the gap'),
  block(
    'draft-nasaq-en-06',
    'normal',
    'The page described the product, but it did not close the distance between what NASAQ does and what a merchant needs to understand before signing up. I looked at the gap from three angles: does the visitor know exactly what NASAQ does? Does he see how it helps his daily work? Does he have enough information to sign up with confidence? The content focused on describing features, but it needed to explain the practical problem, how the product fits the daily order journey, and what happens after signup.',
  ),
  block('draft-nasaq-en-07', 'h3', 'What changed'),
  block(
    'draft-nasaq-en-08',
    'normal',
    '1. Content order — the old page put the product description and an email form in the hero, but the visitor needed to understand the value first. I reordered the page so he starts with the problem, then the solution and how it works, and only then reaches signup. The hero now has an early-access badge for the first 50, a headline focused on the outcome, and one button leading to the signup page.',
  ),
  block(
    'draft-nasaq-en-09',
    'normal',
    '2. New product sections — I added a COD confirmation section, explaining why confirming an order with the customer before shipping matters, and a section on Zomi\u2019s role: it reads the chat, prepares a draft order, and the merchant reviews, edits, and confirms it himself. I also revised the order-journey steps so they end with preparing the order for shipping and tracking it until delivery.',
  ),
  block(
    'draft-nasaq-en-10',
    'normal',
    '3. Waitlist form — the old form asked for email only and appeared twice on the page. Signup moved to its own page with more fields: email, optional WhatsApp, store name, product type, average monthly orders, current order-recording method, and order sources. After signup, the merchant sees his real place in the queue, plus an optional question about price.',
  ),
  block(
    'draft-nasaq-en-11',
    'normal',
    '4. Copy and buttons — I rewrote the copy so every message answers a visitor\u2019s question: the hero headline focuses on the outcome, the problem headline describes the mess of mixed chats and lost orders, and buttons name the next step, like “احجز مكانك في نَسَق”.',
  ),
  block(
    'draft-nasaq-en-12',
    'normal',
    '5. FAQ — I expanded the FAQ from 7 to 10 questions, covering what happens to customer data, whether shipping companies are integrated (they are not in v1; shipping is recorded manually), when the free month starts, and that v1 starts with WhatsApp only.',
  ),
  block('draft-nasaq-en-13', 'h3', 'What I learned'),
  block(
    'draft-nasaq-en-14',
    'normal',
    'Improving UX does not always start with the interface. Sometimes the problem is that the user does not understand the product well enough, or cannot connect the features he sees to his real needs. The next step is watching the data after launch — waitlist signups, completion rate, and bounce rate — to see whether these changes actually helped.',
  ),
]

const NASAQ_TITLE_AR = 'إعادة التفكير في صفحة هبوط نَسَق'
// Translation of the live Arabic excerpt (which the swap moves to excerptAr).
const NASAQ_EXCERPT_EN =
  'This case study reviews reworking NASAQ\u2019s landing page: a clearer content order, a better information sequence, COD confirmation and Zomi\u2019s role highlighted, sharper copy and buttons, and a more organised waitlist form, so merchants understand the product\u2019s value and sign up for early access with confidence.'

const MOCK_MARKER = /^\[MOCK i18n placeholder\]\s*/

function isMissing(value: unknown): boolean {
  if (value === null || value === undefined) return true
  if (typeof value === 'string') return value.trim() === ''
  if (Array.isArray(value)) return value.length === 0
  return false
}

// True when a Portable Text body is only mock placeholder blocks (every
// block's text starts with the "[MOCK i18n placeholder]" marker). The
// mock AI article carries such a 2-block bodyAr; it counts as missing so
// the condensed draft replaces it and local dev shows the same flip as
// the live site, instead of two marked placeholder blocks.
function isPlaceholderBody(blocks: unknown): boolean {
  if (!Array.isArray(blocks) || blocks.length === 0) return true
  return blocks.every((b) => {
    const children = (b as { children?: Array<{ text?: string }> }).children
    if (!Array.isArray(children) || children.length === 0) return true
    const text = children.map((c) => c.text ?? '').join('')
    return text.trimStart().startsWith('[MOCK i18n placeholder]')
  })
}

// Same formula as the GROQ readingTime (chars / 5 / 200, rounded, min 1),
// so the "N MIN READ" label follows the body actually displayed.
function readingMinutes(blocks: unknown): number {
  if (!Array.isArray(blocks)) return 1
  let chars = 0
  for (const b of blocks as { children?: Array<{ text?: string }> }[]) {
    if (Array.isArray(b.children)) {
      chars += b.children.map((c) => c.text ?? '').join('').length + 2
    }
  }
  return Math.max(1, Math.round(chars / 5 / 200))
}

/**
 * Fill the missing language of the two live articles with the temporary
 * drafts above. Runs on whatever getArticle returns (live Sanity or the
 * local mock fallback), so the toggle shows in both. A real Sanity value
 * always wins: nothing is overwritten when the field is already present.
 */
export function applyArticleDrafts(
  article: SanityArticleDetail | null,
): SanityArticleDetail | null {
  if (!article) return null
  const slug = article.slug?.current
  if (slug !== AI_ARTICLE_SLUG && slug !== NASAQ_ARTICLE_SLUG) return article

  const next = { ...article }
  // Mock-sourced values carry the "[MOCK i18n placeholder]" marker; strip
  // it so local dev reads clean (same as the testimonials fallback).
  if (typeof next.titleAr === 'string') {
    next.titleAr = next.titleAr.replace(MOCK_MARKER, '')
  }
  if (typeof next.excerptAr === 'string') {
    next.excerptAr = next.excerptAr.replace(MOCK_MARKER, '')
  }

  if (slug === AI_ARTICLE_SLUG) {
    if (isMissing(next.bodyAr) || isPlaceholderBody(next.bodyAr)) {
      next.bodyAr = AI_BODY_AR
    }
    if (isMissing(next.titleAr)) next.titleAr = AI_TITLE_AR
    if (isMissing(next.excerptAr)) next.excerptAr = AI_EXCERPT_AR
  } else {
    // NASAQ: the live body is the Arabic original; move it to bodyAr and
    // put the condensed English draft in body. Same for the excerpt, which
    // also holds Arabic today. (Pre-merge content gate: when Sayed adds
    // real content in Studio, this whole fallback is removed and the
    // Studio body must be the real English text.)
    if (isMissing(next.bodyAr) && !isMissing(next.body)) {
      next.bodyAr = next.body
      next.body = NASAQ_BODY_EN
    }
    if (isMissing(next.titleAr)) next.titleAr = NASAQ_TITLE_AR
    if (isMissing(next.excerptAr) && !isMissing(next.excerpt)) {
      next.excerptAr = next.excerpt
      next.excerpt = NASAQ_EXCERPT_EN
    }
  }

  // Reading time follows the displayed body, not the GROQ value computed
  // from the pre-swap fields.
  if (!isMissing(next.body)) next.readingTime = readingMinutes(next.body)
  if (!isMissing(next.bodyAr)) {
    next.readingTimeAr = readingMinutes(next.bodyAr)
  }
  return next
}
