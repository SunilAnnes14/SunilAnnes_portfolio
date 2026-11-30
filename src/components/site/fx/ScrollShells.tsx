"use client";

import { useEffect, useRef } from "react";
import { motion, useMotionValue, useMotionValueEvent, useScroll, type MotionValue } from "motion/react";

/** Where each floating shell sits in the side margins, and how it turns as the page scrolls. */
const SHELLS = [
  { side: "left", top: "18%", hull: "#b3261e", spin: 1, flip: 1, drift: 260, size: 54 },
  { side: "right", top: "34%", hull: "#4f6b8a", spin: -1, flip: -1, drift: 340, size: 46 },
  { side: "left", top: "62%", hull: "#d0583a", spin: -1, flip: 1, drift: 200, size: 40 },
  { side: "right", top: "78%", hull: "#8f1d35", spin: 1, flip: -1, drift: 300, size: 50 },
] as const;

function ShellSvg({ hull }: { hull: string }) {
  return (
    <svg viewBox="0 0 24 56" className="h-full w-full drop-shadow-[0_10px_14px_rgba(0,0,0,0.6)]" aria-hidden>
      <defs>
        <linearGradient id={`fs-${hull}`} x1="0" x2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.28" />
          <stop offset="0.45" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.4" />
        </linearGradient>
        <linearGradient id="fs-brass" x1="0" x2="1">
          <stop offset="0" stopColor="#7a5a1e" />
          <stop offset="0.45" stopColor="#e9c46a" />
          <stop offset="1" stopColor="#8a6424" />
        </linearGradient>
      </defs>
      <rect x="3" y="1" width="18" height="40" rx="3" fill={hull} />
      <rect x="3" y="1" width="18" height="40" rx="3" fill={`url(#fs-${hull})`} />
      <rect x="2" y="38" width="20" height="16" rx="1.5" fill="url(#fs-brass)" />
      <rect x="1" y="51" width="22" height="4" rx="1" fill="#a07a2c" />
    </svg>
  );
}

function FloatingShell({ shell, progress }: { shell: (typeof SHELLS)[number]; progress: MotionValue<number> }) {
  const rotate = useMotionValue(shell.spin * 18);
  const rotateY = useMotionValue(0);
  const y = useMotionValue(0);
  const reduced = useRef<boolean | null>(null);

  const apply = (v: number) => {
    // Checked lazily so a scroll event that arrives before mount effects can't skip it.
    reduced.current ??= window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced.current) return;
    rotate.set(shell.spin * (18 + v * 300));
    rotateY.set(shell.flip * v * 540);
    y.set((0.5 - v) * shell.drift);
  };
  useEffect(() => {
    reduced.current ??= window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reduced.current) {
      const v = progress.get();
      rotate.set(shell.spin * (18 + v * 300));
      rotateY.set(shell.flip * v * 540);
      y.set((0.5 - v) * shell.drift);
    }
  }, [progress, rotate, rotateY, y, shell]);
  useMotionValueEvent(progress, "change", apply);

  return (
    <motion.div
      className="absolute"
      style={{
        top: shell.top,
        [shell.side]: "2.2%",
        width: shell.size * 0.43,
        height: shell.size,
        rotate,
        rotateY,
        y,
        transformPerspective: 600,
        opacity: 0.55,
      }}
    >
      <ShellSvg hull={shell.hull} />
    </motion.div>
  );
}

/** Shotgun shells drifting in the side margins on wide screens, spinning in 3D as you scroll. */
export function ScrollShells() {
  const { scrollYProgress } = useScroll();
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-0 hidden 2xl:block">
      {SHELLS.map((s) => (
        <FloatingShell key={`${s.side}-${s.top}`} shell={s} progress={scrollYProgress} />
      ))}
    </div>
  );
}
