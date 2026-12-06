"use client";

import { motion } from "motion/react";
import type { FeaturedProject } from "@/content/projectHighlights";

const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * A flat shotgun shell lying on its side: brass head on the left, the hull printed with the project
 * name. Orange hull = live, plain ink = in progress. It shares a layoutId between the rack and the gun,
 * so moving it animates the flight with transforms only.
 */
export function ShellArt({ project, inChamber = false }: { project: FeaturedProject; inChamber?: boolean }) {
  const name = project.title;
  const long = name.length > 12;
  const gid = `hull-${project.id}`;
  const live = project.status === "live";
  // SVG attributes can't read CSS variables, so the theme colours go in style.
  const hull = live ? "#ff4f1f" : "var(--ink)";
  const print = live ? "#faf9f6" : "var(--paper)";
  return (
    <motion.div
      layoutId={`shell-${project.id}`}
      // In the gun it settles from a tilt, so the flight reads as "lift, tip, slide in".
      initial={inChamber ? { rotate: -18, y: -8 } : false}
      animate={{ rotate: 0, y: 0 }}
      transition={{ layout: { duration: 0.5, ease: EASE }, default: { duration: 0.5, ease: EASE } }}
      className="h-full w-full"
      aria-hidden
    >
      <svg viewBox="0 0 170 48" className="h-full w-full overflow-visible drop-shadow-[0_5px_6px_rgba(20,20,20,0.22)]" preserveAspectRatio="xMidYMid meet">
        <defs>
          <linearGradient id={`${gid}-brass`} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#f4d27a" />
            <stop offset="0.45" stopColor="#c99a35" />
            <stop offset="1" stopColor="#7d5a1a" />
          </linearGradient>
          <linearGradient id={`${gid}-sheen`} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#ffffff" stopOpacity="0.3" />
            <stop offset="0.4" stopColor="#ffffff" stopOpacity="0.04" />
            <stop offset="1" stopColor="#000000" stopOpacity="0.25" />
          </linearGradient>
        </defs>
        <rect x="30" y="4" width="136" height="40" rx="6" style={{ fill: hull }} />
        <rect x="30" y="4" width="136" height="40" rx="6" fill={`url(#${gid}-sheen)`} />
        {[0, 1, 2].map((i) => (
          <line key={i} x1={158 + i * 2.6} y1="9" x2={158 + i * 2.6} y2="39" stroke="#000" strokeOpacity="0.25" strokeWidth="1.2" />
        ))}
        <rect x="4" y="5" width="32" height="38" rx="3" fill={`url(#${gid}-brass)`} />
        <rect x="1" y="2" width="7" height="44" rx="2" fill={`url(#${gid}-brass)`} stroke="#6b4c14" strokeWidth="0.8" />
        <circle cx="4.5" cy="24" r="2.4" fill="#6b4c14" opacity="0.6" />
        <text
          x="97"
          y="29"
          textAnchor="middle"
          fontSize={long ? 11 : 13}
          fontWeight="900"
          letterSpacing="0.4"
          style={{ fontFamily: "var(--font-geist), sans-serif", fill: print }}
          {...(long ? { textLength: 118, lengthAdjust: "spacingAndGlyphs" } : {})}
        >
          {name.toUpperCase()}
        </text>
      </svg>
    </motion.div>
  );
}

/** The dashed outline left in the rack where a loaded shell used to lie. */
function ShellOutline() {
  return (
    <svg viewBox="0 0 170 48" className="h-full w-full" aria-hidden>
      <rect x="2" y="3" width="164" height="42" rx="6" fill="none" style={{ stroke: "var(--ink)" }} strokeOpacity="0.3" strokeDasharray="5 5" />
    </svg>
  );
}

/** A shell in the rack. Always a button, so focus stays put while its art flies to the gun. */
export function ShellButton({
  project,
  index,
  loaded,
  pulse,
  onPick,
}: {
  project: FeaturedProject;
  index: number;
  loaded: boolean;
  /** Increments once after the auto-load, so the other shells pulse a hint. */
  pulse: number;
  onPick: (id: string) => void;
}) {
  const status = project.status === "live" ? "live" : "in progress";
  return (
    <button
      type="button"
      onClick={() => onPick(project.id)}
      aria-pressed={loaded}
      aria-label={`${project.title}, ${project.label}, ${status}. ${loaded ? "Loaded; press to unload." : "Press to load."}`}
      className="group flex flex-col items-center gap-2 rounded-xl px-2 py-3 outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
    >
      <motion.div
        key={pulse}
        animate={pulse && !loaded ? { scale: [1, 1.08, 1] } : undefined}
        transition={{ duration: 0.6, delay: 0.25 + index * 0.12 }}
        className="h-11 w-full max-w-[170px]"
      >
        {/* Hover lift and tip; Tailwind's hover only applies on devices that can hover. */}
        <div className="h-full w-full transition-transform duration-200 group-hover:-translate-y-1 group-hover:-rotate-3 motion-reduce:transition-none">
          {loaded ? <ShellOutline /> : <ShellArt project={project} />}
        </div>
      </motion.div>
      <span
        className={`text-[10px] font-semibold uppercase tracking-[0.22em] transition-colors ${
          loaded ? "text-[var(--accent)]" : "text-ink/45 group-hover:text-ink"
        }`}
      >
        {loaded ? "Loaded" : project.label}
      </span>
    </button>
  );
}
