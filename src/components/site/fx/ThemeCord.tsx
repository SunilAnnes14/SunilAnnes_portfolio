"use client";

import { useRef, useSyncExternalStore } from "react";
import { animate, motion, useMotionValue, type PanInfo } from "motion/react";
import { prefersReducedMotion } from "./motionPrefs";

/** Fired after the theme changes, so every cord (and anything else) can re-read it. */
const THEME_EVENT = "portfolio:theme";
/** Resting cord length below the nav, and how far the bead can be pulled. */
const CORD = 230;
const PULL_MAX = 90;
/** Pull at least this far (px) and let go to flip the lights. */
const PULL_TRIGGER = 30;

const subscribe = (cb: () => void) => {
  window.addEventListener(THEME_EVENT, cb);
  return () => window.removeEventListener(THEME_EVENT, cb);
};
const isDark = () => document.documentElement.classList.contains("dark");

function applyTheme(dark: boolean) {
  document.documentElement.classList.toggle("dark", dark);
  try {
    localStorage.setItem("theme", dark ? "dark" : "light");
  } catch {
    // Private mode can block storage; the switch still works for this visit.
  }
  window.dispatchEvent(new Event(THEME_EVENT));
}

/**
 * A pull-cord light switch hanging from the nav on the left. Drag the orange bead down and let
 * go (or click it, or press Enter) to switch between the paper theme and dark mode: the new theme
 * spreads out as a circle from the bead. The cord stretches while pulled, snaps back with a
 * bounce and swings. The choice is remembered. Reduced motion switches instantly.
 */
export function ThemeCord() {
  const dark = useSyncExternalStore(subscribe, isDark, () => false);
  const pull = useMotionValue(0);
  const swing = useMotionValue(0);
  const bead = useRef<HTMLButtonElement>(null);
  const dragged = useRef(false);

  const swingOnce = (strength = 1) => {
    if (prefersReducedMotion()) return;
    animate(swing, [0, 9 * strength, -6 * strength, 3.5 * strength, -1.5 * strength, 0], { duration: 1.6, ease: "easeOut" });
  };

  const flip = () => {
    const next = !isDark();
    const el = bead.current;
    if (!el || prefersReducedMotion() || !("startViewTransition" in document)) {
      applyTheme(next);
      return;
    }
    // Reveal the new theme as a circle growing from the bead.
    const r = el.getBoundingClientRect();
    const x = r.left + r.width / 2;
    const y = r.top + r.height / 2;
    const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
    const transition = document.startViewTransition(() => applyTheme(next));
    transition.ready
      .then(() => {
        document.documentElement.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
          { duration: 750, easing: "cubic-bezier(0.22, 1, 0.36, 1)", pseudoElement: "::view-transition-new(root)" },
        );
      })
      .catch(() => {});
  };

  const release = () => animate(pull, 0, { type: "spring", stiffness: 520, damping: 11 });

  const onDragEnd = (_: PointerEvent, info: PanInfo) => {
    if (info.offset.y >= PULL_TRIGGER) {
      flip();
      swingOnce(1);
    }
    release();
  };

  // A click (or Enter/Space) gives the cord a short tug, then flips the lights.
  const onClick = () => {
    if (dragged.current) {
      dragged.current = false;
      return;
    }
    if (prefersReducedMotion()) {
      flip();
      return;
    }
    animate(pull, 40, { duration: 0.14, ease: "easeIn" }).then(() => {
      flip();
      swingOnce(0.8);
      release();
    });
  };

  return (
    <div className="pointer-events-none fixed left-[6px] top-[72px] z-40 sm:left-[18px]">
      {/* idle sway (CSS, off for reduced motion) around the mount point */}
      <div className="cord-sway origin-top">
        <motion.div style={{ rotate: swing }} className="flex origin-top flex-col items-center">
          {/* mount */}
          <span aria-hidden className="h-1.5 w-5 rounded-b-md bg-ink shadow-[0_1px_0_rgba(255,255,255,0.15)]" />
          {/* cord */}
          <span aria-hidden style={{ height: CORD }} className="block w-[2.5px] rounded-full bg-ink/85" />
          {/* bead */}
          <motion.button
            ref={bead}
            type="button"
            onClick={onClick}
            onPointerEnter={(e) => e.pointerType === "mouse" && swingOnce(0.35)}
            drag="y"
            dragConstraints={{ top: 0, bottom: PULL_MAX }}
            dragElastic={0.12}
            dragMomentum={false}
            onDragStart={() => (dragged.current = true)}
            onDragEnd={onDragEnd}
            // The bead moves by `pull`; the stretch segment above it fills the gap to the cord.
            style={{ y: pull }}
            aria-pressed={dark}
            aria-label={dark ? "Pull the cord to turn the lights on (light mode)" : "Pull the cord to turn the lights off (dark mode)"}
            title={dark ? "Pull for light mode" : "Pull for dark mode"}
            className="group pointer-events-auto relative -mt-px grid h-14 w-10 cursor-grab touch-none place-items-start justify-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] active:cursor-grabbing"
          >
            <motion.span aria-hidden style={{ height: pull }} className="absolute bottom-full left-1/2 w-[2.5px] -translate-x-1/2 bg-ink/85" />
            <span aria-hidden className="h-2 w-3 rounded-t-sm bg-ink" />
            <span
              aria-hidden
              className="-mt-px block h-9 w-5 rounded-full ring-1 ring-black/10 bg-[var(--accent)] transition-transform duration-150 group-active:scale-90 shadow-[inset_-2px_-3px_0_rgba(0,0,0,0.18),inset_2px_2px_0_rgba(255,255,255,0.35),0_8px_18px_rgba(255,79,31,0.45)]"
            />
            <span className="pointer-events-none absolute left-full top-3 ml-1 whitespace-nowrap rounded-full bg-ink px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--paper)] opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100">
              {dark ? "Lights on" : "Lights off"}
            </span>
          </motion.button>
        </motion.div>
      </div>
    </div>
  );
}
