import { dictionary } from "@/i18n";
import Link from "next/link";
export function Pagination({
  lang = "ar",
  query,
  more,
}: {
  lang?: string;
  query: Record<string, string | undefined>;
  more: boolean;
}) {
  const page = Math.max(1, Number(query.page) || 1);
  const href = (n: number) => {
    const p = new URLSearchParams();
    for (const [k, v] of Object.entries(query)) if (v) p.set(k, v);
    p.set("page", String(n));
    return "?" + p;
  };
  return (
    <nav className="tabs" aria-label={lang === "ar" ? "التنقل بين الصفحات" : "Pagination"}>
      {page > 1 && <Link href={href(page - 1)}>{dictionary(lang).ui13}</Link>}
      {more && <Link href={href(page + 1)}>{dictionary(lang).ui14}</Link>}
    </nav>
  );
}
