"use client";

import { motion, useScroll, useSpring } from "motion/react";

/** Thin reading-progress line along the bottom rim of the glass navbar (scaleX only). */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 200, damping: 30, restDelta: 0.001 });
  return (
    <motion.div
      aria-hidden
      className="absolute inset-x-8 bottom-0 h-px origin-left bg-gradient-to-r from-amber-200/0 via-amber-200/80 to-amber-100"
      style={{ scaleX }}
    />
  );
}
