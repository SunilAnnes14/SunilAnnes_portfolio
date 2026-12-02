"use client";

import { useEffect, useRef } from "react";
import { MotionConfig, motion, useMotionValue, useMotionValueEvent, useScroll, type MotionValue } from "motion/react";
import { prefersReducedMotion } from "./motionPrefs";
import { TiltCard } from "./TiltCard";

interface Fact {
  k: string;
  v: string;
}

/** How far each card is fanned (rotateY degrees, sideways px) before folding flat. */
const FAN = [
  { rotateY: 34, x: 26 },
  { rotateY: 0, x: 0 },
  { rotateY: -34, x: -26 },
];

function FanCard({ fact, index, fold }: { fact: Fact; index: number; fold: MotionValue<number> }) {
  const rotateY = useMotionValue(FAN[index].rotateY);
  const x = useMotionValue(FAN[index].x);
  const z = useMotionValue(index === 1 ? 0 : -40);
  const reduced = useRef<boolean | null>(null);

  const place = (f: number) => {
    reduced.current ??= prefersReducedMotion();
    // f = 1 means fully folded flat; reduced motion starts (and stays) flat.
    const k = reduced.current ? 0 : 1 - f;
    rotateY.set(FAN[index].rotateY * k);
    x.set(FAN[index].x * k);
    z.set(index === 1 ? 0 : -40 * k);
  };
  useEffect(() => {
    reduced.current ??= prefersReducedMotion();
    const k = reduced.current ? 0 : 1 - fold.get();
    rotateY.set(FAN[index].rotateY * k);
    x.set(FAN[index].x * k);
    z.set(index === 1 ? 0 : -40 * k);
  }, [fold, index, rotateY, x, z]);
  useMotionValueEvent(fold, "change", place);

  return (
    <motion.div
      style={{ rotateY, x, z, transformPerspective: 900 }}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.6, delay: 0.1 + index * 0.1, ease: [0.22, 1, 0.36, 1] }}
    >
      <TiltCard className="border border-stone-800 bg-black/30 transition-colors hover:border-amber-300/40">
        <div className="p-3">
          <p className="font-display text-lg text-amber-200">{fact.k}</p>
          <p className="mt-1 text-xs leading-snug text-stone-400">{fact.v}</p>
        </div>
      </TiltCard>
    </motion.div>
  );
}

/**
 * The Interview's three fact cards: fanned out in 3D as they scroll up, folding flat into a row
 * by the time they reach the middle of the screen. Each card also tilts toward the mouse.
 */
export function FactFan({ facts, className }: { facts: Fact[]; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "center 0.6"] });
  return (
    <MotionConfig reducedMotion="user">
      <div ref={ref} className={className} style={{ transformStyle: "preserve-3d" }}>
        {facts.map((f, i) => (
          <FanCard key={f.k} fact={f} index={i} fold={scrollYProgress} />
        ))}
      </div>
    </MotionConfig>
  );
}
