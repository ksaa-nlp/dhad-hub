import { createHash, randomBytes } from "node:crypto";
export function normalizeArabic(s: string) {
  return s
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670ـ]/g, "")
    .replace(/[أإآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي");
}
export function slugify(s: string) {
  return s
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-|-$/g, "");
}
export const hashKey = (s: string) =>
  createHash("sha256").update(s).digest("hex");
export function newKey() {
  const key = "dhad_" + randomBytes(32).toString("hex");
  return { key, hash: hashKey(key) };
}
export const site = () =>
  process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3210";
export function jsonLd(data: unknown) {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
