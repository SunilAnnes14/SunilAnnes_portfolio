"use client";

import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from "react";
import { AnimatePresence, LayoutGroup, MotionConfig, motion, useInView } from "motion/react";
import type { FeaturedProject } from "@/content/projectHighlights";
import { sfx, unlockAudio } from "@/game/sound";
import { OPEN_PROJECT_EVENT } from "../fx/events";
import { prefersReducedMotion } from "../fx/motionPrefs";
import { Gun, HIT_AT } from "./Gun";
import { MiniDemo } from "./MiniDemo";
import { ShellButton } from "./Shell";

const EASE = [0.22, 1, 0.36, 1] as const;
/** How long a loaded shell takes to fly back to the rack before the next one loads. */
const EJECT_MS = 400;
const AUTO_LOAD_DELAY_MS = 500;
/** Phones and tablets: the layout stacks, so the project screen sits below the gun. */
const STACKED = "(max-width: 1023px)";
const isStacked = () => window.matchMedia(STACKED).matches;

const control =
  "inline-flex h-9 items-center gap-1.5 rounded-full border border-ink/15 px-3.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-ink outline-none transition-[border-color,transform] duration-200 hover:-translate-y-0.5 hover:border-ink active:translate-y-0 active:scale-95 focus-visible:ring-2 focus-visible:ring-[var(--accent)] disabled:opacity-35 disabled:hover:translate-y-0 disabled:hover:border-ink/15 motion-reduce:transform-none";

const linkBtn =
  "inline-flex h-10 items-center gap-1.5 rounded-full px-4 text-[13px] font-semibold outline-none transition-transform duration-200 hover:-translate-y-0.5 active:translate-y-0 active:scale-95 focus-visible:ring-2 focus-visible:ring-[var(--accent)] motion-reduce:transform-none";

/**
 * The project screen, shown once the shot lands: it takes a jolt from the hit and opens from the
 * point of impact with an orange ring, then the details print in one after another. Side by side
 * (desktop) the shot arrives from the left; stacked (phones) the gun is above, so it opens from
 * the top centre instead.
 * Mounted only after a project is loaded on the client, so reading the motion preference is safe.
 */
