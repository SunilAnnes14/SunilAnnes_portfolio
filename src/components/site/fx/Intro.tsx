"use client";

import { Fragment, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { prefersReducedMotion } from "./motionPrefs";

/** Fired when the intro starts to lift, so the hero can play its entrance underneath. */
const INTRO_DONE_EVENT = "portfolio:intro-done";

const WORDS = [
  { text: "Hello", lang: "en" },
  { text: "வணக்கம்", lang: "ta" },
  { text: "നമസ്കാരം", lang: "ml" },
  { text: "Bonjour", lang: "fr" },
  { text: "Hola", lang: "es" },
] as const;

/** How long each greeting stays, in ms. Five words plus the lift take under three seconds. */
const STEP = 400;
const EASE = [0.76, 0, 0.24, 1] as const;

/**
 * The opening move under the lifting screen: the page rises from below and settles, and the nav
 * drops in a beat later. Web Animations with no fill, so nothing is left transformed afterwards.
 */
function openPage() {
  if (prefersReducedMotion()) return;
  const ease = "cubic-bezier(0.22, 1, 0.36, 1)";
  document.querySelector("main")?.animate(
    [
      { transform: "translateY(22vh) scale(0.94)", opacity: 0.3 },
      { transform: "none", opacity: 1 },
    ],
    { duration: 1150, easing: ease },
  );
  document.querySelector("header")?.animate(
    [
      { transform: "translateY(-100%)", opacity: 0 },
      { transform: "none", opacity: 1 },
    ],
    { duration: 700, delay: 450, easing: ease, fill: "backwards" },
  );
}

/** Set once the intro has played, so moving between pages without a reload doesn't replay it. */
let introPlayed = false;

/**
 * A full orange screen that says hello in five languages (English, Tamil, Malayalam, French,
 * Spanish), one quick word after another, then lifts away with a curved edge to show the
 * portfolio. It is in the server HTML and the words run as CSS animations, so the sequence starts
 * on the first paint and stays smooth while scripts load. As it lifts, the page rises into place
 * under it and the nav drops in. Click or press any key to skip; reduced motion shows just
 * "Hello". If scripts never load, a CSS fallback hides it after a few seconds.
 */
export function Intro() {
  const [show, setShow] = useState(() => !introPlayed);
  const words = useRef<HTMLDivElement>(null);

  const finish = useCallback(() => {
    if (introPlayed) return;
    introPlayed = true;
    document.documentElement.style.overflow = "";
    setShow(false);
    window.dispatchEvent(new Event(INTRO_DONE_EVENT));
    openPage();
  }, []);

  useEffect(() => {
    if (introPlayed) return;
    document.documentElement.style.overflow = "hidden";
    // Lift when the CSS sequence ends, measured from when it actually started (first paint),
    // not from when this script happened to run.
    const total = WORDS.length * STEP + 120;
    const first = words.current?.firstElementChild?.getAnimations()[0];
    const started = typeof first?.startTime === "number" ? first.startTime : null;
    const now = document.timeline.currentTime;
    const elapsed = started !== null && typeof now === "number" ? now - started : 0;
    const timer = window.setTimeout(finish, Math.max(0, total - elapsed));
    window.addEventListener("keydown", finish);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("keydown", finish);
      document.documentElement.style.overflow = "";
    };
  }, [finish]);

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
          <div ref={words} className="grid place-items-center px-6 text-center">
            {WORDS.map((w, k) => (
              <p
                key={w.lang}
                lang={w.lang}
                style={{ animationDelay: `${k * STEP}ms`, animationDuration: `${STEP}ms` }}
                className={`${k === WORDS.length - 1 ? "intro-word-last" : "intro-word"} flex items-center gap-[0.25em] text-[clamp(44px,10vw,132px)] font-black leading-[1.15] tracking-[-0.03em] [grid-area:1/1]`}
              >
                <span aria-hidden className="inline-block h-[0.16em] w-[0.16em] rounded-full bg-white" />
                {w.text}
              </p>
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
