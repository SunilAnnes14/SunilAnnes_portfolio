"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { motion, useMotionValue, useSpring } from "motion/react";
import { hasFinePointer, prefersReducedMotion } from "./motionPrefs";

/**
 * Mouse parallax inside the nearest <section>: content drifts against the pointer by `shift` px
 * and/or tilts toward it by `tilt` degrees, so layers feel at different depths.
 * Mouse only; still on touch and for reduced motion.
 */
export function MouseDepth({ children, className, shift = 0, tilt = 0 }: { children: ReactNode; className?: string; shift?: number; tilt?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const spring = { stiffness: 80, damping: 18 };
  const x = useSpring(useMotionValue(0), spring);
  const y = useSpring(useMotionValue(0), spring);
  const rotateX = useSpring(useMotionValue(0), spring);
  const rotateY = useSpring(useMotionValue(0), spring);

  useEffect(() => {
    const host = ref.current?.closest("section");
    if (!host || prefersReducedMotion() || !hasFinePointer()) return;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const r = host.getBoundingClientRect();
      const dx = (e.clientX - r.left) / r.width - 0.5;
      const dy = (e.clientY - r.top) / r.height - 0.5;
      x.set(-dx * 2 * shift);
      y.set(-dy * 2 * shift);
      rotateY.set(dx * 2 * tilt);
      rotateX.set(-dy * 2 * tilt);
    };
    const onLeave = () => {
      x.set(0);
      y.set(0);
      rotateX.set(0);
      rotateY.set(0);
    };
    host.addEventListener("pointermove", onMove);
    host.addEventListener("pointerleave", onLeave);
    return () => {
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
    };
  }, [shift, tilt, x, y, rotateX, rotateY]);

  return (
    <motion.div ref={ref} className={className} style={{ x, y, rotateX, rotateY, transformPerspective: 1000 }}>
      {children}
    </motion.div>
  );
}