function Hit({ project, paused }: { project: FeaturedProject; paused: boolean }) {
  const [still] = useState(prefersReducedMotion);
  const [stacked] = useState(isStacked);
  const at = still ? 0 : HIT_AT;
  const origin = stacked ? "50% 0%" : "0% 50%";
  const live = project.href && !project.href.startsWith("/") ? project.href : null;

  return (
    <div className="flex h-full flex-col">
      {/* the visual, with a jolt from the hit */}
      <motion.div
        className="relative"
        initial={false}
        animate={still ? undefined : stacked ? { y: [0, 10, -3, 0] } : { x: [0, 10, -3, 0] }}
        transition={{ duration: 0.45, ease: "easeOut", delay: at }}
      >
        <motion.div
          className="theme-ink rounded-[20px] bg-[#141414] p-2 shadow-[0_18px_40px_rgba(20,20,20,0.18)]"
          initial={still ? { opacity: 0 } : { clipPath: `circle(0% at ${origin})` }}
          animate={still ? { opacity: 1 } : { clipPath: `circle(150% at ${origin})` }}
          transition={{ duration: still ? 0.25 : 0.75, ease: EASE, delay: at }}
        >
          <motion.div
            initial={still ? false : { scale: 1.12 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.9, ease: EASE, delay: at }}
          >
            <MiniDemo kind={project.demo} paused={paused} label={`Animated sketch of ${project.title}`} />
          </motion.div>
        </motion.div>
        {!still && (
          // impact ring where the shot lands
          <motion.span
            aria-hidden
            className={`pointer-events-none absolute h-16 w-16 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-[var(--accent)] ${
              stacked ? "left-1/2 top-0" : "left-0 top-1/2"
            }`}
            initial={{ scale: 0, opacity: 1 }}
            animate={{ scale: 3.2, opacity: 0 }}
            transition={{ duration: 0.6, ease: "easeOut", delay: at }}
          />
        )}
      </motion.div>

      {/* the details */}
      <motion.div
        className="mt-6"
        initial="hidden"
        animate="show"
        variants={{ show: { transition: { staggerChildren: 0.07, delayChildren: at + 0.25 } } }}
      >
        <motion.div variants={rise} className="flex flex-wrap items-stretch gap-2">
          <div className="paper-card inline-flex items-center gap-2 rounded-xl px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-ink/70">
            <span className={`h-1.5 w-1.5 rounded-full ${project.status === "live" ? "bg-[var(--accent)]" : "bg-ink"}`} aria-hidden />
            {project.status === "live" ? "Live" : "In progress"}
          </div>
          <div className="paper-card inline-flex items-center rounded-xl px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-ink/45">
            {project.label}
          </div>
        </motion.div>
        <motion.h3 variants={rise} className="mt-3 text-3xl font-black tracking-[-0.04em] text-ink sm:text-4xl">
          {project.title}
        </motion.h3>
        <motion.p variants={rise} className="mt-3 text-[15px] leading-relaxed text-ink/65">
          {project.description}
        </motion.p>
        <motion.div variants={rise} className="mt-5 flex flex-wrap items-end gap-x-6 gap-y-3">
          <p className="shrink-0">
            <span className="block text-4xl font-black leading-none tracking-[-0.04em] text-[var(--accent)]">{project.stat.value}</span>
            <span className="mt-1 block text-[11px] uppercase tracking-[0.16em] text-ink/50">{project.stat.label}</span>
          </p>
          <ul className="flex flex-wrap gap-2" aria-label="Tech stack">
            {project.stack.map((t) => (
              <li key={t} className="rounded-xl border border-ink/10 bg-[var(--paper)] px-3 py-2 text-xs text-ink/70">
                {t}
              </li>
            ))}
          </ul>
        </motion.div>
        <motion.div variants={rise} className="mt-6 flex flex-wrap gap-2">
          {live && (
            <a className={`${linkBtn} bg-[var(--accent)] text-white`} href={live} target="_blank" rel="noreferrer">
              Visit live site <svg aria-hidden="true" viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 11 11 5M6 5h5v5"/></svg>
            </a>
          )}
          {project.repo && (
            <a className={`${linkBtn} border border-ink/15 text-ink hover:border-ink`} href={project.repo} target="_blank" rel="noreferrer">
              Source code <svg aria-hidden="true" viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 11 11 5M6 5h5v5"/></svg>
            </a>
          )}
        </motion.div>
      </motion.div>
    </div>
  );
}

const rise = { hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE } } };

