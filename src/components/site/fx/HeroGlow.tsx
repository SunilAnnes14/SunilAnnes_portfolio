"use client";

import { useEffect, useRef } from "react";
import { motion, useMotionValue, useSpring } from "motion/react";

/**
 * Soft glow that drifts toward the mouse inside its parent (transform only).
 * Stays at its starting spot on touch devices and for reduced motion.
 * The parent needs `relative overflow-hidden`.
 */
export function CursorGlow({
  size = 640,
  start = [0.75, 0.3],
  color = "200,160,255",
  strength = 0.11,
}: {
  size?: number;
  /** Starting position as fractions of the parent's width and height. */
  start?: [number, number];
  /** RGB triplet, e.g. "252,211,77". */
  color?: string;
  strength?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const x = useSpring(useMotionValue(0), { stiffness: 60, damping: 20 });
  const y = useSpring(useMotionValue(0), { stiffness: 60, damping: 20 });
  const [sx, sy] = start;

  useEffect(() => {
    const host = ref.current?.parentElement;
    if (!host) return;
    const r0 = host.getBoundingClientRect();
    x.jump(r0.width * sx - size / 2);
    y.jump(r0.height * sy - size / 2);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const r = host.getBoundingClientRect();
      x.set(e.clientX - r.left - size / 2);
      y.set(e.clientY - r.top - size / 2);
    };
    host.addEventListener("pointermove", onMove);
    return () => host.removeEventListener("pointermove", onMove);
  }, [x, y, size, sx, sy]);

  return (
    <motion.div
      ref={ref}
      aria-hidden
      className="pointer-events-none absolute left-0 top-0 rounded-full"
      style={{
        x,
        y,
        width: size,
        height: size,
        background: `radial-gradient(circle, rgba(${color},${strength}) 0%, rgba(${color},${strength * 0.35}) 40%, transparent 70%)`,
      }}
    />
  );
}

/** The hero's warm glow, starting at the upper right. */
export function HeroGlow() {
  return <CursorGlow />;
}
