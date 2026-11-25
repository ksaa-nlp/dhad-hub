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
        <button aria-label={`${label} previous`} onClick={() => scroll(-360)}>
          ←
        </button>
        <button aria-label={`${label} next`} onClick={() => scroll(360)}>
          →
        </button>
      </div>
      <div className="rail" ref={ref} aria-label={label}>
        {children}
      </div>
    </div>
  );
}
/**
 * Quiet entrances for the sections below the hero. Anything already in view when
 * the page mounts is left alone (no hide-then-show flash); the rest fades in once.
 * Siblings are staggered through --i. Honours prefers-reduced-motion.
 */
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
      { rootMargin: "0px 0px -8% 0px", threshold: 0.04 },
    );
    document
      .querySelectorAll<HTMLElement>(".section,.bento>a")
      .forEach((el, i) => {
        if (el.getBoundingClientRect().top < innerHeight) return;
        el.style.setProperty("--i", String(el.matches(".bento>a") ? i % 2 : 0));
        el.classList.add("reveal");
        o.observe(el);
      });
    return () => o.disconnect();
  }, []);
  return null;
}
/**
 * The page's one scroll moment: the hero art lifts and settles slowly as the
 * page scrolls away from it. One rAF-throttled listener writes the transform
 * directly (no React state) and stops once the hero is off screen.
 */
export function HeroDrift() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const hero = document.querySelector<HTMLElement>(".hero");
    if (!hero) return;
    let raf = 0;
    const tick = () => {
      raf = 0;
      const h = hero.offsetHeight || 1;
      const p = Math.min(1, Math.max(0, scrollY / h));
      hero.style.setProperty("--drift", p.toFixed(4));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };
    tick();
    addEventListener("scroll", onScroll, { passive: true });
    return () => {
      removeEventListener("scroll", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);
  return null;
}
