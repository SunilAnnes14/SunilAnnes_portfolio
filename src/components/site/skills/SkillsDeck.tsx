"use client";

import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent as ReactPointerEvent } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { RevealGroup, RevealItem } from "../fx/Reveal";
import { useMediaQuery, usePrefersReducedMotion } from "../fx/motionPrefs";

const EASE = [0.22, 1, 0.36, 1] as const;
const STACKED = "(max-width: 767px)";
const SUITS = ["♦", "♣", "♠", "♥", "◆", "●"];
const pad = (n: number) => String(n).padStart(2, "0");

interface SkillGroup {
  group: string;
  items: string[];
}

const chip = {
  hidden: { opacity: 0, y: 12, rotateX: 60, transformPerspective: 600 },
  show: { opacity: 1, y: 0, rotateX: 0, transition: { duration: 0.3, ease: EASE } },
};

export function SkillsDeck({ skills }: { skills: SkillGroup[] }) {
  const [active, setActive] = useState<number | null>(null);
  const [showAll, setShowAll] = useState(false);
  const stacked = useMediaQuery(STACKED);
  const still = usePrefersReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    if (active === null) return;
    const onPointerDown = (event: globalThis.PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setActive(null);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [active]);

  const pick = useCallback(
    (index: number) => {
      setShowAll(false);
      setActive((current) => (current === index ? null : index));
    },
    [],
  );

  const step = useCallback(
    (direction: 1 | -1) => {
      if (!skills.length) return;
      setShowAll(false);
      setActive((current) => (current === null ? (direction === 1 ? 0 : skills.length - 1) : (current + direction + skills.length) % skills.length));
    },
    [skills.length],
  );

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      step(1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      step(-1);
    } else if (event.key === "Escape") {
      if (active !== null || showAll) event.preventDefault();
      setActive(null);
      setShowAll(false);
    }
  };

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse") return;
    drag.current = { x: event.clientX, y: event.clientY };
  };

  const onPointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    const start = drag.current;
    drag.current = null;
    if (!start) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.2) step(dx < 0 ? 1 : -1);
  };

  const cardMotion = (index: number) => {
    if (stacked) {
      if (active === null) {
        return { x: 0, y: index * 10, rotate: (index - (skills.length - 1) / 2) * 3, scale: 1 - index * 0.025, opacity: 1 - index * 0.1 };
      }
      if (index === active) return { x: 0, y: -8, rotate: 0, scale: 1.03, opacity: 1 };
      const side = index < active ? -1 : 1;
      return { x: side * 16, y: 10, rotate: side * 6, scale: 0.94, opacity: 0.35 };
    }

    const offset = index - (skills.length - 1) / 2;
    if (active === null) return { x: offset * 112, y: Math.abs(offset) * 12, rotate: offset * 7, scale: 1, opacity: 1 };
    if (index === active) return { x: 0, y: -16, rotate: 0, scale: 1.07, opacity: 1 };
    return { x: (index - active) * 150, y: 34, rotate: (index - active) * 11, scale: 0.92, opacity: 0.35 };
  };

  return (
    <MotionConfig reducedMotion="user">
      <div ref={rootRef} onKeyDown={onKeyDown} className="[&_*]:outline-none">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <p className="text-[13px] text-ink/55">
            Pick a card to deal its skills.
            <span className="hidden sm:inline"> Arrow keys switch, Esc resets.</span>
            <span className="sm:hidden"> Swipe to switch.</span>
          </p>
          <button
            type="button"
            onClick={() => {
              setActive(null);
              setShowAll((value) => !value);
            }}
            aria-pressed={showAll}
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-ink/15 px-3.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-ink outline-none transition-[border-color,transform] duration-200 hover:-translate-y-0.5 hover:border-[var(--accent)] active:translate-y-0 active:scale-95 focus-visible:ring-2 focus-visible:ring-[var(--accent)] motion-reduce:transform-none"
          >
            {showAll ? "Back to deck" : "Show all"}
          </button>
        </div>

        {!showAll && (
          <div
            onPointerDown={onPointerDown}
            onPointerUp={onPointerUp}
            onPointerCancel={() => (drag.current = null)}
            className="relative h-[300px] touch-pan-y sm:h-[320px]"
            style={{ perspective: 1000 }}
          >
            {skills.map((group, index) => (
              <div
                key={group.group}
                className="pointer-events-none absolute inset-x-0 mx-auto w-[min(76vw,210px)]"
                style={{ zIndex: active === index ? 20 : active === null ? index + 1 : 1 }}
              >
                <motion.button
                  type="button"
                  onClick={() => pick(index)}
                  aria-pressed={active === index}
                  aria-label={`${pad(index + 1)} ${group.group}. ${active === index ? "Close skills." : "Deal skills."}`}
                  animate={cardMotion(index)}
                  transition={still ? { duration: 0 } : { type: "spring", stiffness: 320, damping: 28 }}
                  className="paper-card pointer-events-auto group relative flex h-[260px] w-full flex-col overflow-hidden rounded-[20px] border border-ink/15 bg-[linear-gradient(145deg,var(--card),var(--paper-2))] p-5 text-left shadow-[0_18px_40px_rgba(20,20,20,0.16)] outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--paper)] sm:h-[280px]"
                >
                  <span className="absolute right-4 top-4 font-code text-[12px] font-semibold tracking-[0.18em] text-ink/45">{pad(index + 1)}</span>
                  <span aria-hidden className="text-5xl leading-none text-[var(--accent)] transition-transform duration-500 group-hover:scale-110 motion-reduce:transition-none">
                    {SUITS[index % SUITS.length]}
                  </span>
                  <span className="mt-auto block text-[21px] font-black leading-[1.05] tracking-[-0.04em] text-ink">{group.group}</span>
                  <span className="mt-2 text-[10px] font-semibold uppercase tracking-[0.22em] text-ink/45">{group.items.length} skills</span>
                  <span aria-hidden className="pointer-events-none absolute inset-0 rounded-[20px] border border-white/20" />
                </motion.button>
              </div>
            ))}
          </div>
        )}

        <AnimatePresence mode="wait" initial={false}>
          {active !== null && !showAll && (
            <motion.div
              key={active}
              initial="hidden"
              animate="show"
              exit={{ opacity: 0, transition: { duration: 0.15 } }}
              variants={{ show: { transition: { staggerChildren: still ? 0 : 0.055 } } }}
              className="paper-card mt-6 rounded-2xl p-5 sm:p-6"
            >
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-ink/50">
                <span className="text-[var(--accent)]">{pad(active + 1)} / </span>
                {skills[active].group}
              </p>
              <motion.ul variants={{ show: { transition: { staggerChildren: still ? 0 : 0.055 } } }} className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
                {skills[active].items.map((skill) => (
                  <motion.li
                    key={skill}
                    variants={chip}
                    className="rounded-xl border border-ink/10 bg-[var(--paper)] px-3 py-2.5 text-[13px] text-ink/75"
                  >
                    {skill}
                  </motion.li>
                ))}
              </motion.ul>
            </motion.div>
          )}
        </AnimatePresence>

        {showAll && (
          <RevealGroup as="div" className="mt-2 grid gap-4 sm:grid-cols-2 lg:grid-cols-3" stagger={0.04}>
            {skills.map((group, index) => (
              <RevealItem key={group.group}>
                <div className="paper-card h-full rounded-2xl p-6">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-ink/50">
                    <span className="text-[var(--accent)]">{pad(index + 1)} / </span>
                    {group.group}
                  </p>
                  <ul className="mt-4 grid grid-cols-2 gap-2">
                    {group.items.map((skill) => (
                      <li key={skill} className="rounded-xl border border-ink/10 bg-[var(--paper)] px-3 py-2.5 text-[13px] text-ink/75">
                        {skill}
                      </li>
                    ))}
                  </ul>
                </div>
              </RevealItem>
            ))}
          </RevealGroup>
        )}

        <p className="sr-only" aria-live="polite">
          {showAll ? "Showing all skills." : active === null ? "Skills deck fanned." : `${skills[active].group}: ${skills[active].items.join(", ")}.`}
        </p>
      </div>
    </MotionConfig>
  );
}
