"use client";

import { useReducer, useRef, type KeyboardEvent, type PointerEvent as ReactPointerEvent } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { usePrefersReducedMotion } from "../fx/motionPrefs";

const EASE = [0.22, 1, 0.36, 1] as const;
const DURATION = 0.56;
const pad = (n: number) => String(n).padStart(2, "0");

interface SkillGroup {
  group: string;
  items: string[];
}

type State = { active: number; dir: 1 | -1 };

function ArrowIcon({ dir }: { dir: "left" | "right" }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      {dir === "left" ? <path d="M10 3 5 8l5 5M5 8h7" /> : <path d="M6 3l5 5-5 5M11 8H4" />}
    </svg>
  );
}

function ShuffleIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 5h2l2.2 3L8.4 5H11l2 2M2 11h2l2.2-3 2.2 3H11l2-2M11 3h2v2M11 11h2v2" />
    </svg>
  );
}

export function SkillsDeck({ skills }: { skills: SkillGroup[] }) {
  const count = skills.length;
  const [state, dispatch] = useReducer((s: State, action: { type: "step"; dir: 1 | -1 } | { type: "shuffle" } | { type: "set"; index: number; dir: 1 | -1 }): State => {
    if (count < 2) return s;
    if (action.type === "step") {
      return { active: (s.active + action.dir + count) % count, dir: action.dir };
    }
    if (action.type === "set") {
      return { active: action.index, dir: action.dir };
    }
    let next = s.active;
    if (count === 2) next = s.active === 0 ? 1 : 0;
    else {
      for (let i = 0; i < 8; i++) {
        const candidate = Math.floor(Math.random() * count);
        if (candidate !== s.active) {
          next = candidate;
          break;
        }
      }
      if (next === s.active) next = (s.active + 1) % count;
    }
    return { active: next, dir: 1 };
  }, { active: 0, dir: 1 });

  const active = ((state.active % count) + count) % count;
  const dir = state.dir;
  const current = skills[active];
  const still = usePrefersReducedMotion();
  const drag = useRef<{ x: number; y: number } | null>(null);
  const cardRef = useRef<HTMLButtonElement | null>(null);
  const refocus = useRef(false);

  const step = (nextDir: 1 | -1, focus = false) => {
    if (focus) refocus.current = true;
    dispatch({ type: "step", dir: nextDir });
  };

  const shuffle = (focus = false) => {
    if (focus) refocus.current = true;
    dispatch({ type: "shuffle" });
  };

  const onDone = () => {
    if (!refocus.current) return;
    refocus.current = false;
    cardRef.current?.focus({ preventScroll: true });
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      step(1, true);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      step(-1, true);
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

  const cardVariants = still
    ? {
        enter: { opacity: 0 },
        center: { opacity: 1, transition: { duration: 0 } },
        exit: { opacity: 0, transition: { duration: 0 } },
      }
    : {
        enter: (d: number) => ({ opacity: 0, x: d * 72, y: 24, rotate: d * 8, scale: 0.94 }),
        center: { opacity: 1, x: 0, y: 0, rotate: 0, scale: 1, transition: { duration: DURATION, ease: EASE } },
        exit: (d: number) => ({
          opacity: 0,
          x: d * 240,
          y: 56,
          rotate: d * 18,
          scale: 0.88,
          transition: { duration: DURATION, ease: EASE },
        }),
      };

  const control =
    "inline-flex h-9 items-center gap-2 rounded-full border border-ink/15 px-3.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-ink outline-none transition-[border-color,transform,background-color] duration-200 hover:-translate-y-0.5 hover:border-[var(--accent)] active:translate-y-0 active:scale-95 focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--paper)] motion-reduce:transform-none";

  if (!current) return null;

  const backCards = [1, 2, 3]
    .map((offset) => ({ offset, skill: skills[(active + offset) % count], index: (active + offset) % count }))
    .filter((item) => item.skill && item.offset < count);

  return (
    <MotionConfig reducedMotion="user">
      <div onKeyDown={onKeyDown}>
        <div className="mb-5 flex flex-wrap items-center justify-center gap-2">
          <button type="button" onClick={() => step(-1)} className={control} aria-label="Previous skill card">
            <ArrowIcon dir="left" />
            <span>Prev</span>
          </button>
          <button type="button" onClick={() => shuffle()} className={control} aria-label="Shuffle skill cards">
            <ShuffleIcon />
            <span>Shuffle</span>
          </button>
          <button type="button" onClick={() => step(1)} className={control} aria-label="Next skill card">
            <span>Next</span>
            <ArrowIcon dir="right" />
          </button>
          <span className="ml-1 font-code text-[12px] tracking-[0.12em] text-ink/55" aria-live="polite">
            {pad(active + 1)} / {pad(count)}
          </span>
        </div>

        <p className="mb-4 text-center text-[12px] text-ink/55">
          Tap the card to shuffle. <span className="hidden sm:inline">Arrow keys switch cards.</span>
          <span className="sm:hidden">Swipe to switch cards.</span>
        </p>

        <div
          onPointerDown={onPointerDown}
          onPointerUp={onPointerUp}
          onPointerCancel={() => (drag.current = null)}
          className="relative mx-auto h-[460px] w-[min(92vw,560px)] touch-pan-y select-none sm:h-[420px]"
          style={{ perspective: 1200 }}
        >
          <div className="absolute inset-x-4 inset-y-0 sm:inset-x-6">
            {backCards
              .slice()
              .reverse()
              .map(({ offset, skill, index }) => (
                <div
                  key={`${skill.group}-${index}`}
                  aria-hidden
                  className="pointer-events-none absolute inset-0 rounded-[24px] border-[1.5px] border-ink/25 bg-[linear-gradient(145deg,var(--card),var(--paper-2))] p-6"
                  style={{
                    zIndex: 10 - offset,
                    transform: `translate3d(${offset * 14}px, ${offset * 14}px, ${-offset * 28}px) rotate(${offset * 2.4}deg) scale(${1 - offset * 0.025})`,
                    opacity: 1,
                    boxShadow: `0 ${14 + offset * 8}px ${30 + offset * 10}px color-mix(in srgb, var(--ink) ${18 - offset * 2}%, transparent)`,
                    transition: still ? "none" : "transform 560ms cubic-bezier(0.22,1,0.36,1), box-shadow 560ms cubic-bezier(0.22,1,0.36,1)",
                  }}
                >
                  <p className="font-code text-[12px] tracking-[0.18em] text-[var(--accent)]">{pad(index + 1)}</p>
                  <p className="mt-3 text-[22px] font-black leading-none tracking-[-0.04em] text-ink/70">{skill.group}</p>
                </div>
              ))}

            <AnimatePresence initial={false} custom={dir} mode="popLayout">
              <motion.button
                key={active}
                ref={cardRef}
                type="button"
                custom={dir}
                variants={cardVariants}
                initial="enter"
                animate="center"
                exit="exit"
                onAnimationComplete={(definition) => {
                  if (definition === "center") onDone();
                }}
                onClick={() => shuffle(true)}
                aria-label={`${current.group}. ${current.items.length} skills. Card ${active + 1} of ${count}. Activate to shuffle.`}
                style={{ zIndex: 20, transformOrigin: "50% 85%", willChange: "transform, opacity" }}
                className="paper-card group absolute inset-0 flex w-full flex-col overflow-hidden rounded-[24px] border-[1.5px] border-ink/35 bg-[linear-gradient(145deg,var(--card),var(--paper-2))] p-5 text-left shadow-[0_24px_60px_color-mix(in_srgb,var(--ink)_20%,transparent)] outline-none transition-[border-color,box-shadow] duration-200 hover:border-[var(--accent)] hover:shadow-[0_28px_70px_color-mix(in_srgb,var(--accent)_18%,transparent)] focus-visible:border-[var(--accent)] focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--paper)] sm:p-7"
              >
                <span className="flex items-start justify-between gap-4">
                  <span className="font-code text-[12px] font-semibold tracking-[0.2em] text-[var(--accent)]">
                    {pad(active + 1)} / {pad(count)}
                  </span>
                  <span aria-hidden className="grid h-8 w-8 place-items-center rounded-full border border-ink/15 text-ink/50 transition-[transform,border-color,color] duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:border-[var(--accent)] group-hover:text-[var(--accent)] group-focus-visible:translate-x-0.5 group-focus-visible:-translate-y-0.5 group-focus-visible:border-[var(--accent)] group-focus-visible:text-[var(--accent)] motion-reduce:transition-none">
                    <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M5 11 11 5M6 5h5v5" />
                    </svg>
                  </span>
                </span>

                <span className="mt-5 block">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.24em] text-ink/45">Skill stack</span>
                  <span className="mt-2 block text-[32px] font-black leading-[0.98] tracking-[-0.05em] text-ink sm:text-[38px]">{current.group}</span>
                  <span className="mt-2 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-ink/45">
                    <span>{current.items.length} skills</span>
                    <span aria-hidden className="inline-block h-1 w-1 rounded-full bg-current" />
                    <span>click to shuffle</span>
                  </span>
                </span>

                <ul className="mt-5 grid content-start grid-cols-2 gap-2 sm:grid-cols-3">
                  {current.items.map((skill) => (
                    <li key={skill} className="rounded-xl border border-ink/20 bg-[var(--paper)] px-3 py-2 text-[12px] leading-tight text-ink/80 sm:text-[13px]">
                      {skill}
                    </li>
                  ))}
                </ul>
              </motion.button>
            </AnimatePresence>
          </div>
        </div>

        <p className="sr-only" aria-live="polite">
          {`Card ${active + 1} of ${count}: ${current.group}. ${current.items.join(", ")}.`}
        </p>
      </div>
    </MotionConfig>
  );
}
