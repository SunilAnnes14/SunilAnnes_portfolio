"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { motion, useMotionValue, useMotionValueEvent, useScroll } from "motion/react";
import portrait from "@/assets/sunil-portrait.webp";
import { TiltCard } from "../fx/TiltCard";
import { prefersReducedMotion } from "../fx/motionPrefs";

/** How far (px) the photo drifts inside its frame while the card crosses the screen. */
const DRIFT = 22;

/**
 * Sunil's photo as a framed card: tilts toward the mouse (with glare), and the photo drifts
 * slightly inside the frame on scroll for depth. Transforms only; still for reduced motion.
 */
export function Portrait({ name, caption }: { name: string; caption: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useMotionValue(0);
  const reduced = useRef<boolean | null>(null);

  const place = (p: number) => {
    reduced.current ??= prefersReducedMotion();
    y.set(reduced.current ? 0 : (0.5 - p) * 2 * DRIFT);
  };
  useEffect(() => {
    reduced.current ??= prefersReducedMotion();
    y.set(reduced.current ? 0 : (0.5 - scrollYProgress.get()) * 2 * DRIFT);
  }, [scrollYProgress, y]);
  useMotionValueEvent(scrollYProgress, "change", place);

  return (
    <div ref={ref}>
      <TiltCard max={7} className="border border-stone-700/70 bg-[#0d0e10] shadow-[0_30px_80px_rgba(0,0,0,0.55)]">
        <figure className="relative aspect-[4/5] overflow-hidden">
          {/* Oversized so the scroll drift never shows an edge. */}
          <motion.div className="absolute -inset-y-8 inset-x-0" style={{ y }}>
            <Image
              src={portrait}
              alt={`${name}, smiling, in a black suit and tie`}
              fill
              sizes="(min-width: 1024px) 320px, (min-width: 640px) 280px, 70vw"
              placeholder="blur"
              className="object-cover object-top grayscale"
            />
          </motion.div>
          {/* Darken the bright background toward the bottom so it sits in the dark theme. */}
          <div aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#08090a] via-[#08090a]/10 to-transparent" />
          <div aria-hidden className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-white/5" />
          <figcaption className="absolute inset-x-0 bottom-0 p-4">
            <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-amber-300/90">{caption}</p>
            <p className="mt-1 font-display text-lg text-stone-100">{name}</p>
          </figcaption>
        </figure>
      </TiltCard>
    </div>
  );
}
