export function wrapIndex(index: number, length: number) {
  if (length <= 0) return 0;
  return ((index % length) + length) % length;
}

export function nextIndex(index: number, length: number) {
  return wrapIndex(index + 1, length);
}

export function prevIndex(index: number, length: number) {
  return wrapIndex(index - 1, length);
}

/** Arrow keys follow reading direction: inline-end advances. */
export function indexFromKey(
  key: string,
  index: number,
  length: number,
  rtl: boolean,
) {
  if (key === "Home") return 0;
  if (key === "End") return Math.max(0, length - 1);
  if (key === "ArrowLeft")
    return rtl ? nextIndex(index, length) : prevIndex(index, length);
  if (key === "ArrowRight")
    return rtl ? prevIndex(index, length) : nextIndex(index, length);
  return index;
}

/** The slide follows the finger; in RTL a rightward swipe advances. */
export function swipeStep(deltaX: number, rtl: boolean, threshold: number) {
  if (Math.abs(deltaX) < threshold) return 0;
  const fingerMovedRight = deltaX > 0;
  if (rtl) return fingerMovedRight ? 1 : -1;
  return fingerMovedRight ? -1 : 1;
}

export function prefersReducedMotion() {
  return (
    typeof matchMedia === "function" &&
    matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}
