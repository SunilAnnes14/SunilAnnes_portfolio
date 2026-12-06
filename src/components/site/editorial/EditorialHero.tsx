"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import {
  animate,
  AnimatePresence,
  MotionConfig,
  motion,
  useMotionTemplate,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import portrait from "@/assets/sunil-cutout.webp";
import type { FeaturedProject } from "@/content/projectHighlights";
import { OPEN_PROJECT_EVENT } from "../fx/events";
import { prefersReducedMotion } from "../fx/motionPrefs";
import { Arrow } from "./Arrow";

const EASE = [0.22, 1, 0.36, 1] as const;

/** Pastel "covers" for the rotating project card, one per project in turn. */
const COVERS = ["#d9d3f5", "#cfe3f3", "#f6d2bf", "#d4eadb", "#f3e1a8", "#e9cfe4"];

/**
 * The cut-out photo, in black and white until the pointer reaches it.
 *
 * Mouse: colour spreads from the cursor like ink: a lens of colour (with a thin ring) sits under
 * the pointer and two softer blobs trail behind it on slower springs, so moving smears colour
 * along the path before it catches up. Moving faster makes the splash bigger. It fades back to
 * grey when the cursor leaves. The pointer is tracked on the window, so the names drawn over the
 * photo don't block it.
 *
 * Touch: a tap sends a ripple out from the finger that floods the photo with colour; another tap
 * draws it back in to that point. A small hint shows until the first tap.
 */
