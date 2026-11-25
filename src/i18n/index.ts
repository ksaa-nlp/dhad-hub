import { ar } from "./ar";
import { en } from "./en";
export type Lang = "ar" | "en";
export const dictionary = (lang: string) => (lang === "en" ? en : ar);
export const categories = [
  ["proofreading", "التدقيق اللغوي والإملائي", "Proofreading"],
  ["diacritization", "التشكيل الآلي", "Diacritization"],
  ["morphology", "الصرف والإعراب", "Morphology & syntax"],
  ["ocr", "OCR عربي", "Arabic OCR"],
  ["speech", "الكلام واللهجات", "Speech & dialects"],
  ["translation", "الترجمة", "Translation"],
  ["quran", "أدوات القرآن والحديث", "Quran & Hadith"],
  ["lexicons", "المعاجم والمدونات", "Lexicons & corpora"],
  ["data", "البيانات", "Datasets"],
  ["models", "النماذج", "Models"],
  ["fonts", "الخطوط ولوحات المفاتيح", "Fonts & keyboards"],
  ["education", "التعليم", "Education"],
  ["rtl", "التعريب وRTL", "Localization & RTL"],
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

export function formatEventTitle(title: string, lang: string) {
  const value = String(title || "").trim();
  if (!value || lang === "en") return value;
  const deadline = value.match(/^(.+?)\s+(?:submission\s+)?deadlines?$/i);
  if (deadline) return `موعد تقديم ${deadline[1].trim()}`;
  return value;
}
export function label(value: string, lang: string) {
  const d = dictionary(lang);
  if (value === "عربي أولًا") return d.arabicFirst;
  if (value === "مفتوح المصدر") return d.openSourceTag;
  if (value === "مجاني") return d.freeTag;
  return value in d ? d[value as keyof typeof d] : value;
}
