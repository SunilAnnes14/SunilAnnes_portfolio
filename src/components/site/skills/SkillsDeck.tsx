"use client";

import { useCallback, useRef, useState, type KeyboardEvent, type PointerEvent as ReactPointerEvent } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { usePrefersReducedMotion } from "../fx/motionPrefs";

const EASE = [0.22, 1, 0.36, 1] as const;
const pad = (n: number) => String(n).padStart(2, "0");

interface SkillGroup {
  group: string;
  items: string[];
}

function shuffled(values: number[]) {
  const result = [...values];
  for (let index = result.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(Math.random() * (index + 1));
    [result[index], result[swap]] = [result[swap], result[index]];
  }
  return result;
}

export function SkillsDeck({ skills }: { skills: SkillGroup[] }) {
  const [deck, setDeck] = useState<number[]>(() => skills.map((_, index) => index));
  const [position, setPosition] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const still = usePrefersReducedMotion();
  const drag = useRef<{ x: number; y: number } | null>(null);
  const cardRef = useRef<HTMLButtonElement | null>(null);
  const refocus = useRef(false);

  const count = skills.length;
  const currentId = deck[position] ?? 0;
  const current = skills[currentId] ?? skills[0];

  const step = useCallback(
    (next: 1 | -1, focus = false) => {
      if (!count) return;
      if (focus) refocus.current = true;
      setDirection(next);
      setPosition((value) => (value + next + count) % count);
    },
    [count],
  );

  const shuffle = useCallback(() => {
    if (count < 2) return;
    const active = deck[position];
    const rest = shuffled(deck.filter((id) => id !== active));
    setDirection(1);
    setDeck([rest[0], ...rest.slice(1), active]);
    setPosition(0);
  }, [count, deck, position]);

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
    ? { enter: { opacity: 0 }, center: { opacity: 1 }, exit: { opacity: 0, transition: { duration: 0.12 } } }
    : {
        enter: (next: number) => ({ opacity: 0, x: next * 42, rotateY: next * -14, scale: 0.94, z: -60 }),
        center: { opacity: 1, x: 0, rotateY: 0, scale: 1, z: 0 },
        exit: (next: number) => ({ opacity: 0, x: next * -42, rotateY: next * 14, scale: 0.94, z: -60 }),
      };

  const control =
    "inline-flex h-9 items-center gap-1.5 rounded-full border border-ink/15 px-3.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-ink outline-none transition-[border-color,transform,background-color] duration-200 hover:-translate-y-0.5 hover:border-[var(--accent)] active:translate-y-0 active:scale-95 focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--paper)] motion-reduce:transform-none";

  if (!current) return null;

  return (
    <MotionConfig reducedMotion="user">
      <div onKeyDown={onKeyDown}>
        <div className="mb-5 flex flex-wrap items-center justify-center gap-2">
          <button type="button" onClick={() => step(-1)} className={control} aria-label="Previous skill card">
            â† Prev
          </button>
          <button type="button" onClick={shuffle} className={control} aria-label="Shuffle skill cards">
            Shuffle
          </button>
          <button type="button" onClick={() => step(1)} className={control} aria-label="Next skill card">
            Next â†’
          </button>
          <span className="ml-1 font-code text-[12px] tracking-[0.12em] text-ink/55" aria-hidden>
            {pad(position + 1)} / {pad(count)}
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
          className="relative mx-auto h-[430px] w-[min(92vw,560px)] touch-pan-y sm:h-[390px]"
          style={{ perspective: 1200 }}
        >
          {skills.map((group, index) => {
            if (index === currentId) return null;
            const forward = (index - currentId + count) % count;
            const backwards = count - forward;
            const depth = Math.min(forward, backwards);
            const side = forward <= backwards ? 1 : -1;
            return (
              <div
                key={group.group}
                aria-hidden
                className="paper-card pointer-events-none absolute inset-0 rounded-[24px] border border-ink/15 bg-[linear-gradient(145deg,var(--card),var(--paper-2))] p-6"
                style={{
                  zIndex: Math.max(1, count - depth),
                  transform: `translate3d(${side * depth * 10}px, ${depth * 8}px, ${-depth * 55}px) rotate(${side * depth * 2}deg) scale(${1 - depth * 0.035})`,
                  opacity: Math.max(0.25, 1 - depth * 0.16),
                }}
              >
                <p className="font-code text-[12px] tracking-[0.18em] text-[var(--accent)]">{pad(index + 1)}</p>
                <p className="mt-3 text-[22px] font-black leading-none tracking-[-0.04em] text-ink">{group.group}</p>
              </div>
            );
          })}

          <AnimatePresence mode="wait" initial={false} custom={direction}>
            <motion.button
              key={currentId}
              type="button"
              custom={direction}
              variants={cardVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={still ? { duration: 0 } : { duration: 0.34, ease: EASE }}
              onAnimationComplete={() => {
                if (!refocus.current) return;
                refocus.current = false;
                cardRef.current?.focus({ preventScroll: true });
              }}
              ref={cardRef}
              onClick={() => {
                refocus.current = true;
                shuffle();
              }}
              aria-label={`${current.group}: ${current.items.join(", ")}. Activate to shuffle the skill deck.`}
              style={{ transformOrigin: "50% 50%", transformStyle: "preserve-3d", zIndex: count + 1 }}
              className="paper-card group absolute inset-0 z-30 flex w-full flex-col overflow-hidden rounded-[24px] border border-ink/15 bg-[linear-gradient(145deg,var(--card),var(--paper-2))] p-5 text-left shadow-[0_24px_60px_rgba(0,0,0,0.22)] outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--paper)] sm:p-7"
            >
              <span className="flex items-start justify-between gap-4">
                <span className="font-code text-[12px] font-semibold tracking-[0.2em] text-[var(--accent)]">
                  {pad(position + 1)} / {pad(count)}
                </span>
                <span aria-hidden className="text-[22px] leading-none text-ink/35 transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transition-none">
                  â†—
                </span>
              </span>

              <span className="mt-5 block">
                <span className="text-[11px] font-semibold uppercase tracking-[0.24em] text-ink/45">Skill stack</span>
                <span className="mt-2 block text-[32px] font-black leading-[0.98] tracking-[-0.05em] text-ink sm:text-[38px]">{current.group}</span>
                <span className="mt-2 block text-[11px] font-semibold uppercase tracking-[0.18em] text-ink/45">
                  {current.items.length} skills Â· click to shuffle
                </span>
              </span>

              <ul className="mt-5 grid content-start grid-cols-2 gap-2 sm:grid-cols-3">
                {current.items.map((skill) => (
                  <li key={skill} className="rounded-xl border border-ink/10 bg-[var(--paper)] px-3 py-2 text-[12px] leading-tight text-ink/75 sm:text-[13px]">
                    {skill}
                  </li>
                ))}
              </ul>
            </motion.button>
          </AnimatePresence>
        </div>

        <p className="sr-only" aria-live="polite">
          {`Card ${position + 1} of ${count}: ${current.group}. ${current.items.join(", ")}.`}
        </p>
      </div>
    </MotionConfig>
  );
}
