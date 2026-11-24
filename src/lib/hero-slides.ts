/**
 * Home hero slides.
 *
 * To add a marketing slide for a featured tool:
 * 1. Add a `kind: "promo"` object to `heroSlides` (after the hub slide, or
 *    anywhere after it — order in this array is the carousel order).
 * 2. If you use a logo, put it in /public/promos and credit the source in
 *    /public/promos/CREDITS.md. Prefer the tool's official mark; do not invent
 *    one, and do not hotlink.
 * 3. Write copy only from what the tool's own site actually says. If the site
 *    has no English text, provide a faithful translation and say so in
 *    `sourceNote`. Never invent claims.
 * 4. No code change is required beyond this file and any new asset.
 *
 * The first slide (`kind: "hub"`) is the existing platform hero (search,
 * categories, stats). Its markup stays in the home page so the search form
 * and live counts keep working.
 */
export const HERO_AUTOPLAY_MS = 8000;
export const HERO_SWIPE_THRESHOLD_PX = 40;

export type HubSlide = {
  id: string;
  kind: "hub";
};

export type PromoSlide = {
  id: string;
  kind: "promo";
  href: string;
  eyebrowAr: string;
  eyebrowEn: string;
  titleAr: string;
  titleEn: string;
  titleEmAr?: string;
  titleEmEn?: string;
  bodyAr: string;
  bodyEn: string;
  ctaAr: string;
  ctaEn: string;
  highlightsAr: string[];
  highlightsEn: string[];
  markSrc: string;
  markAltAr: string;
  markAltEn: string;
  creditAr: string;
  creditEn: string;
  /** Optional promo image shown as-is (no extra frame if already composed). */
  previewWebp?: string;
  previewAvif?: string;
  previewPng?: string;
  previewWidth?: number;
  previewHeight?: number;
  previewAltAr?: string;
  previewAltEn?: string;
  /** Maintainer note: where the copy came from. Not shown on the slide. */
  sourceNote: string;
};

export type HeroSlide = HubSlide | PromoSlide;

export const heroSlides: HeroSlide[] = [
  { id: "hub", kind: "hub" },
  {
    id: "maqra",
    kind: "promo",
    href: "https://maqra.arai.center",
    eyebrowAr: "مَقرأ",
    eyebrowEn: "Maqra",
    titleAr: "اقرأ أي نص عربي",
    titleEmAr: "بيُسر.",
    titleEn: "Read any Arabic text",
    titleEmEn: "with ease.",
    bodyAr:
      "حوِّل أيَّ مقالٍ طويلٍ أو قصيدةٍ إلى صفحة قراءةٍ تفاعليةٍ، تتضمّن ملخّصًا واضحًا، ومصطلحاتٍ مشروحةً، وأسئلةً تختبر فهمك، دون تغيير كلمةٍ واحدةٍ من النص الأصلي.",
    bodyEn:
      "Turn any long article or poem into an interactive reading page, with a clear summary, explained terms, and questions that test your understanding, without changing a single word of the original text.",
    ctaAr: "زيارة مَقرأ",
    ctaEn: "Visit Maqra",
    highlightsAr: [
      "3 أنماطٍ لعرض النص",
      "كلام الكاتب كما هو",
      "دقائق معدودة لتجهيز الصفحة",
    ],
    highlightsEn: [
      "3 ways to view the text",
      "The writer's words, unchanged",
      "A page ready in minutes",
    ],
    markSrc: "/promos/maqra-mark.svg",
    markAltAr: "شعار مَقرأ",
    markAltEn: "Maqra mark",
    previewWebp: "/promos/maqra-card.webp",
    previewPng: "/promos/maqra-card.png",
    previewWidth: 1915,
    previewHeight: 1533,
    previewAltAr:
      "بطاقة ترويجية لمَقرأ تعرض نافذة قراءة بعنوان «لماذا نقرأ ببطء؟» مع شرح مصطلح وأسئلة تختبر الفهم، وبطاقتين: 4 وحدات قرائية وقراءة في 5 دقائق.",
    previewAltEn:
      "A Maqra promo card showing a tilted reading window titled Why do we read slowly?, with a glossary tooltip and a comprehension quiz, plus chips for 4 reading units and a 5-minute read.",
    creditAr: "من مجمع الملك سلمان العالمي للغة العربية",
    creditEn: "From the King Salman Global Academy for Arabic Language",
    sourceNote:
      "Arabic copy is verbatim from https://maqra.arai.center (fetched 2026-11-24): name مَقرأ, headline «اقرأ أي نص عربي بيُسر», lead paragraph, and the three bullets «3 أنماطٍ لعرض النص»، «كلام الكاتب كما هو»، «دقائق معدودة لتجهيز الصفحة». English is a faithful translation — the site is Arabic-only. Attribution follows the site: logo alt and footer «جميع الحقوق محفوظة ل» + academy.name = «مجمع الملك سلمان العالمي للغة العربية» (info@ksaa.gov.sa) in the site's JS bundle. Hosted at maqra.arai.center. Promo card is a deviceScaleFactor-3 capture of the official homepage demo (the tilted window «لماذا نقرأ ببطء؟» with chips «4 وحدات قرائية» and «قراءةٌ في 5 دقائق»), encoded as lossless WebP with a PNG fallback, 1915×1533.",
  },
];

export const promoSlides = heroSlides.filter(
  (slide): slide is PromoSlide => slide.kind === "promo",
);
