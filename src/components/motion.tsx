"use client";
import { useEffect, useRef } from "react";
import { useParams } from "next/navigation";
export function Rail({
  children,
  label,
}: {
  children: React.ReactNode;
  label: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const ar = useParams()?.lang !== "en";
  const scroll = (step: number) => {
    const el = ref.current;
    if (el)
      el.scrollBy({
        left: step * (getComputedStyle(el).direction === "rtl" ? -1 : 1),
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "instant"
          : "smooth",
      });
  };
  return (
    <div className="rail-shell">
      <div className="rail-controls">
        <button aria-label={ar ? `${label}: السابق` : `${label} previous`} onClick={() => scroll(-360)}>
          ←
        </button>
        <button aria-label={ar ? `${label}: التالي` : `${label} next`} onClick={() => scroll(360)}>
          →
        </button>
      </div>
      <div className="rail" ref={ref} aria-label={label}>
        {children}
      </div>
    </div>
  );
}
export function Reveal() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const o = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("revealed");
            o.unobserve(e.target);
          }
        }),
      { threshold: 0.05 },
    );
    document.querySelectorAll(".section,.bento>a").forEach((el) => {
      el.classList.add("reveal");
      o.observe(el);
    });
    return () => o.disconnect();
  }, []);
  return null;
}
