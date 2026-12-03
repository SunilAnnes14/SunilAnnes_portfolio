"use client";

import type { PointerEvent, ReactNode } from "react";
import { motion, useMotionValue, useSpring } from "motion/react";
import { prefersReducedMotion } from "./motionPrefs";

const GLARE = 260; // px

/**
 * Tilts toward the mouse in 3D with a soft specular highlight that follows the pointer, like light
 * moving across glass. Set the corner rounding through `className`.
 * Mouse only; does nothing on touch or for reduced motion.
 */
export function TiltCard({ children, className = "", max = 9 }: { children: ReactNode; className?: string; max?: number }) {
  const spring = { stiffness: 220, damping: 20 };
  const rotateX = useSpring(useMotionValue(0), spring);
  const rotateY = useSpring(useMotionValue(0), spring);
  const gx = useMotionValue(0);
  const gy = useMotionValue(0);
  const glare = useSpring(useMotionValue(0), { stiffness: 200, damping: 30 });

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || prefersReducedMotion()) return;
    const r = e.currentTarget.getBoundingClientRect();
    const dx = (e.clientX - r.left) / r.width - 0.5;
    const dy = (e.clientY - r.top) / r.height - 0.5;
    rotateY.set(dx * 2 * max);
    rotateX.set(-dy * 2 * max);
    gx.set(e.clientX - r.left - GLARE / 2);
    gy.set(e.clientY - r.top - GLARE / 2);
    glare.set(1);
  };
  const onLeave = () => {
    rotateX.set(0);
    rotateY.set(0);
    glare.set(0);
  };

  return (
    <motion.div
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      style={{ rotateX, rotateY, transformPerspective: 700 }}
      className={`relative h-full overflow-hidden ${className}`}
    >
      {children}
      <motion.span
        aria-hidden
        className="pointer-events-none absolute left-0 top-0 rounded-full"
        style={{
          x: gx,
          y: gy,
          opacity: glare,
          width: GLARE,
          height: GLARE,
          background: "radial-gradient(circle, rgba(255,255,255,0.14) 0%, rgba(255,255,255,0.04) 40%, transparent 70%)",
        }}
      />
    </motion.div>
  );
}
