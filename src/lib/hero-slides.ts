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
    id: "nashr",
    kind: "promo",
    href: "https://fly.experto.sa",
    eyebrowAr: "نشر",
    eyebrowEn: "Nashr",
    titleAr: "انشر أي شيء",
    titleEmAr: "في ثوانٍ",
    titleEn: "Deploy anything",
    titleEmEn: "in seconds.",
    bodyAr:
      "من GitHub إلى حاوية ثم رابط حي مع HTTPS. اربط المستودع، ادفع الكود، واحصل على عنوان جاهز — بواجهة عربية ونبرة واضحة.",
    bodyEn:
      "From GitHub to a container, then a live URL with HTTPS. Connect the repository, push the code, and get a ready address — in a clear Arabic interface.",
    ctaAr: "ابدأ مجاناً",
    ctaEn: "Start for free",
    highlightsAr: [
      "أوروبا متاحة · السعودية قريباً",
      "ثلاث خطوات واضحة",
      "حتى ٥ مشاريع",
    ],
    highlightsEn: [
      "Europe available · Saudi Arabia coming soon",
      "Three clear steps",
      "Up to 5 projects",
    ],
    markSrc: "/promos/nashr-mark.svg",
    markAltAr: "شعار نشر",
    markAltEn: "Nashr mark",
    previewWebp: "/promos/nashr-card.webp",
    previewPng: "/promos/nashr-card.png",
    previewWidth: 2154,
    previewHeight: 1194,
    previewAltAr:
      "بطاقة ترويجية لنشر تعرض لوحة «nashr · deploy» من الصفحة الرئيسية، مع شارة Live وعنوان https://your-app.nashr.app وحالة Deploying، وخطوات البناء: Clone repository، وBuild container، وRoute HTTPS، وLive URL ready.",
    previewAltEn:
      "A Nashr promo card showing the official homepage nashr · deploy panel, with a Live badge, the address https://your-app.nashr.app, a Deploying status, and build steps: Clone repository, Build container, Route HTTPS, and Live URL ready.",
    creditAr: "أوروبا متاحة، السعودية قريباً",
    creditEn: "Europe available, Saudi Arabia coming soon",
    sourceNote:
      "Arabic copy is verbatim from https://fly.experto.sa (fetched 2026-11-25; /api/health returned {ok:true, service:nashr}). Name نشر / Nashr from the header and footer. Headline «انشر أي شيء في ثوانٍ», lead paragraph, primary CTA «ابدأ مجاناً», badge «أوروبا متاحة · السعودية قريباً», story line «ثلاث خطوات واضحة — بدون لوحة سحاب معقّدة.» (highlight uses the opening phrase), and FAQ «حتى ٥ مشاريع». Title metadata: «نشر — Nashr | من GitHub إلى رابط حي». Footer credit line: «© 2026 نشر / Nashr — أوروبا متاحة، السعودية قريباً.» English is a faithful translation — the public site is Arabic-only; the product README also describes an Arabic-first PaaS that takes apps from GitHub to a live URL, with hosting on Hetzner HEL1 (Europe) and no claim of Saudi-resident hosting yet. Promo card is a deviceScaleFactor-3 capture of the official homepage deploy panel (the «nashr · deploy» window with Live / Deploying and the four build steps), encoded as lossless WebP with a PNG fallback, 2154×1194. Pixels outside the official 16px-radius card are transparent so the panel sits on the hub hero without a black frame. Mark is the official favicon SVG from the site's <link rel=icon> data URI. Public URL from the live site and from NASHR_PUBLIC_URL in the product deploy docs: https://fly.experto.sa.",
  },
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