function ColourPortrait({ alt }: { alt: string }) {
  const box = useRef<HTMLDivElement>(null);
  const lead = { stiffness: 260, damping: 26 };
  const x1 = useSpring(0, lead);
  const y1 = useSpring(0, lead);
  const x2 = useSpring(0, { stiffness: 90, damping: 20 });
  const y2 = useSpring(0, { stiffness: 90, damping: 20 });
  const x3 = useSpring(0, { stiffness: 40, damping: 16 });
  const y3 = useSpring(0, { stiffness: 40, damping: 16 });
  const r1 = useSpring(0, { stiffness: 120, damping: 20 });
  const r2 = useTransform(r1, (r) => r * 0.85);
  const r3 = useTransform(r1, (r) => r * 0.68);
  const mask = useMotionTemplate`radial-gradient(circle ${r1}px at ${x1}px ${y1}px, #000 62%, transparent), radial-gradient(circle ${r2}px at ${x2}px ${y2}px, #000 45%, transparent), radial-gradient(circle ${r3}px at ${x3}px ${y3}px, #000 30%, transparent)`;

  // the lens ring under the cursor (a 100px circle, scaled to the colour radius)
  const ringX = useTransform(x1, (v) => v - 50);
  const ringY = useTransform(y1, (v) => v - 50);
  const ringScale = useTransform(r1, (r) => (r * 0.66) / 50);
  const ringOpacity = useMotionValue(0);

  // the tap ripple
  const rippleX = useMotionValue(0);
  const rippleY = useMotionValue(0);
  const rippleScale = useMotionValue(0);
  const rippleOpacity = useMotionValue(0);
  const [hinted, setHinted] = useState(false);

  useEffect(() => {
    let tapped = false;
    let inside = false;
    let last: { x: number; y: number; t: number } | null = null;
    let settle = 0;
    const spot = (e: PointerEvent) => {
      const r = box.current?.getBoundingClientRect();
      if (!r) return null;
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      return { x, y, w: r.width, h: r.height, inside: x >= 0 && x <= r.width && y >= 0 && y <= r.height };
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const s = spot(e);
      if (!s) return;
      if (!s.inside) {
        if (inside) {
          inside = false;
          r1.set(0);
          animate(ringOpacity, 0, { duration: 0.25 });
        }
        last = null;
        return;
      }
      const base = s.w * 0.34;
      if (!inside) {
        // entering: start the trail where the cursor is, not where it last left
        inside = true;
        [x1, x2, x3].forEach((m) => m.jump(s.x));
        [y1, y2, y3].forEach((m) => m.jump(s.y));
        animate(ringOpacity, 1, { duration: 0.3 });
      }
      x1.set(s.x);
      y1.set(s.y);
      x2.set(s.x);
      y2.set(s.y);
      x3.set(s.x);
      y3.set(s.y);
      // faster movement makes a bigger splash, which settles back once the cursor rests
      const now = performance.now();
      const speed = last ? Math.hypot(s.x - last.x, s.y - last.y) / Math.max(8, now - last.t) : 0;
      last = { x: s.x, y: s.y, t: now };
      r1.set(base + Math.min(speed * 26, base * 0.7));
      window.clearTimeout(settle);
      settle = window.setTimeout(() => inside && r1.set(base), 140);
    };
    const onDown = (e: PointerEvent) => {
      if (e.pointerType === "mouse") return;
      const s = spot(e);
      if (!s) return;
      if (!s.inside) {
        if (tapped) {
          tapped = false;
          r1.set(0);
        }
        return;
      }
      setHinted(true);
      tapped = !tapped;
      [x1, x2, x3].forEach((m) => m.jump(s.x));
      [y1, y2, y3].forEach((m) => m.jump(s.y));
      const cover = Math.hypot(Math.max(s.x, s.w - s.x), Math.max(s.y, s.h - s.y)) / 0.62 + 10;
      animate(r1, tapped ? cover : 0, { duration: tapped ? 0.9 : 0.6, ease: EASE });
      // a ring ripples out from the finger
      rippleX.set(s.x - 50);
      rippleY.set(s.y - 50);
      rippleScale.set(0.2);
      rippleOpacity.set(0.9);
      animate(rippleScale, (cover * 1.1) / 50, { duration: 0.9, ease: EASE });
      animate(rippleOpacity, 0, { duration: 0.9, ease: "easeOut" });
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerdown", onDown);
    return () => {
      window.clearTimeout(settle);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
    };
  }, [x1, y1, x2, y2, x3, y3, r1, ringOpacity, rippleX, rippleY, rippleScale, rippleOpacity]);

  const ring = "pointer-events-none absolute left-0 top-0 h-[100px] w-[100px] rounded-full";
  return (
    <div className="relative">
      <div ref={box} className="relative [mask-image:linear-gradient(to_bottom,#000_82%,transparent)]">
        <Image src={portrait} alt={alt} priority sizes="(min-width: 1024px) 520px, 72vw" className="h-auto w-full grayscale contrast-[1.05]" />
        <motion.div aria-hidden className="absolute inset-0" style={{ maskImage: mask, WebkitMaskImage: mask }}>
          <Image src={portrait} alt="" priority sizes="(min-width: 1024px) 520px, 72vw" className="h-auto w-full saturate-[1.12]" />
        </motion.div>
        <motion.span
          aria-hidden
          className={`${ring} border-[1.5px] border-white/70 shadow-[0_0_0_1px_rgba(255,79,31,0.35),0_0_24px_rgba(255,79,31,0.25)]`}
          style={{ x: ringX, y: ringY, scale: ringScale, opacity: ringOpacity }}
        />
        <motion.span
          aria-hidden
          className={`${ring} border-2 border-[var(--accent)]`}
          style={{ x: rippleX, y: rippleY, scale: rippleScale, opacity: rippleOpacity }}
        />
      </div>
      {/* touch screens only: a hint until the first tap */}
      <motion.span
        aria-hidden
        className="pointer-events-none absolute right-[8%] top-[14%] rounded-full bg-ink px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--paper)] [@media(hover:hover)]:hidden"
        initial={{ opacity: 0, y: 6 }}
        animate={hinted ? { opacity: 0, y: -6 } : { opacity: [0, 1, 1, 0.6, 1], y: 0 }}
        transition={hinted ? { duration: 0.3 } : { duration: 3, delay: 1.2, repeat: Infinity, repeatType: "mirror" }}
      >
        Tap for colour
      </motion.span>
    </div>
  );
}

/**
 * A giant word whose letters rise into place one after another on a soft spring. With `draw`,
 * each letter arrives as an outline and then fills with colour; with `sweep`, the letters keep
 * taking turns emptying to an outline and filling again. The padded clip keeps the tall glyphs
 * whole (the line height is tighter than the letters).
 */
function BigWord({
  word,
  className,
  delay = 0,
  draw = false,
  sweep = false,
}: {
  word: string;
  className: string;
  delay?: number;
  draw?: boolean;
  sweep?: boolean;
}) {
  return (
    <span aria-hidden className={`-my-[0.12em] flex overflow-hidden py-[0.12em] ${className}`}>
      {word.split("").map((ch, i) => (
        <motion.span
          key={i}
          className={`inline-block will-change-transform ${draw ? "hero-draw" : ""} ${sweep ? "hero-sweep" : ""}`}
          style={
            draw
              ? { animationDelay: `${delay + 0.55 + i * 0.09}s` }
              : sweep
                ? { animationDelay: `${3 + i * 0.22}s` }
                : undefined
          }
          initial={{ y: "115%", rotate: 7 }}
          animate={{ y: "0%", rotate: 0 }}
          transition={{ type: "spring", stiffness: 55, damping: 14, mass: 0.9, delay: delay + i * 0.08 }}
        >
          {ch}
        </motion.span>
      ))}
    </span>
  );
}

/** A small book-like cover for a project: its name set large, the author line at the foot. */
function Cover({ project, color }: { project: FeaturedProject; color: string }) {
  return (
    <div
      className="flex h-[132px] w-[96px] flex-col justify-between rounded-[3px] p-2.5 shadow-[6px_8px_18px_rgba(20,20,20,0.18),inset_-3px_0_0_rgba(0,0,0,0.06)]"
      style={{ background: color }}
    >
      <p className="text-[13px] font-black uppercase leading-[0.95] tracking-[-0.02em] text-[#141414]">{project.title}</p>
      <div>
        <span className="mb-1.5 block h-1 w-6 rounded-full bg-[var(--accent)]" aria-hidden />
        <p className="text-[6px] font-semibold uppercase tracking-[0.18em] text-black/50">Sunil Annes</p>
      </div>
    </div>
  );
}

/** Rotating card of projects (top right on desktop). The arrow opens the current one in Work. */
function ProjectShelf({ projects }: { projects: FeaturedProject[] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const project = projects[index];

  useEffect(() => {
    if (paused || prefersReducedMotion()) return;
    const t = window.setInterval(() => setIndex((i) => (i + 1) % projects.length), 3200);
    return () => window.clearInterval(t);
  }, [paused, projects.length]);

  const open = () => {
    document.getElementById("work")?.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth" });
    window.dispatchEvent(new CustomEvent(OPEN_PROJECT_EVENT, { detail: project.id }));
  };

  return (
    <div onPointerEnter={() => setPaused(true)} onPointerLeave={() => setPaused(false)} className="w-full">
      <button
        type="button"
        onClick={open}
        aria-label={`Open ${project.title} in Work`}
        className="relative grid h-[186px] w-full place-items-center overflow-hidden rounded-[14px] bg-[var(--paper-2)] outline-none [perspective:700px] focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
      >
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div
            key={project.id}
            initial={{ y: 40, rotateY: -35, opacity: 0 }}
            animate={{ y: 0, rotateY: 0, opacity: 1 }}
            exit={{ y: -40, rotateY: 35, opacity: 0 }}
            transition={{ duration: 0.6, ease: EASE }}
          >
            <Cover project={project} color={COVERS[index % COVERS.length]} />
          </motion.div>
        </AnimatePresence>
      </button>
      <div className="mt-3 flex items-center justify-between gap-3 text-[13px]">
        <p className="shrink-0 font-semibold text-ink">{index === 0 ? "Latest project" : "Also by Sunil"}</p>
        <p className="min-w-0 truncate text-ink/55">
          {project.stack.slice(0, 3).map((s, i) => (
            <span key={s}>
              {i > 0 && <span className="text-[var(--accent)]"> / </span>}
              {s}
            </span>
          ))}
        </p>
        <button
          type="button"
          onClick={open}
          aria-label={`Open ${project.title}`}
          className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[var(--accent)] text-white outline-none transition-transform duration-200 hover:rotate-45 focus-visible:ring-2 focus-visible:ring-ink"
        >
          <Arrow className="h-3.5 w-3.5" />
        </button>
      </div>
      <p className="sr-only" aria-live="polite">{project.title}</p>
    </div>
  );
}

/** A circular stamp whose text runs around the rim and slowly turns. */
function Stamp({ text }: { text: string }) {
  return (
    <svg viewBox="0 0 100 100" className="h-[86px] w-[86px] animate-[spin_18s_linear_infinite] text-[var(--accent)] motion-reduce:animate-none" aria-hidden>
      <defs>
        <path id="stamp-ring" d="M50 50 m-36 0 a36 36 0 1 1 72 0 a36 36 0 1 1 -72 0" />
      </defs>
      <circle cx="50" cy="50" r="47" fill="none" stroke="currentColor" strokeWidth="1.2" opacity="0.7" />
      <circle cx="50" cy="50" r="25" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.5" />
      <text fontSize="10.5" fontWeight="700" letterSpacing="2.4" fill="currentColor">
        <textPath href="#stamp-ring">{text}</textPath>
      </text>
      <circle cx="50" cy="50" r="3" fill="currentColor" />
    </svg>
  );
}

/**
 * Editorial hero: the first name huge in orange (in front, always fully visible), the cut-out photo
 * standing between the two names, the surname huge in black over the photo's foot (its letters sweep to outline and back).
 * Around them: roles and the motto, a rotating shelf of projects, and a note about current work.
 * The names drift apart as the page scrolls and lean with the mouse.
 */
export function EditorialHero({
  first,
  last,
  roles,
  motto,
  location,
  availability,
  building,
  projects,
}: {
  first: string;
  last: string;
  roles: string[];
  motto: string;
  location: string;
  availability: string;
  building: string;
  projects: FeaturedProject[];
}) {
  const ref = useRef<HTMLElement>(null);
  const reduced = useRef<boolean | null>(null);

  // Scroll: the names part ways, the photo sinks a little.
  const { scrollYProgress: rawScroll } = useScroll({ target: ref, offset: ["start start", "end start"] });
  // Smoothed, so the parting follows the scroll with a little give instead of jumping with each wheel step.
  const scrollYProgress = useSpring(rawScroll, { stiffness: 90, damping: 24, restDelta: 0.0005 });
  const firstX = useTransform(scrollYProgress, [0, 1], ["0vw", "-14vw"]);
  const lastX = useTransform(scrollYProgress, [0, 1], ["0vw", "14vw"]);
  const photoY = useTransform(scrollYProgress, [0, 1], [0, 90]);

  // Mouse: a gentle lean.
  const mx = useSpring(useMotionValue(0), { stiffness: 70, damping: 18 });
  const my = useSpring(useMotionValue(0), { stiffness: 70, damping: 18 });
  const firstLeanX = useTransform(mx, (v) => v * -14);
  const lastLeanX = useTransform(mx, (v) => v * 18);
  const photoLeanX = useTransform(mx, (v) => v * 6);
  const photoLeanY = useTransform(my, (v) => v * 4);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    reduced.current ??= prefersReducedMotion();
    if (reduced.current) return;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const r = el.getBoundingClientRect();
      mx.set(((e.clientX - r.left) / r.width) * 2 - 1);
      my.set(((e.clientY - r.top) / r.height) * 2 - 1);
    };
    el.addEventListener("pointermove", onMove);
    return () => el.removeEventListener("pointermove", onMove);
  }, [mx, my]);

  return (
    <MotionConfig reducedMotion="user">
      <section
        ref={ref}
        className="relative overflow-hidden px-[4vw] pb-10 pt-28 [--fs:clamp(84px,25vw,170px)] lg:h-[calc(104px+var(--fs)*1.95+200px)] lg:p-0 lg:[--fs:clamp(120px,17.5vw,300px)]"
      >
        <h1 className="sr-only">
          {first} {last} S K, {roles.join(", ")}
        </h1>

        {/* first name */}
        <motion.div style={{ x: firstX }} className="relative z-20 lg:absolute lg:left-[3vw] lg:top-[104px]">
          <motion.div style={{ x: firstLeanX }}>
            <BigWord
              word={first.toUpperCase()}
              draw
              className="text-[length:var(--fs)] font-black leading-[0.8] tracking-[-0.065em] text-[var(--accent)]"
            />
          </motion.div>
        </motion.div>

        {/* the cut-out photo, standing between the names, with a pale disc rising behind it */}
        <motion.div
          style={{ y: photoY }}
          className="relative z-10 mx-auto mt-2 w-[min(72vw,340px)] lg:absolute lg:bottom-0 lg:left-[45.5%] lg:mt-0 lg:w-[calc(var(--fs)*1.75)] lg:max-w-[520px]"
        >
          <motion.div style={{ x: photoLeanX, y: photoLeanY }} className="relative">
            <motion.span
              aria-hidden
              className="absolute left-1/2 top-[6%] -z-10 aspect-square w-[105%] -translate-x-1/2 rounded-full bg-[var(--paper-2)]"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 45, damping: 14, delay: 0.2 }}
            />
            <motion.div
              initial={{ y: 80, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ type: "spring", stiffness: 50, damping: 15, mass: 1, delay: 0.35 }}
            >
              <ColourPortrait alt={`Portrait of ${first} ${last}`} />
            </motion.div>
          </motion.div>
        </motion.div>

        {/* surname, over the photo */}
        <motion.div
          style={{ x: lastX }}
          className="relative z-20 -mt-[calc(var(--fs)*0.55)] flex justify-end lg:absolute lg:right-[3vw] lg:top-[calc(104px+var(--fs)*0.95)] lg:mt-0"
        >
          <motion.div style={{ x: lastLeanX }}>
            <BigWord
              word={last.toUpperCase()}
              delay={0.25}
              sweep
              className="text-[length:var(--fs)] font-black leading-[0.8] tracking-[-0.065em] text-ink"
            />
          </motion.div>
        </motion.div>

        {/* roles and motto */}
        <motion.div
          className="relative z-30 mt-10 max-w-[300px] lg:absolute lg:left-[3vw] lg:top-[calc(104px+var(--fs)*1.12)] lg:mt-0"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: EASE, delay: 0.8 }}
        >
          <p className="text-[12px] font-medium uppercase leading-[2] tracking-[0.2em] text-ink">
            {roles.map((r, i) => (
              <span key={r}>
                {i > 0 && <span className="text-[var(--accent)]"> / </span>}
                {r}
              </span>
            ))}
          </p>
          <p className="mt-4 text-[26px] font-medium leading-[1.15] tracking-[-0.02em] text-ink">{motto}</p>
          <span className="mt-5 block h-[3px] w-12 bg-[var(--accent)]" aria-hidden />
          <p className="mt-5 flex items-center gap-2 text-[13px] text-ink/60">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-60 motion-reduce:hidden" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
            </span>
            {availability} · {location}
          </p>
        </motion.div>

        {/* project shelf */}
        <motion.div
          className="relative z-30 mt-12 w-full max-w-[340px] lg:absolute lg:right-[3vw] lg:top-[104px] lg:mt-0 lg:w-[22vw] lg:min-w-[300px]"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: EASE, delay: 0.95 }}
        >
          <ProjectShelf projects={projects} />
        </motion.div>

        {/* what's on the desk now */}
        <motion.div
          className="relative z-30 mt-10 w-full max-w-[400px] lg:absolute lg:right-[3vw] lg:top-[calc(104px+var(--fs)*1.85)] lg:mt-0"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: EASE, delay: 1.1 }}
        >
          <p className="inline-block rounded-full bg-[var(--paper)] px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.26em] text-ink/60">
            Currently building <span className="text-[var(--accent)]">·</span> {building}
          </p>
          <a
            href="#contact"
            className="group mt-3 flex -rotate-[1.5deg] items-center justify-between gap-4 rounded-[10px] bg-[var(--card)] py-4 pl-6 pr-4 shadow-[0_14px_34px_rgba(20,20,20,0.1),0_1px_0_rgba(0,0,0,0.04)] outline-none transition-transform duration-300 hover:rotate-0 focus-visible:ring-2 focus-visible:ring-[var(--accent)] motion-reduce:transition-none"
          >
            <span className="text-[12px] font-semibold uppercase tracking-[0.24em] text-ink">A note to recruiters</span>
            <Stamp text="OPEN TO WORK · SAY HELLO · " />
          </a>
        </motion.div>
      </section>
    </MotionConfig>
  );
}
