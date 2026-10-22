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
