"use client";

import { useEffect, useRef } from "react";
import { motion, useMotionValue, useMotionValueEvent, useScroll, type MotionValue } from "motion/react";

/** Where each glass capsule sits in the side margins, and how it turns as the page scrolls. */
const PIECES = [
  { side: "left", top: "18%", spin: 1, flip: 1, drift: 260, size: 54 },
  { side: "right", top: "34%", spin: -1, flip: -1, drift: 340, size: 46 },
  { side: "left", top: "62%", spin: -1, flip: 1, drift: 200, size: 40 },
  { side: "right", top: "78%", spin: 1, flip: -1, drift: 300, size: 50 },
] as const;

/** A clear glass capsule: faint body, a bright rim, and a highlight streak down one side. */
function CapsuleSvg({ id }: { id: string }) {
  return (
    <svg viewBox="0 0 24 56" className="h-full w-full drop-shadow-[0_12px_18px_rgba(0,0,0,0.45)]" aria-hidden>
      <defs>
        <linearGradient id={`gd-body-${id}`} x1="0" x2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.16" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0.03" />
          <stop offset="1" stopColor="#fff" stopOpacity="0.1" />
        </linearGradient>
        <linearGradient id={`gd-rim-${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.7" />
          <stop offset="0.45" stopColor="#fff" stopOpacity="0.08" />
          <stop offset="1" stopColor="#fde68a" stopOpacity="0.45" />
        </linearGradient>
      </defs>
      <rect x="2" y="1" width="20" height="54" rx="10" fill={`url(#gd-body-${id})`} stroke={`url(#gd-rim-${id})`} strokeWidth="0.9" />
      <rect x="5.5" y="7" width="2.4" height="26" rx="1.2" fill="#fff" opacity="0.5" />
      <ellipse cx="15.5" cy="45" rx="3" ry="4.5" fill="#fde68a" opacity="0.12" />
    </svg>
  );
}

function FloatingPiece({ piece, index, progress }: { piece: (typeof PIECES)[number]; index: number; progress: MotionValue<number> }) {
  const rotate = useMotionValue(piece.spin * 18);
  const rotateY = useMotionValue(0);
  const y = useMotionValue(0);
  const reduced = useRef<boolean | null>(null);

  const apply = (v: number) => {
    // Checked lazily so a scroll event that arrives before mount effects can't skip it.
    reduced.current ??= window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced.current) return;
    rotate.set(piece.spin * (18 + v * 300));
    rotateY.set(piece.flip * v * 540);
    y.set((0.5 - v) * piece.drift);
  };
  useEffect(() => {
    reduced.current ??= window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reduced.current) {
      const v = progress.get();
      rotate.set(piece.spin * (18 + v * 300));
      rotateY.set(piece.flip * v * 540);
      y.set((0.5 - v) * piece.drift);
    }
  }, [progress, rotate, rotateY, y, piece]);
  useMotionValueEvent(progress, "change", apply);

  return (
    <motion.div
      className="absolute"
      style={{
        top: piece.top,
        [piece.side]: "2.2%",
        width: piece.size * 0.43,
        height: piece.size,
        rotate,
        rotateY,
        y,
        transformPerspective: 600,
        opacity: 0.8,
      }}
    >
      <CapsuleSvg id={String(index)} />
    </motion.div>
  );
}

/** Glass capsules drifting in the side margins on wide screens, turning in 3D as you scroll. */
export function GlassDrift() {
  const { scrollYProgress } = useScroll();
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-0 hidden 2xl:block">
      {PIECES.map((p, i) => (
        <FloatingPiece key={`${p.side}-${p.top}`} piece={p} index={i} progress={scrollYProgress} />
      ))}
    </div>
  );
}
