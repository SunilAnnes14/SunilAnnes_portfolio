"use client";

import Image from "next/image";
import { useCallback, useState, type KeyboardEvent } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import type { BehindPageImage } from "@/content/behindThePages";
import { usePrefersReducedMotion } from "../fx/motionPrefs";

const EASE = [0.22, 1, 0.36, 1] as const;
const pad = (n: number) => String(n).padStart(2, "0");

function ArrowIcon({ dir }: { dir: "left" | "right" }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      {dir === "left" ? <path d="M10 3 5 8l5 5M5 8h7" /> : <path d="M6 3l5 5-5 5M11 8H4" />}
    </svg>
  );
}

export function LumoraBook({ pages, label }: { pages: BehindPageImage[]; label: string }) {
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const still = usePrefersReducedMotion();
  const page = pages[index];

  const turn = useCallback(
    (step: 1 | -1) => {
      if (!pages.length) return;
      setDirection(step);
      setIndex((value) => (value + step + pages.length) % pages.length);
    },
    [pages.length],
  );

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      turn(1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      turn(-1);
    }
  };

  const flip = still
    ? { enter: { opacity: 0 }, center: { opacity: 1 }, exit: { opacity: 0, transition: { duration: 0.12 } } }
    : {
        enter: (step: number) => ({ opacity: 0, rotateY: step * 82, x: step * 18, scale: 0.98 }),
        center: { opacity: 1, rotateY: 0, x: 0, scale: 1 },
        exit: (step: number) => ({ opacity: 0, rotateY: step * -82, x: step * -18, scale: 0.98 }),
      };

  const control =
    "inline-flex h-9 items-center gap-1.5 rounded-full border border-ink/15 px-3.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-ink outline-none transition-[border-color,transform] duration-200 hover:-translate-y-0.5 hover:border-[var(--accent)] active:translate-y-0 active:scale-95 focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--paper)] motion-reduce:transform-none";

  if (!page) return null;

  return (
    <MotionConfig reducedMotion="user">
      <div onKeyDown={onKeyDown} className="mx-auto w-full max-w-sm text-center">
        <div className="mb-4 flex items-center justify-center gap-3">
          <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[var(--accent)]">{label}</p>
          <span className="font-code text-[11px] tracking-[0.14em] text-ink/45" aria-hidden>
            {pad(index + 1)} / {pad(pages.length)}
          </span>
        </div>

        <button
          type="button"
          onClick={() => turn(1)}
          aria-label={`${page.caption}. Activate to flip to the next selected page.`}
          className="lumora-book-stage mx-auto block rounded-[24px] outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-4 focus-visible:ring-offset-[var(--paper)]"
        >
          <span className="lumora-book">
            <span aria-hidden className="lumora-book__stack" />
            <span aria-hidden className="lumora-book__spine" />
            <AnimatePresence mode="wait" initial={false} custom={direction}>
              <motion.span
                key={index}
                custom={direction}
                variants={flip}
                initial="enter"
                animate="center"
                exit="exit"
                transition={still ? { duration: 0 } : { duration: 0.52, ease: EASE }}
                className="lumora-book__cover"
              >
                <Image src={page.src} alt={page.alt} fill sizes="(min-width: 640px) 320px, 76vw" className="object-cover" priority={index === 0} />
                <span aria-hidden className="lumora-book__cover-shine" />
              </motion.span>
            </AnimatePresence>
          </span>
        </button>

        <div className="mt-6 flex items-center justify-center gap-2">
          <button type="button" onClick={() => turn(-1)} className={control} aria-label="Previous selected page">
            <ArrowIcon dir="left" />
            <span>Prev</span>
          </button>
          <button type="button" onClick={() => turn(1)} className={control} aria-label="Next selected page">
            <span>Next</span>
            <ArrowIcon dir="right" />
          </button>
        </div>
        <p className="mt-4 text-[12px] text-ink/55" aria-live="polite">
          {page.caption}
        </p>
      </div>
    </MotionConfig>
  );
}
