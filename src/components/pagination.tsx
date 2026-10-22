import Link from "next/link";
export function Pagination({
  query,
  more,
}: {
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
    <nav className="tabs" aria-label="Pagination">
      {page > 1 && <Link href={href(page - 1)}>السابق / Previous</Link>}
      {more && <Link href={href(page + 1)}>التالي / Next</Link>}
    </nav>
  );
}
