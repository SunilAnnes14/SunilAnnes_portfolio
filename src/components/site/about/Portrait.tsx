"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { motion, useMotionValue, useMotionValueEvent, useScroll } from "motion/react";
import portrait from "@/assets/sunil-portrait.webp";
import { TiltCard } from "../fx/TiltCard";
import { prefersReducedMotion } from "../fx/motionPrefs";
import { GlassLayer } from "../glass/GlassLayer";

/** How far (px) the photo drifts inside its frame while the card crosses the screen. */
const DRIFT = 22;

/** Small glass label floating over the photo; the photo bends at its rim. */
function GlassTag({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`absolute isolate rounded-2xl px-3.5 py-2.5 ${className}`}>
      <GlassLayer radius={16} bezel={14} refraction={30} blur={4} dispersion />
      {children}
    </div>
  );
}

/**
 * Sunil's photo in a liquid-glass frame: tilts toward the mouse with a moving highlight, the photo
 * drifts slightly inside the frame on scroll, and glass labels float over it. Transforms only;
 * still for reduced motion.
 */
export function Portrait({ name, location, building }: { name: string; location: string; building: string }) {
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
      <TiltCard max={5} className="isolate rounded-[30px] p-2.5">
        <GlassLayer radius={30} bezel={22} refraction={38} />
        <figure className="relative aspect-[4/5] overflow-hidden rounded-[22px] bg-[#111]">
          {/* Oversized so the scroll drift never shows an edge. */}
          <motion.div className="absolute -inset-y-8 inset-x-0" style={{ y }}>
            <Image
              src={portrait}
              alt={`${name}, smiling, in a black suit and tie`}
              fill
              priority
              sizes="(min-width: 768px) 420px, 85vw"
              placeholder="blur"
              className="object-cover object-top grayscale"
            />
          </motion.div>
          {/* Settle the bright backdrop into the dark page toward the bottom. */}
          <div aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />

          <GlassTag className="right-3 top-3">
            <p className="flex items-center gap-1.5 text-[11px] font-medium text-white/90">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-300" aria-hidden />
              Currently building
            </p>
            <p className="mt-0.5 text-[13px] font-semibold text-white">{building}</p>
          </GlassTag>

          <figcaption>
            <GlassTag className="inset-x-3 bottom-3">
              <p className="text-[15px] font-semibold tracking-[-0.01em] text-white">{name}</p>
              <p className="mt-0.5 text-xs text-white/70">{location}</p>
            </GlassTag>
          </figcaption>
        </figure>
      </TiltCard>
    </div>
  );
}
