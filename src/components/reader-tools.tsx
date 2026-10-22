"use client";
import { useEffect, useState } from "react";
export function ReaderTools({
  headings,
  lang,
}: {
  headings: { id: string; text: string; level: number }[];
  lang: string;
}) {
  const [progress, setProgress] = useState(0),
    [active, setActive] = useState(""),
    [copied, setCopied] = useState(false);
  useEffect(() => {
    const update = () => {
      const article = document.querySelector(".reader-body");
      if (!article) return;
      const rect = article.getBoundingClientRect();
      setProgress(
        Math.max(
          0,
          Math.min(100, (-rect.top / (rect.height - innerHeight)) * 100),
        ),
      );
    };
    const o = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(e.target.id);
        }),
      { rootMargin: "-10% 0px -65% 0px" },
    );
    headings.forEach((h) => {
      const el = document.getElementById(h.id);
      if (el) o.observe(el);
    });
    addEventListener("scroll", update, { passive: true });
    update();
    return () => {
      removeEventListener("scroll", update);
      o.disconnect();
    };
  }, [headings]);
  return (
    <>
      <div className="reading-progress" style={{ width: `${progress}%` }} />
      <aside className="reader-toc">
        <details open>
          <summary>
            {lang === "ar" ? "في هذا المقال" : "In this article"}
          </summary>
          <nav>
            {headings.map((h) => (
              <a
                className={active === h.id ? "active" : ""}
                style={{ paddingInlineStart: h.level === 3 ? 22 : 10 }}
                href={`#${h.id}`}
                key={h.id}
              >
                {h.text}
              </a>
            ))}
          </nav>
        </details>
        <button
          className="secondary small"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(location.href);
              setCopied(true);
            } catch {
              setCopied(false);
            }
          }}
        >
          {copied ? "✓" : lang === "ar" ? "نسخ الرابط" : "Copy link"}
        </button>
      </aside>
    </>
  );
}
