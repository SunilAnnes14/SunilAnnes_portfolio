"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { AnimatePresence, MotionConfig, motion, useInView } from "motion/react";
import type { FeaturedProject } from "@/content/projectHighlights";
import { OPEN_PROJECT_EVENT } from "../fx/events";
import { GlassLayer } from "../glass/GlassLayer";
import { MiniDemo } from "./MiniDemo";

const EASE = [0.22, 1, 0.36, 1] as const;

function StatusBadge({ status }: { status: FeaturedProject["status"] }) {
  const live = status === "live";
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-black/10 bg-black/[0.04] px-2.5 py-1 text-[11px] font-medium text-black/70">
      <span className={`h-1.5 w-1.5 rounded-full ${live ? "bg-emerald-500" : "bg-amber-500"}`} aria-hidden />
      {live ? "Live" : "In progress"}
    </span>
  );
}

const linkBtn =
  "relative isolate inline-flex h-10 items-center gap-1.5 rounded-full px-4 text-[13px] font-medium outline-none transition-[transform,color] duration-200 hover:-translate-y-0.5 active:translate-y-0 active:scale-95 focus-visible:ring-2 focus-visible:ring-[var(--accent)] motion-reduce:transform-none";

function ProjectDetail({ project, paused }: { project: FeaturedProject; paused: boolean }) {
  const live = project.href && !project.href.startsWith("/") ? project.href : null;
  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:items-center">
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status={project.status} />
          <span className="font-code text-[11px] uppercase tracking-[0.16em] text-black/45">{project.label}</span>
        </div>
        <h3 className="mt-4 text-2xl font-semibold tracking-[-0.025em] text-[#141414] sm:text-3xl">{project.title}</h3>
        <p className="mt-3 text-[15px] leading-relaxed text-black/65">{project.description}</p>

        <div className="mt-6 flex flex-wrap items-end gap-x-6 gap-y-3">
          <p className="shrink-0">
            <span className="block text-3xl font-semibold leading-none tracking-[-0.03em] text-[#141414]">{project.stat.value}</span>
            <span className="mt-1 block text-xs text-black/50">{project.stat.label}</span>
          </p>
          <motion.ul
            className="flex flex-wrap gap-1.5"
            aria-label="Tech stack"
            initial="hidden"
            animate="show"
            variants={{ show: { transition: { staggerChildren: 0.05, delayChildren: 0.1 } } }}
          >
            {project.stack.map((t) => (
              <motion.li
                key={t}
                variants={{ hidden: { opacity: 0, y: 6 }, show: { opacity: 1, y: 0 } }}
                className="rounded-full border border-black/10 bg-black/[0.03] px-2.5 py-1 text-xs text-black/70"
              >
                {t}
              </motion.li>
            ))}
          </motion.ul>
        </div>

        <div className="mt-7 flex flex-wrap gap-2">
          {live && (
            <a className={`${linkBtn} bg-[var(--accent)] text-white`} href={live} target="_blank" rel="noreferrer">
              Visit live site <span aria-hidden>↗</span>
            </a>
          )}
          {project.repo && (
            <a className={`${linkBtn} text-black/85 hover:text-[#141414]`} href={project.repo} target="_blank" rel="noreferrer">
              <GlassLayer radius="pill" bezel={10} refraction={18} />
              Source code <span aria-hidden>↗</span>
            </a>
          )}
        </div>
      </div>

      {/* The sketches are drawn for a dark screen. */}
      <div className="theme-ink rounded-[20px] bg-[#141414] p-2 shadow-[0_18px_40px_rgba(20,20,20,0.18)]">
        <MiniDemo kind={project.demo} paused={paused} label={`Animated sketch of ${project.title}`} />
      </div>
    </div>
  );
}

/**
 * Featured work: a glass tab bar picks a project (a droplet slides to the selected tab) and a
 * glass panel shows its details and a looping sketch of what it does. Arrow keys switch
 * projects; the command menu can open one by id.
 */
