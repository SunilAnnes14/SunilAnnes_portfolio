"use client";

import { Fragment, useCallback, useEffect, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { prefersReducedMotion } from "./motionPrefs";

/** Fired when the intro starts to lift, so the hero can play its entrance underneath. */
const INTRO_DONE_EVENT = "portfolio:intro-done";

const WORDS = [
  { text: "Hello", lang: "en", label: "English" },
  { text: "வணக்கம்", lang: "ta", label: "Tamil" },
  { text: "നമസ്കാരം", lang: "ml", label: "Malayalam" },
  { text: "Bonjour", lang: "fr", label: "French" },
  { text: "Hola", lang: "es", label: "Spanish" },
] as const;

/** How long each greeting stays, in ms. Five words plus the lift take about four seconds. */
const STEP = 600;
const EASE = [0.76, 0, 0.24, 1] as const;

/** Set once the intro has played, so moving between pages without a reload doesn't replay it. */
let introPlayed = false;

/**
 * A full orange screen that says hello in five languages (English, Tamil, Malayalam, French,
 * Spanish), one after another, then lifts away with a curved edge to show the portfolio. It is in
 * the server HTML, so the first paint is already orange. Click or press any key to skip; reduced
 * motion runs it faster. If scripts never load, a CSS fallback hides it after a few seconds.
 */
export function Intro() {
  const [show, setShow] = useState(() => !introPlayed);
  const [index, setIndex] = useState(0);

  const finish = useCallback(() => {
    if (introPlayed) return;
    introPlayed = true;
    document.documentElement.style.overflow = "";
    setShow(false);
    window.dispatchEvent(new Event(INTRO_DONE_EVENT));
  }, []);

  useEffect(() => {
    if (introPlayed) return;
    const step = prefersReducedMotion() ? 320 : STEP;
    document.documentElement.style.overflow = "hidden";
    const timers = WORDS.map((_, k) => window.setTimeout(() => setIndex(k), k * step));
    timers.push(window.setTimeout(finish, WORDS.length * step + 220));
    window.addEventListener("keydown", finish);
    return () => {
      timers.forEach(clearTimeout);
      window.removeEventListener("keydown", finish);
      document.documentElement.style.overflow = "";
    };
  }, [finish]);

  const word = WORDS[index];
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          key="intro"
          aria-hidden
          onClick={finish}
          variants={{ exit: { y: "-100%" } }}
          exit="exit"
          transition={{ duration: 0.9, ease: EASE }}
          className="intro-splash fixed inset-0 z-[100] grid cursor-pointer select-none place-items-center bg-[var(--accent)] text-white"
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={word.lang}
              lang={word.lang}
              initial={{ opacity: 0, y: 28 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -28 }}
              transition={{ duration: 0.22, ease: "easeOut" }}
              className="flex flex-col items-center px-6 text-center"
            >
              <p className="flex items-center gap-[0.25em] text-[clamp(44px,10vw,132px)] font-black leading-[1.15] tracking-[-0.03em]">
                <span aria-hidden className="inline-block h-[0.16em] w-[0.16em] rounded-full bg-white" />
                {word.text}
              </p>
              <p className="mt-3 text-[11px] font-semibold uppercase tracking-[0.32em] text-white/70">{word.label}</p>
            </motion.div>
          </AnimatePresence>

          {/* progress: one tick per greeting */}
          <div className="absolute bottom-10 left-1/2 flex -translate-x-1/2 gap-2">
            {WORDS.map((w, k) => (
              <span key={w.lang} className={`h-[3px] w-7 rounded-full transition-colors duration-300 ${k <= index ? "bg-white" : "bg-white/30"}`} />
            ))}
          </div>

          {/* curved bottom edge: it trails the lift, then flattens (transform only) */}
          <motion.span
            aria-hidden
            variants={{ exit: { scaleY: 0 } }}
            transition={{ duration: 0.9, ease: EASE }}
            className="absolute -left-[10%] top-[calc(100%-1px)] h-[12vh] w-[120%] origin-top rounded-b-[50%] bg-[var(--accent)]"
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** Remounts its children when the intro lifts, so their entrance animations play in view. */
export function AfterIntro({ children }: { children: ReactNode }) {
  const [run, setRun] = useState(0);
  useEffect(() => {
    if (introPlayed) return;
    const start = () => setRun(1);
    window.addEventListener(INTRO_DONE_EVENT, start);
    return () => window.removeEventListener(INTRO_DONE_EVENT, start);
  }, []);
  return <Fragment key={run}>{children}</Fragment>;
}
