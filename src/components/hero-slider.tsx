"use client";

import {
  Children,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import { dictionary } from "@/i18n";
import { HERO_AUTOPLAY_MS, HERO_SWIPE_THRESHOLD_PX } from "@/lib/hero-slides";
import {
  indexFromKey,
  nextIndex,
  prefersReducedMotion,
  prevIndex,
  swipeStep,
  wrapIndex,
} from "@/lib/hero-slider";

export function HeroSlider({
  lang,
  children,
}: {
  lang: string;
  children: ReactNode;
}) {
  const slides = Children.toArray(children).filter(Boolean);
  const count = slides.length;
  const d = dictionary(lang);
  const rtl = lang !== "en";
  const baseId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const pointer = useRef<{ id: number; x: number } | null>(null);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  const [drag, setDrag] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const sync = () => setReduceMotion(prefersReducedMotion());
    sync();
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  const go = useCallback(
    (to: number) => setIndex(wrapIndex(to, count)),
    [count],
  );

  useEffect(() => {
    const onVisibility = () => setHidden(document.hidden);
    onVisibility();
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  useEffect(() => {
    if (count < 2 || paused || hidden || reduceMotion) return;
    const id = window.setInterval(
      () => setIndex((current) => nextIndex(current, count)),
      HERO_AUTOPLAY_MS,
    );
    return () => window.clearInterval(id);
  }, [count, paused, hidden, reduceMotion]);

  if (count === 0) return null;

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement | null;
    if (target && /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)) return;
    const next = indexFromKey(event.key, index, count, rtl);
    if (next === index) return;
    event.preventDefault();
    go(next);
  };

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    const target = event.target as HTMLElement | null;
    if (target?.closest("a, button, input, textarea, select, label")) return;
    pointer.current = { id: event.pointerId, x: event.clientX };
    event.currentTarget.setPointerCapture(event.pointerId);
    setDrag(0);
    setDragging(true);
  };
  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!pointer.current || pointer.current.id !== event.pointerId) return;
    setDrag(event.clientX - pointer.current.x);
  };
  const endPointer = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!pointer.current || pointer.current.id !== event.pointerId) return;
    const delta = event.clientX - pointer.current.x;
    pointer.current = null;
    setDragging(false);
    setDrag(0);
    const step = swipeStep(delta, rtl, HERO_SWIPE_THRESHOLD_PX);
    if (step) go(index + step);
  };

  const offset = rtl ? index * 100 : -index * 100;
  const dragPercent = (() => {
    const width = rootRef.current?.offsetWidth || 1;
    const raw = (drag / width) * 100;
    return rtl ? raw : -raw;
  })();
  const trackStyle = {
    transform: `translateX(${offset + (dragging ? dragPercent : 0)}%)`,
    transition:
      reduceMotion || dragging
        ? "none"
        : "transform 0.45s cubic-bezier(0.22, 1, 0.36, 1)",
  };

  return (
    <div
      ref={rootRef}
      className="hero-slider"
      role="region"
      aria-roledescription={d.carousel}
      aria-label={d.carousel}
      tabIndex={0}
      onKeyDown={onKeyDown}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null))
          setPaused(false);
      }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endPointer}
      onPointerCancel={endPointer}
    >
      <div className="hero-track" style={trackStyle}>
        {slides.map((slide, i) => (
          <div
            key={i}
            className="hero-slide"
            role="group"
            aria-roledescription={d.slide}
            aria-label={d.slidePosition
              .replace("{current}", String(i + 1))
              .replace("{total}", String(count))}
            aria-hidden={i === index ? undefined : true}
            id={`${baseId}-slide-${i}`}
            inert={i !== index}
          >
            {slide}
          </div>
        ))}
      </div>
      {count > 1 && (
        <div className="wrap hero-slider-controls">
          <button
            type="button"
            className="hero-slider-arrow"
            aria-label={d.previousSlide}
            onClick={() => go(prevIndex(index, count))}
          >
            {rtl ? "→" : "←"}
          </button>
          <div className="hero-slider-dots">
            {slides.map((_, i) => (
              <button
                key={i}
                type="button"
                aria-label={`${d.goToSlide} ${i + 1}`}
                aria-current={i === index ? "true" : undefined}
                className={
                  i === index ? "hero-slider-dot is-active" : "hero-slider-dot"
                }
                onClick={() => go(i)}
              />
            ))}
          </div>
          <button
            type="button"
            className="hero-slider-arrow"
            aria-label={d.nextSlide}
            onClick={() => go(nextIndex(index, count))}
          >
            {rtl ? "←" : "→"}
          </button>
        </div>
      )}
    </div>
  );
}
