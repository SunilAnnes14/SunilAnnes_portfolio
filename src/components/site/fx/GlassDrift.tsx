"use client";

import { useEffect, useRef } from "react";
import { motion, useMotionValue, useMotionValueEvent, useScroll, type MotionValue } from "motion/react";
import { KeycapSvg } from "../KeycapSvg";

/** Where each small glass keycap sits in the side margins, and how it turns as the page scrolls. */
const PIECES = [
  { side: "left", top: "18%", spin: 1, flip: 1, drift: 260, size: 54 },
  { side: "right", top: "34%", spin: -1, flip: -1, drift: 340, size: 46 },
  { side: "left", top: "62%", spin: -1, flip: 1, drift: 200, size: 40 },
  { side: "right", top: "78%", spin: 1, flip: -1, drift: 300, size: 50 },
] as const;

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
        width: piece.size,
        height: piece.size * 0.93,
        rotate,
        rotateY,
        y,
        transformPerspective: 600,
        opacity: 0.7,
      }}
    >
      <KeycapSvg id={`drift-${index}`} className="h-full w-full drop-shadow-[0_12px_18px_rgba(0,0,0,0.5)]" />
    </motion.div>
  );
}

/** Small crystal keycaps drifting in the side margins on wide screens, turning in 3D as you scroll. */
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
