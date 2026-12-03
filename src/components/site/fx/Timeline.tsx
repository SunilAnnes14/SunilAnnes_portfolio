"use client";

import { useEffect, useRef } from "react";
import { MotionConfig, motion, useMotionValue, useMotionValueEvent, useScroll } from "motion/react";
import type { Job } from "@/content/portfolio";

const EASE = [0.22, 1, 0.36, 1] as const;

/** Timeline whose rail draws downward as you scroll, with each entry sliding in and its dot popping. */
export function Timeline({ items }: { items: Job[] }) {
  const ref = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.6"] });
  const rail = useMotionValue(0);
  const reduced = useRef(false);

  useEffect(() => {
    reduced.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    rail.set(reduced.current ? 1 : scrollYProgress.get());
  }, [rail, scrollYProgress]);
  useMotionValueEvent(scrollYProgress, "change", (v) => rail.set(reduced.current ? 1 : v));

  return (
    <MotionConfig reducedMotion="user">
      <ol ref={ref} className="relative space-y-5 pl-8">
        {/* faint track + the drawn rail */}
        <span aria-hidden className="absolute bottom-0 left-0 top-0 w-px bg-white/[0.08]" />
        <motion.span aria-hidden className="absolute bottom-0 left-0 top-0 w-px origin-top bg-gradient-to-b from-amber-200 via-amber-200/60 to-amber-200/10" style={{ scaleY: rail }} />
        {items.map((j) => (
          <motion.li
            key={j.company + j.period}
            className="glass-card relative rounded-2xl p-5 sm:p-6"
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: "-80px" }}
            // Swings open from the rail like a door (rotateY around the left edge).
            style={{ transformOrigin: "0% 50%" }}
            variants={{
              hidden: { opacity: 0, x: -16, rotateY: 38, transformPerspective: 900 },
              show: { opacity: 1, x: 0, rotateY: 0, transition: { duration: 0.7, ease: EASE } },
            }}
          >
            <motion.span
              aria-hidden
              className="absolute -left-[37px] top-7 h-3 w-3 rounded-full border border-white/40 bg-[radial-gradient(circle_at_35%_30%,#fff,#fde68a_45%,#a16207)] shadow-[0_0_10px_rgba(253,230,138,0.45)]"
              variants={{ hidden: { scale: 0 }, show: { scale: 1, transition: { type: "spring", stiffness: 500, damping: 18, delay: 0.15 } } }}
            />
            <p className="font-code text-[11px] uppercase tracking-[0.14em] text-white/45">{j.period}</p>
            <p className="mt-2 text-lg font-medium tracking-[-0.01em] text-white">{j.role}</p>
            <p className="text-sm text-white/55">{j.company}</p>
            <ul className="mt-3 list-disc space-y-1.5 pl-4 text-sm leading-relaxed text-white/60 marker:text-white/25">
              {j.points.map((pt) => (
                <li key={pt}>{pt}</li>
              ))}
            </ul>
          </motion.li>
        ))}
      </ol>
    </MotionConfig>
  );
}
