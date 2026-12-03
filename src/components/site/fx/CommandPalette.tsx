"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore, type KeyboardEvent } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { profile } from "@/content/portfolio";
import { featuredProjects } from "@/content/projectHighlights";
import { GlassLayer } from "../glass/GlassLayer";
import { OPEN_PROJECT_EVENT } from "./events";

interface Command {
  id: string;
  group: "Go to" | "Projects" | "Actions" | "Hidden";
  label: string;
  hint?: string;
  /** Longer description, shown under the list while this command is highlighted. */
  detail?: string;
  keywords: string;
  run: () => void;
}

/** What the hidden game is, shown when its entry is highlighted. */
export const GAME_DESCRIPTION =
  "A portfolio you have to survive. Sit across the desk from the Recruiter and take turns with a shotgun loaded with live and blank shells in an unknown order. Read the odds, use seven items like the Debugger, Hotfix and Friday Deploy, and outlast it to unlock the dossier. Quick mode is one round, Full mode is three; a run takes about two minutes, with a 30-second tutorial.";

/** Words that reveal the hidden page. It never shows in the default list. */
const SECRET = /\b(interview|game|play|recruiter|secret|hidden)/;

const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const noop = () => () => {};
const isMac = () => /Mac|iPhone|iPad/.test(navigator.platform);

function scrollToId(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: reduced() ? "auto" : "smooth", block: "start" });
}

function SearchIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
      <circle cx="11" cy="11" r="6.5" />
      <path d="m16 16 4 4" />
    </svg>
  );
}

