import { ar } from "./ar";
import { en } from "./en";
export type Lang = "ar" | "en";
export const dictionary = (lang: string) => (lang === "en" ? en : ar);
export const categories = [
  ["proofreading", "التدقيق اللغوي والإملائي", "Proofreading"],
  ["diacritization", "التشكيل الآلي", "Diacritization"],
  ["morphology", "الصرف والإعراب", "Morphology & syntax"],
  ["ocr", "التعرّف الضوئي على الحروف العربية", "Arabic OCR"],
  ["speech", "الكلام واللهجات", "Speech & dialects"],
  ["translation", "الترجمة", "Translation"],
  ["quran", "أدوات القرآن والحديث", "Quran & Hadith"],
  ["lexicons", "المعاجم والمدونات", "Lexicons & corpora"],
  ["data", "البيانات", "Datasets"],
  ["models", "النماذج", "Models"],
  ["fonts", "الخطوط ولوحات المفاتيح", "Fonts & keyboards"],
  ["education", "التعليم", "Education"],
  ["rtl", "التعريب واتجاه الكتابة من اليمين", "Localization & RTL"],
];

export function formatDate(
  value: string | Date | unknown,
  lang: string,
  time = false,
) {
  if (!value) return "—";
  const date = new Date(String(value));
  if (!Number.isFinite(date.getTime())) return "—";
  return new Intl.DateTimeFormat(
    lang === "en" ? "en-GB" : "ar-SA-u-ca-gregory-nu-latn",
    {
      dateStyle: "medium",
      ...(time ? { timeStyle: "short" as const } : {}),
      // Date-only values (event days) stay in UTC so they never shift a day;
      // timestamps are shown in the site timezone (APP_TIMEZONE, default Asia/Riyadh).
      timeZone: time ? process.env.APP_TIMEZONE || "Asia/Riyadh" : "UTC",
    },
  ).format(date);
}
export function localized<
  T extends {
    title: string;
    description: string;
    titleEn?: string | null;
    descriptionEn?: string | null;
    readme?: string;
    readmeEn?: string | null;
  },
>(value: T, lang: string): T {
  return lang === "en"
    ? {
        ...value,
        title: value.titleEn || value.title,
        description: value.descriptionEn || value.description,
        ...(value.readme !== undefined
          ? { readme: value.readmeEn || value.readme }
          : {}),
      }
    : value;
}
// Arabic display names for upstream vocabulary (dialects, licence states,
// task types) so /ar never shows raw English values.
export const arabicTerms: Record<string, string> = {
  tool: "أداة",
  MSA: "الفصحى",
  Gulf: "الخليجية",
  Levantine: "الشامية",
  Egyptian: "المصرية",
  Maghrebi: "المغاربية",
  Iraqi: "العراقية",
  Dialect: "اللهجات",
  "Classical Arabic": "العربية الكلاسيكية",
  "Modern Standard Arabic": "العربية الفصحى المعاصرة",
  Arabic: "العربية",
  English: "الإنجليزية",
  ar: "العربية",
  en: "الإنجليزية",
  unspecified: "غير محدد",
  other: "ترخيص آخر",
  "text-generation": "توليد النصوص",
  translation: "الترجمة",
  "fill-mask": "توقّع الكلمات المحجوبة",
  "token-classification": "تصنيف الرموز",
  "text-classification": "تصنيف النصوص",
  "text2text-generation": "توليد نص من نص",
  summarization: "التلخيص",
  "automatic-speech-recognition": "التعرّف على الكلام",
  conversational: "المحادثة",
};
export function label(value: string, lang: string) {
  if (lang === "ar" && Object.hasOwn(arabicTerms, value)) return arabicTerms[value];
  const d = dictionary(lang);
  return value === "عربي أولًا"
    ? d.arabicFirst
    : value in d
      ? d[value as keyof typeof d]
      : value;
}
