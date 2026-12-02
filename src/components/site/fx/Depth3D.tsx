"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { motion, useMotionValue, useMotionValueEvent, useScroll } from "motion/react";
import { prefersReducedMotion } from "./motionPrefs";

/**
 * Tilt and scale for a scroll position. p: 0 = just entering at the bottom of the screen,
 * 0.5 = centred, 1 = leaving at the top. Eased so the middle of the screen stays almost flat.
 */
function depthAt(p: number, max: number) {
  const d = Math.max(-1, Math.min(1, (0.5 - p) * 2));
  const eased = Math.sign(d) * d * d;
  return { rotateX: eased * max, scale: 1 - Math.abs(eased) * 0.04 };
}

/**
 * Scroll-linked depth: the block tips toward you while it rises from the bottom of the screen,
 * sits flat when centred, and tips away as it leaves the top. Transforms only, held flat for
 * reduced motion. `max` is the tilt in degrees at the edges of the viewport.
 */
export function Depth3D({ children, className, max = 6 }: { children: ReactNode; className?: string; max?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const rotateX = useMotionValue(0);
  const scale = useMotionValue(1);
  const reduced = useRef<boolean | null>(null);

  useEffect(() => {
    reduced.current ??= prefersReducedMotion();
    if (reduced.current) return;
    const d = depthAt(scrollYProgress.get(), max);
    rotateX.set(d.rotateX);
    scale.set(d.scale);
  }, [scrollYProgress, max, rotateX, scale]);

  useMotionValueEvent(scrollYProgress, "change", (p) => {
    reduced.current ??= prefersReducedMotion();
    if (reduced.current) return;
    const d = depthAt(p, max);
    rotateX.set(d.rotateX);
    scale.set(d.scale);
  });

  return (
    <div ref={ref} className={className}>
      <motion.div style={{ rotateX, scale, transformPerspective: 1400 }}>{children}</motion.div>
    </div>
  );
}
