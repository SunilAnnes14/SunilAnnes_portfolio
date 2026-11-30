"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { motion, useMotionValue, useMotionValueEvent, useScroll } from "motion/react";

/** Pixels of page scroll over which the tilt plays out (matches the hero camera's push-in). */
const TILT_SCROLL = 700;

/**
 * As the page scrolls, the content tilts back in 3D, shrinks slightly and drifts down, like a
 * screen being laid onto a desk. Flat at the very top of the page. Transforms only; held flat
 * for reduced motion.
 */
export function ScrollTilt({ children, className }: { children: ReactNode; className?: string }) {
  const { scrollY } = useScroll();
  const rotateX = useMotionValue(0);
  const scale = useMotionValue(1);
  const y = useMotionValue(0);
  const reduced = useRef<boolean | null>(null);

  const apply = (px: number) => {
    // Checked lazily so a scroll event that arrives before mount effects can't skip it.
    reduced.current ??= window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced.current) return;
    const v = Math.min(1, Math.max(0, px / TILT_SCROLL));
    rotateX.set(v * 24);
    scale.set(1 - v * 0.1);
    y.set(v * 70);
  };

  useEffect(() => {
    reduced.current ??= window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced.current) return;
    const v = Math.min(1, Math.max(0, scrollY.get() / TILT_SCROLL));
    rotateX.set(v * 24);
    scale.set(1 - v * 0.1);
    y.set(v * 70);
  }, [scrollY, rotateX, scale, y]);
  useMotionValueEvent(scrollY, "change", apply);

  return (
    <div className={className}>
      <motion.div style={{ rotateX, scale, y, transformPerspective: 1200, transformOrigin: "50% 100%" }}>{children}</motion.div>
    </div>
  );
}
