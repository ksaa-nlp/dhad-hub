"use client";
import { useEffect, useRef } from "react";
export function Rail({
  children,
  label,
}: {
  children: React.ReactNode;
  label: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  return (
    <div className="rail-shell">
      <div className="rail-controls">
        <button
          aria-label={`${label} previous`}
          onClick={() =>
            ref.current?.scrollBy({ left: -360, behavior: "smooth" })
          }
        >
          ←
        </button>
        <button
          aria-label={`${label} next`}
          onClick={() =>
            ref.current?.scrollBy({ left: 360, behavior: "smooth" })
          }
        >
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
