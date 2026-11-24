/**
 * Curated external tools are seeded under the platform's curator account
 * (CURATOR_ACCOUNT). That account only *lists* them; it does not own or build
 * them, so it must never be shown as their owner/author.
 *
 * UPSTREAM_OWNERS maps a curated tool id to its real owner in Arabic, only
 * where the owner is stated by an official source (cited per entry). Tools
 * without a confirmed owner show no owner at all.
 */
import { directorySeed } from "../db/directory.seed";
export const CURATOR_ACCOUNT = "dhad-team";

export const UPSTREAM_OWNERS: Record<string, string> = {
  // README: "developed by the CAMeL Lab at New York University Abu Dhabi"
  // https://github.com/CAMeL-Lab/camel_tools
  "tool:CAMeL Tools": "مختبر كامل، جامعة نيويورك أبوظبي",
  // https://farasa.qcri.org/ (Qatar Computing Research Institute)
  "tool:Farasa": "معهد قطر لبحوث الحوسبة",
  // README "Developers: Taha Zerrouki" — https://github.com/linuxscout/<repo>
  "tool:Mishkal": "طه زروقي",
  "tool:Qutrub": "طه زروقي",
  "tool:PyArabic": "طه زروقي",
  "tool:Tashaphyne": "طه زروقي",
  // Official KSAA platforms (ksaa.gov.sa domains, academy footer)
  "tool:سِوار / Siwar": "مجمع الملك سلمان العالمي للغة العربية",
  "tool:فلك / Falak": "مجمع الملك سلمان العالمي للغة العربية",
  "tool:BALSAM / بلسم": "مجمع الملك سلمان العالمي للغة العربية",
  // AUTHORS.txt: Khaled Hosny — https://github.com/aliftype/amiri
  "tool:Amiri": "خالد حسني",
  // Curated directory: maker stated on each entry's official page.
  ...Object.fromEntries(
    directorySeed
      .filter((e) => e.maker)
      .map((e) => ["tool:" + e.name, e.maker!]),
  ),
};

type OwnedItem = { id?: string | null; owner?: string | null };

/** True when the item is a curated external listing, not the team's own work. */
export function isCuratedListing(i: OwnedItem) {
  return i.owner === CURATOR_ACCOUNT && String(i.id || "").startsWith("tool:");
}

/** Owner text to display; "" means show no owner. */
export function displayOwner(i: OwnedItem): string {
  if (isCuratedListing(i)) return UPSTREAM_OWNERS[String(i.id)] || "";
  return i.owner || "";
}