export function ProjectsSection({ projects, moreUrl }: { projects: FeaturedProject[]; moreUrl: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [activeId, setActiveId] = useState(projects[0]?.id ?? "");
  const [direction, setDirection] = useState<1 | -1>(1);
  const onScreen = useInView(ref, { amount: 0.05 });

  const index = Math.max(0, projects.findIndex((p) => p.id === activeId));
  const project = projects[index];

  const select = (id: string) => {
    const next = projects.findIndex((p) => p.id === id);
    if (next < 0 || next === index) return;
    setDirection(next > index ? 1 : -1);
    setActiveId(id);
  };
  const step = (dir: 1 | -1) => {
    const n = projects.length;
    setDirection(dir);
    setActiveId(projects[(index + dir + n) % n].id);
  };

  // The command menu can open a project by id (it also scrolls here).
  useEffect(() => {
    const onOpen = (e: Event) => {
      const id = (e as CustomEvent<string>).detail;
      if (projects.some((p) => p.id === id)) setActiveId(id);
    };
    window.addEventListener(OPEN_PROJECT_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_PROJECT_EVENT, onOpen);
  }, [projects]);

  const onTabKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const dir = e.key === "ArrowRight" ? 1 : -1;
    const n = projects.length;
    const next = projects[(index + dir + n) % n];
    step(dir);
    document.getElementById(`tab-${next.id}`)?.focus({ preventScroll: true });
  };

  if (!project) return null;

  return (
    <MotionConfig reducedMotion="user">
      <div ref={ref}>
        <div
          role="tablist"
          aria-label="Featured projects"
          onKeyDown={onTabKey}
          className="relative isolate grid grid-cols-2 gap-1 rounded-[22px] p-1.5 sm:inline-grid sm:auto-cols-max sm:grid-flow-col"
        >
          <GlassLayer radius={22} bezel={16} refraction={28} dispersion />
          {projects.map((p) => {
            const on = p.id === project.id;
            return (
              <button
                key={p.id}
                id={`tab-${p.id}`}
                type="button"
                role="tab"
                aria-selected={on}
                aria-controls="project-panel"
                tabIndex={on ? 0 : -1}
                data-cursor-label="View"
                onClick={() => select(p.id)}
                className={`relative rounded-2xl px-4 py-2.5 text-left text-[13px] font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-[var(--accent)] sm:text-center ${
                  on ? "text-[var(--paper)]" : "text-black/60 hover:text-[#141414]"
                }`}
              >
                {on && (
                  <motion.span
                    layoutId="project-droplet"
                    className="absolute inset-0 rounded-2xl bg-[#141414]"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    aria-hidden
                  />
                )}
                <span className="relative">{p.title}</span>
              </button>
            );
          })}
        </div>

        <div
          id="project-panel"
          role="tabpanel"
          aria-labelledby={`tab-${project.id}`}
          className="relative isolate mt-5 overflow-hidden rounded-[28px] p-5 sm:p-8"
        >
          <GlassLayer radius={28} bezel={24} refraction={40} />
          {/* Fixed minimum height so switching projects never shifts the page. */}
          <div className="relative min-h-[620px] sm:min-h-[540px] lg:min-h-[360px]">
            <AnimatePresence mode="wait" initial={false} custom={direction}>
              <motion.div
                key={project.id}
                custom={direction}
                variants={{
                  enter: (d: number) => ({ opacity: 0, x: d * 28 }),
                  center: { opacity: 1, x: 0, transition: { duration: 0.45, ease: EASE } },
                  exit: (d: number) => ({ opacity: 0, x: d * -28, transition: { duration: 0.2 } }),
                }}
                initial="enter"
                animate="center"
                exit="exit"
              >
                <ProjectDetail project={project} paused={!onScreen} />
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="mt-6 flex items-center justify-between gap-3 border-t border-black/10 pt-4">
            <p className="font-code text-xs text-black/45" aria-hidden>
              {String(index + 1).padStart(2, "0")} / {String(projects.length).padStart(2, "0")}
            </p>
            <div className="flex gap-2">
              <button type="button" onClick={() => step(-1)} aria-label="Previous project" className={`${linkBtn} w-10 justify-center px-0 text-black/80 hover:text-[#141414]`}>
                <GlassLayer radius="pill" bezel={9} refraction={16} />←
              </button>
              <button type="button" onClick={() => step(1)} aria-label="Next project" className={`${linkBtn} w-10 justify-center px-0 text-black/80 hover:text-[#141414]`}>
                <GlassLayer radius="pill" bezel={9} refraction={16} />→
              </button>
            </div>
          </div>
        </div>

        <p className="sr-only" aria-live="polite">
          {`${project.title}. ${project.status === "live" ? "Live" : "In progress"}.`}
        </p>

        <a
          href={moreUrl}
          target="_blank"
          rel="noreferrer"
          className="mt-6 inline-flex items-center gap-1.5 rounded text-sm text-black/60 underline-offset-4 outline-none transition-colors hover:text-[#141414] hover:underline focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
        >
          More projects on GitHub <span aria-hidden>↗</span>
        </a>
      </div>
    </MotionConfig>
  );
}
