"use client";

import { useEffect, useRef } from "react";
import { MotionConfig, motion, useMotionValue, useMotionValueEvent, useScroll, type MotionValue } from "motion/react";
import { prefersReducedMotion } from "./motionPrefs";
import { TiltCard } from "./TiltCard";

interface Fact {
  label: string;
  text: string;
}

/** How far each card is fanned (rotateY degrees, sideways px) before folding flat. */
const FAN = [
  { rotateY: 34, x: 26 },
  { rotateY: 0, x: 0 },
  { rotateY: -34, x: -26 },
];

function FanCard({ fact, slot, fold }: { fact: Fact; slot: number; fold: MotionValue<number> }) {
  const index = slot % FAN.length;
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
      <TiltCard max={6} className="glass-card rounded-2xl transition-colors hover:border-white/15">
        <div className="p-5">
          <p className="font-code text-[11px] uppercase tracking-[0.16em] text-amber-200/80">{fact.label}</p>
          <p className="mt-2 text-[15px] leading-relaxed text-white/80">{fact.text}</p>
        </div>
      </TiltCard>
    </motion.div>
  );
}

/**
 * Three fact cards fanned out in 3D as they scroll up, folding flat into a row by the time they
 * reach the middle of the screen. Each card also tilts toward the mouse.
 */
export function FactFan({ facts, className }: { facts: Fact[]; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "center 0.6"] });
  return (
    <MotionConfig reducedMotion="user">
      <div ref={ref} className={className} style={{ transformStyle: "preserve-3d" }}>
        {facts.map((f, i) => (
          <FanCard key={f.label} fact={f} slot={i} fold={scrollYProgress} />
        ))}
      </div>
    </MotionConfig>
  );
}
