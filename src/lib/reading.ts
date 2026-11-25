export const readingMinutes = (text: string) =>
  Math.max(1, Math.ceil(text.trim().split(/\s+/).length / 200));
export const headingId = (text: string) =>
  text
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-|-$/g, "");
export function articleHeadings(text: string) {
  return Array.from(text.matchAll(/^(#{2,3})\s+(.+)$/gm)).map((m, index) => ({
    level: m[1].length,
    text: m[2],
    id: `${headingId(m[2])}-${index}`,
  }));
}
