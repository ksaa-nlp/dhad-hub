export function safeReturnPath(raw: unknown, lang: string) {
  const locale = lang === "en" ? "en" : "ar";
  const fallback = `/${locale}/settings`;
  if (typeof raw !== "string") return fallback;
  const path = raw.trim();
  if (
    !path.startsWith("/") ||
    path.startsWith("//") ||
    path.includes("\\") ||
    path.includes("://")
  )
    return fallback;
  const pathname = path.split(/[?#]/)[0];
  if (!/^\/(ar|en)(\/[-a-zA-Z0-9._/]*)?$/.test(pathname)) return fallback;
  return pathname;
}
