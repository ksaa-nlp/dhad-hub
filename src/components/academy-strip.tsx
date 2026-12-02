"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";

type Logo = { href: string; src: string; alt: string };

export function AcademyStrip({ lang, items }: { lang: string; items: Logo[] }) {
  const scroller = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    let paused = false;
    const tick = () => {
      if (!paused) {
        const max = el.scrollWidth - el.clientWidth;
        if (max > 8) {
          const rtl = getComputedStyle(el).direction === "rtl";
          el.scrollLeft += rtl ? -0.45 : 0.45;
          if (Math.abs(el.scrollLeft) >= max - 1) el.scrollLeft = 0;
        }
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    const pause = () => {
      paused = true;
    };
    const play = () => {
      paused = false;
    };
    el.addEventListener("pointerenter", pause);
    el.addEventListener("pointerleave", play);
    el.addEventListener("focusin", pause);
    el.addEventListener("focusout", play);
    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener("pointerenter", pause);
      el.removeEventListener("pointerleave", play);
      el.removeEventListener("focusin", pause);
      el.removeEventListener("focusout", play);
    };
  }, []);
  const nudge = (dir: number) => {
    const el = scroller.current;
    if (!el) return;
    const rtl = getComputedStyle(el).direction === "rtl";
    el.scrollBy({
      left: (rtl ? -1 : 1) * dir * 220,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth",
    });
  };
  const prev = lang === "ar" ? "الشعارات السابقة" : "Previous logos";
  const next = lang === "ar" ? "الشعارات التالية" : "Next logos";
  return (
    <div className="academy-rail">
      <button
        type="button"
        className="academy-arrow"
        aria-label={prev}
        onClick={() => nudge(-1)}
      >
        <Arrow />
      </button>
      <div className="academy-strip" ref={scroller}>
        {items.map((item) => (
          <Link key={item.href} href={item.href} className="academy-tile">
            <img src={item.src} alt={item.alt} width={140} height={48} />
          </Link>
        ))}
      </div>
      <button
        type="button"
        className="academy-arrow"
        aria-label={next}
        onClick={() => nudge(1)}
      >
        <Arrow flip />
      </button>
    </div>
  );
}

function Arrow({ flip = false }: { flip?: boolean }) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      style={flip ? { transform: "scaleX(-1)" } : undefined}
    >
      <path d="M14 6 8 12l6 6" />
    </svg>
  );
}