function SpeakerToggle({ on, onChange }: { on: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      type="button"
      onClick={() => {
        if (!on) unlockAudio();
        onChange(!on);
      }}
      aria-pressed={on}
      aria-label={on ? "Turn loader sounds off" : "Turn loader sounds on"}
      title={on ? "Sound on" : "Sound off"}
      className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-ink/15 text-ink/60 outline-none transition-colors hover:border-ink hover:text-ink focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
    >
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M4 9h4l5-4v14l-5-4H4z" />
        {on ? <path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11" /> : <path d="M17 9l5 6M22 9l-5 6" />}
      </svg>
    </button>
  );
}

/**
 * Featured work as a shell loader: each project is a shell in the rack. Picking one flies it into
 * the gun, which racks and fires; the shot opens the project screen with its visual and details.
 * The first project loads by itself the first time the section is half in view. Arrow keys load
 * the previous or next shell, Escape unloads; the command menu and the hero can load one by id.
 */
export function ProjectsSection({ projects, moreUrl }: { projects: FeaturedProject[]; moreUrl: string }) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const screenRef = useRef<HTMLDivElement>(null);
  const scrollTimer = useRef<number | null>(null);
  /** The shell in the gun right now. */
  const [loadedId, setLoadedId] = useState<string | null>(null);
  /** The shell being loaded or already loaded; prev/next count from it, so they stay right mid-eject. */
  const [targetId, setTargetId] = useState<string | null>(null);
  const [pulse, setPulse] = useState(0);
  const [sound, setSound] = useState(false);
  const halfInView = useInView(sectionRef, { amount: 0.4, once: true });
  const onScreen = useInView(sectionRef, { amount: 0.05 });

  const pending = useRef<number | null>(null);
  const userActed = useRef(false);
  const autoLoaded = useRef(false);

  const index = projects.findIndex((p) => p.id === loadedId);
  const loaded = index >= 0 ? projects[index] : null;
  const targetIndex = projects.findIndex((p) => p.id === targetId);

  const clearPending = () => {
    if (pending.current !== null) window.clearTimeout(pending.current);
    pending.current = null;
  };
  useEffect(() => clearPending, []);
  useEffect(() => () => window.clearTimeout(scrollTimer.current ?? undefined), []);

  /**
   * Stacked layout (phones): the project screen is below the gun, so once the shell has landed,
   * scroll just enough for the top of the screen to be in view when the shot hits.
   */
  const showScreen = useCallback(() => {
    if (!isStacked()) return;
    window.clearTimeout(scrollTimer.current ?? undefined);
    scrollTimer.current = window.setTimeout(() => {
      const el = screenRef.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const need = r.top + Math.min(r.height, 340) - window.innerHeight;
      if (need > 0) window.scrollBy({ top: need, behavior: prefersReducedMotion() ? "auto" : "smooth" });
    }, 420);
  }, []);

  /** Load a shell (or null to unload). A different loaded shell flies back to the rack first. */
  const load = useCallback(
    (id: string | null) => {
      clearPending();
      setTargetId(id);
      if (loadedId && id && id !== loadedId && !prefersReducedMotion()) {
        setLoadedId(null);
        if (sound) sfx.shellDrop();
        pending.current = window.setTimeout(() => {
          pending.current = null;
          setLoadedId(id);
        }, EJECT_MS);
        return;
      }
      if (!id && loadedId && sound) sfx.shellDrop();
      setLoadedId(id);
    },
    [loadedId, sound],
  );

  const pick = useCallback(
    (id: string | null) => {
      userActed.current = true; // cancels a pending auto-load
      load(id);
    },
    [load],
  );

  /** A pick from the rack or the Prev/Next buttons: load it, and on phones bring the screen into view. */
  const pickHere = useCallback(
    (id: string | null) => {
      pick(id);
      if (id) showScreen();
    },
    [pick, showScreen],
  );

  const step = (dir: 1 | -1) => {
    const n = projects.length;
    const next = targetIndex < 0 ? (dir === 1 ? 0 : n - 1) : (targetIndex + dir + n) % n;
    pickHere(projects[next].id);
  };

  // The command menu and the hero's project shelf can load a project by id.
  useEffect(() => {
    const onOpen = (e: Event) => {
      const id = (e as CustomEvent<string>).detail;
      if (projects.some((p) => p.id === id)) pick(id);
    };
    window.addEventListener(OPEN_PROJECT_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_PROJECT_EVENT, onOpen);
  }, [pick, projects]);

  // Load the first shell once, the first time the section is mostly in view.
  useEffect(() => {
    if (!halfInView || autoLoaded.current || userActed.current || projects.length === 0) return;
    const t = window.setTimeout(() => {
      if (userActed.current) return;
      autoLoaded.current = true;
      setLoadedId(projects[0].id);
      setTargetId(projects[0].id);
      setPulse((p) => p + 1);
    }, AUTO_LOAD_DELAY_MS);
    return () => window.clearTimeout(t);
  }, [halfInView, projects]);

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      step(1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      step(-1);
    } else if (e.key === "Escape" && (loadedId || targetId)) {
      pick(null);
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <div ref={sectionRef} onKeyDown={onKeyDown}>
        <div className="mb-6 flex items-center justify-between gap-4">
          <p className="text-[13px] text-ink/55">
            Pick a shell to load it.
            <span className="hidden sm:inline"> Arrow keys switch, Esc unloads.</span>
          </p>
          <SpeakerToggle on={sound} onChange={setSound} />
        </div>

        <LayoutGroup>
          <div className="grid gap-5 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-start">
            {/* gun and rack */}
            <div className="flex flex-col gap-5">
              <Gun loaded={loaded} soundOn={sound} />
              <div className="order-first rounded-[22px] bg-[var(--paper-2)] p-3 sm:p-4 lg:order-none">
                <div className="grid grid-cols-2 gap-1">
                  {projects.map((p, i) => (
                    <ShellButton
                      key={p.id}
                      project={p}
                      index={i}
                      loaded={p.id === loadedId}
                      pulse={p.id === projects[0].id ? 0 : pulse}
                      onPick={(id) => pickHere(id === targetId ? null : id)}
                    />
                  ))}
                </div>
                <p className="mt-2 text-center text-[10px] font-semibold uppercase tracking-[0.2em] text-ink/45">
                  <span className="text-[var(--accent)]">Orange</span> = live <span className="text-ink/25">/</span> Plain = in progress
                </p>
              </div>
              <div className="flex items-center justify-between gap-2">
                <div className="flex gap-2">
                  <button type="button" className={control} onClick={() => step(-1)} aria-label="Load the previous project">
                    <svg aria-hidden="true" viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M10 3 5 8l5 5M5 8h7"/></svg>
                    <span>Prev</span>
                  </button>
                  <button type="button" className={control} onClick={() => step(1)} aria-label="Load the next project">
                    <span>Next</span>
                    <svg aria-hidden="true" viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M6 3l5 5-5 5M11 8H4"/></svg>
                  </button>
                </div>
                <button type="button" className={control} onClick={() => pick(null)} disabled={!loadedId && !targetId} aria-label="Unload the gun">
                  Unload
                </button>
              </div>
            </div>

            {/* the project screen the shot lands on; fixed minimum height so loading never shifts the page */}
            <div ref={screenRef} className="paper-card relative min-h-[640px] rounded-[22px] p-5 sm:min-h-[600px] sm:p-6">
              <div className="mb-4 flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.26em] text-ink/50">
                <span>Project</span>
                <span>{loaded ? `${String(index + 1).padStart(2, "0")} / ${String(projects.length).padStart(2, "0")}` : "—"}</span>
              </div>
              <AnimatePresence mode="wait" initial={false}>
                {loaded ? (
                  <motion.div key={loaded.id} exit={{ opacity: 0, transition: { duration: 0.15 } }}>
                    <Hit project={loaded} paused={!onScreen} />
                  </motion.div>
                ) : (
                  <motion.div
                    key="empty"
                    className="grid min-h-[480px] place-items-center text-center"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0, transition: { duration: 0.15 } }}
                  >
                    <div>
                      <motion.p
                        className="text-4xl font-black uppercase tracking-[-0.04em] text-ink/20 sm:text-5xl"
                        animate={{ opacity: [1, 0.45, 1] }}
                        transition={{ duration: 1.8, repeat: Infinity }}
                      >
                        Chamber empty
                      </motion.p>
                      <p className="mt-3 text-[13px] text-ink/50">Pick a shell from the rack.</p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </LayoutGroup>

        <p className="sr-only" aria-live="polite">
          {loaded ? `Loaded ${loaded.title}. ${loaded.status === "live" ? "Live" : "In progress"}.` : "Chamber empty."}
        </p>

        <a
          href={moreUrl}
          target="_blank"
          rel="noreferrer"
          className="mt-8 inline-flex items-center gap-1.5 rounded text-[13px] font-semibold uppercase tracking-[0.16em] text-ink underline-offset-4 outline-none transition-colors hover:text-[var(--accent)] hover:underline focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
        >
          More projects on GitHub <svg aria-hidden="true" viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 11 11 5M6 5h5v5"/></svg>
        </a>
      </div>
    </MotionConfig>
  );
}
