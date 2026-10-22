/**
 * Detects Latin letters in text rendered on the Arabic (/ar) interface.
 *
 * Allowed technical exceptions (documented in docs/ARABIC_ONLY.md):
 * 1. Content inside <code>, <pre>, <kbd>, <samp>, <script>, <style>, <svg>
 *    and any element marked translate="no" (repository IDs, owner handles,
 *    model names, upstream tags). The page scanner skips those elements.
 * 2. URLs, bare domains and email addresses.
 * 3. SPDX licence identifiers (e.g. apache-2.0, MIT, GPL-3.0, OFL-1.1).
 * 4. Brand codes that must stay in Latin script: OpenStreetMap (licence
 *    attribution), the curl command name, the Hugging Face organisation
 *    handles inside Arabic model descriptions, and their repository IDs
 *    (owner/name) where they appear in page titles.
 */
/** Hugging Face organisation handles that appear inside Arabic model descriptions and repo IDs. */
export const HF_ORGS = [
  "Helsinki-NLP",
  "UBC-NLP",
  "CAMeL-Lab",
  "aubmindlab",
  "humain-ai",
  "silma-ai",
  "inception42",
  "dhad-team",
] as const;
export const LATIN_BRAND_CODES = ["OpenStreetMap", "curl", ...HF_ORGS] as const;

export const SPDX_LICENCES =
  /\b(?:apache-2\.0|mit|gpl-[23]\.0|lgpl-[23]\.[01]|agpl-3\.0|bsd-[23]-clause|cc-by(?:-sa|-nc|-nd)*-[1-4]\.0|cc0-1\.0|ofl-1\.1|mpl-2\.0|llama[23](?:\.\d)?|gemma|openrail(?:\+\+)?)\b/gi;

const URL_LIKE =
  /\b(?:https?:\/\/|www\.)\S+|\b[\w.+-]+@[\w-]+(?:\.[\w-]+)+\b|\b(?:[a-z0-9-]+\.)+(?:com|org|net|io|dev|ai|gov|edu|sa|ae|qa|eg|jo|iq|sy|ma|ly|tn|sd|foundation|co|uk|int)(?:\.[a-z]{2})?(?:\/\S*)?/gi;

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/** Repository IDs (owner/name) of the listed organisations, e.g. in page titles. */
const REPO_IDS = new RegExp(
  `(?<![\\w-])(?:${HF_ORGS.map(escape).join("|")})\\/[\\w.-]+`,
  "g",
);
const BRANDS = new RegExp(
  `(?<![\\w-])(?:${LATIN_BRAND_CODES.map(escape).join("|")})(?![\\w-])`,
  "g",
);

/** Returns the Latin words left in `text` after removing allowed exceptions. */
export function latinViolations(text: string): string[] {
  const rest = text
    .replace(URL_LIKE, " ")
    .replace(REPO_IDS, " ")
    .replace(SPDX_LICENCES, " ")
    .replace(BRANDS, " ");
  return rest.match(/[A-Za-z][A-Za-z0-9'’._-]*/g) ?? [];
}
