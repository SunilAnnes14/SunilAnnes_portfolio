"use client";

import { motion, useScroll, useSpring } from "motion/react";

/** Thin reading-progress line along the bottom rim of the glass navbar (scaleX only). */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 200, damping: 30, restDelta: 0.001 });
  return (
    <motion.div
      aria-hidden
      className="absolute inset-x-8 bottom-0 h-px origin-left bg-gradient-to-r from-[#1fa3b8]/0 via-[#5a63c9] to-[#2fae8c]"
      style={{ scaleX }}
    />
  );
}
