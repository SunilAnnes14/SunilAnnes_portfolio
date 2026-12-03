"use client";

import { motion, useScroll, useSpring } from "motion/react";

/** Thin orange reading-progress line along the bottom of the nav (scaleX only). */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 200, damping: 30, restDelta: 0.001 });
  return <motion.div aria-hidden className="absolute inset-x-0 bottom-0 h-[2px] origin-left bg-[var(--accent)]" style={{ scaleX }} />;
}