/** Glass command menu (Ctrl+K / ⌘K) for jumping around the portfolio. */
export function CommandPalette() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [cursor, setCursor] = useState(0);
  const [toast, setToast] = useState<string | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const mac = useSyncExternalStore(noop, isMac, () => false);

  const close = useCallback(() => {
    setOpen(false);
    setQuery("");
    setCursor(0);
    triggerRef.current?.focus({ preventScroll: true });
  }, []);

  const commands = useMemo<Command[]>(() => {
    const go = (id: string, label: string, keywords = ""): Command => ({
      id: `go-${id}`,
      group: "Go to",
      label,
      keywords,
      run: () => scrollToId(id),
    });
    const ext = (url: string) => window.open(url, "_blank", "noopener,noreferrer");
    return [
      go("about", "About", "bio who intro"),
      go("work", "Work", "projects highlights"),
      go("skills", "Skills", "stack tech languages"),
      go("experience", "Timeline", "education journey experience"),
      go("contact", "Contact", "email talk hire"),
      ...featuredProjects.map<Command>((p) => ({
        id: `project-${p.id}`,
        group: "Projects",
        label: p.title,
        hint: p.status === "live" ? "Live" : "In progress",
        keywords: `${p.label} ${p.stack.join(" ")}`,
        run: () => {
          scrollToId("work");
          window.dispatchEvent(new CustomEvent(OPEN_PROJECT_EVENT, { detail: p.id }));
        },
      })),
      {
        id: "copy-email",
        group: "Actions",
        label: "Copy email address",
        hint: profile.email,
        keywords: "mail contact clipboard",
        run: async () => {
          try {
            await navigator.clipboard.writeText(profile.email);
            setToast("Email copied");
          } catch {
            window.location.href = `mailto:${profile.email}`;
          }
        },
      },
      ...profile.links.map<Command>((l) => ({
        id: `link-${l.label}`,
        group: "Actions",
        label: `Open ${l.label}`,
        hint: "New tab",
        keywords: "profile social",
        run: () => ext(l.href),
      })),
      {
        id: "hire",
        group: "Actions",
        label: "Email about a role",
        hint: "Opens your mail app",
        keywords: "job internship offer recruit hire",
        run: () => {
          window.location.href = `mailto:${profile.email}?subject=${encodeURIComponent("Let's talk about a role")}`;
        },
      },
      {
        id: "interview",
        group: "Hidden",
        label: "The Interview",
        hint: "Hidden game",
        detail: GAME_DESCRIPTION,
        keywords: "interview game play recruiter secret hidden",
        run: () => router.push("/interview"),
      },
    ];
  }, [router]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const secretAsked = q.length > 0 && SECRET.test(q);
    const visible = commands.filter((c) => c.group !== "Hidden" || secretAsked);
    if (!q) return visible;
    const matches = visible.filter((c) => `${c.label} ${c.group} ${c.keywords}`.toLowerCase().includes(q));
    // Whoever goes looking for the secret finds it first.
    return secretAsked ? [...matches.filter((c) => c.group === "Hidden"), ...matches.filter((c) => c.group !== "Hidden")] : matches;
  }, [commands, query]);

  const active = Math.min(cursor, Math.max(0, results.length - 1));

  // Global shortcut: Ctrl+K / ⌘K toggles the menu.
  useEffect(() => {
    const onKey = (e: globalThis.KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 1800);
    return () => window.clearTimeout(t);
  }, [toast]);

  const runCommand = (c: Command | undefined) => {
    if (!c) return;
    close();
    // Let the dialog close before scrolling or navigating.
    window.setTimeout(c.run, 60);
  };

  const onInputKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setCursor((active + 1) % Math.max(1, results.length));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setCursor((active - 1 + results.length) % Math.max(1, results.length));
    } else if (e.key === "Enter") {
      e.preventDefault();
      runCommand(results[active]);
    } else if (e.key === "Escape") {
      e.preventDefault();
      close();
    }
  };

  const shortcut = mac ? "⌘K" : "Ctrl K";
  let lastGroup = "";

  return (
    <MotionConfig reducedMotion="user">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`Open command menu (${shortcut})`}
        aria-haspopup="dialog"
        className="relative isolate hidden h-9 items-center gap-2 rounded-full pl-3 pr-2 text-[13px] text-white/60 outline-none transition-[color,transform] duration-200 hover:-translate-y-0.5 hover:text-white active:translate-y-0 active:scale-95 focus-visible:ring-2 focus-visible:ring-amber-200/80 motion-reduce:transform-none sm:inline-flex"
      >
        <GlassLayer radius="pill" bezel={9} refraction={16} />
        <SearchIcon className="h-3.5 w-3.5" />
        <kbd className="rounded-md bg-white/[0.08] px-1.5 py-0.5 font-code text-[10px] text-white/70">{shortcut}</kbd>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            key="menu"
            className="fixed inset-0 z-[70] flex items-start justify-center bg-black/45 px-4 pt-[12vh]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onMouseDown={(e) => e.target === e.currentTarget && close()}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Command menu"
              initial={{ opacity: 0, y: -12, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.98 }}
              transition={{ type: "spring", stiffness: 420, damping: 32 }}
              className="relative isolate w-full max-w-lg overflow-hidden rounded-[22px] text-white"
            >
              <GlassLayer radius={22} bezel={22} refraction={44} blur={10} tone="dark" dispersion />
              <div className="flex items-center gap-3 border-b border-white/[0.08] px-4 py-3.5">
                <SearchIcon className="h-4 w-4 shrink-0 text-white/45" />
                <input
                  autoFocus
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setCursor(0);
                  }}
                  onKeyDown={onInputKey}
                  placeholder="Search or jump to…"
                  role="combobox"
                  aria-expanded="true"
                  aria-controls="command-results"
                  aria-activedescendant={results[active] ? `cmd-${results[active].id}` : undefined}
                  className="min-w-0 flex-1 bg-transparent text-[15px] text-white caret-amber-200 outline-none placeholder:text-white/35"
                />
                <kbd className="hidden rounded-md bg-white/[0.08] px-1.5 py-0.5 font-code text-[10px] text-white/50 sm:inline">Esc</kbd>
              </div>

              <ul id="command-results" role="listbox" className="max-h-[50vh] overflow-y-auto p-2">
                {results.length === 0 && <li className="px-3 py-8 text-center text-sm text-white/40">No results</li>}
                {results.map((c, i) => {
                  const header = c.group !== lastGroup ? c.group : null;
                  lastGroup = c.group;
                  const on = i === active;
                  return (
                    <li key={c.id} role="presentation">
                      {header && <p className="px-3 pb-1 pt-3 font-code text-[10px] uppercase tracking-[0.18em] text-white/35">{header}</p>}
                      <div
                        id={`cmd-${c.id}`}
                        role="option"
                        aria-selected={on}
                        onMouseMove={() => setCursor(i)}
                        onClick={() => runCommand(c)}
                        className="relative flex cursor-pointer items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-sm"
                      >
                        {on && (
                          <motion.span
                            layoutId="command-droplet"
                            className="absolute inset-0 rounded-xl bg-white/[0.08] shadow-[inset_0_1px_0_rgba(255,255,255,0.16),inset_0_0_0_1px_rgba(255,255,255,0.05)]"
                            transition={{ type: "spring", stiffness: 600, damping: 40 }}
                            aria-hidden
                          />
                        )}
                        <span className={`relative ${on ? "text-white" : "text-white/75"}`}>{c.label}</span>
                        {c.hint && <span className="relative truncate text-xs text-white/40">{c.hint}</span>}
                      </div>
                    </li>
                  );
                })}
              </ul>

              <AnimatePresence initial={false}>
                {results[active]?.detail && (
                  <motion.div
                    key="detail"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.2 }}
                    className="overflow-hidden border-t border-white/[0.08]"
                  >
                    <p className="px-5 py-4 text-[13px] leading-relaxed text-white/65">{results[active].detail}</p>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="flex gap-4 border-t border-white/[0.08] px-4 py-2.5 font-code text-[10px] uppercase tracking-[0.14em] text-white/35">
                <span>↑↓ Move</span>
                <span>Enter Open</span>
                <span>Esc Close</span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {toast && (
          <motion.div
            key="toast"
            role="status"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="fixed bottom-6 left-1/2 z-[71] -translate-x-1/2"
          >
            <span className="relative isolate inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm text-white">
              <GlassLayer radius="pill" bezel={10} refraction={18} tone="dark" />
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" aria-hidden />
              {toast}
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}
