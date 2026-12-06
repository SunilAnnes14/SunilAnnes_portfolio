"use client";

import { useEffect, useRef } from "react";
import { useAnimate } from "motion/react";
import type { FeaturedProject } from "@/content/projectHighlights";
import { sfx } from "@/game/sound";
import { prefersReducedMotion } from "../fx/motionPrefs";
import { ShellArt } from "./Shell";

/** Timeline of a load, in seconds from the moment the shell is picked. */
export const PUMP_AT = 0.5; // after the shell has flown into the slot
export const FIRE_AT = 0.9;
/** When the shot reaches the project screen, which then opens from the point of impact. */
export const HIT_AT = 1.02;

/**
 * A flat, ink-drawn pump shotgun pointing right, with a loading slot and an orange pump. When a
 * shell lands in the slot it racks the pump, then fires: recoil, an orange muzzle flash, a tracer
 * that leaves the barrel toward the project screen, and a puff of smoke. Transforms and opacity
 * only; reduced motion skips the whole sequence.
 */
export function Gun({ loaded, soundOn }: { loaded: FeaturedProject | null; soundOn: boolean }) {
  const [scope, animate] = useAnimate<HTMLDivElement>();
  const soundRef = useRef(soundOn);
  useEffect(() => {
    soundRef.current = soundOn;
  }, [soundOn]);

  const loadedId = loaded?.id ?? null;

  useEffect(() => {
    const root = scope.current;
    if (!loadedId || !root || prefersReducedMotion()) return;
    const el = (name: string) => root.querySelector<HTMLElement>(`[data-${name}]`);
    const pump = el("pump");
    const gun = el("gun");
    const flash = el("flash");
    const tracer = el("tracer");
    const smoke = el("smoke");
    if (pump) animate(pump, { x: ["0%", "-55%", "0%"] }, { delay: PUMP_AT, duration: 0.32, ease: "easeInOut" });
    if (gun) animate(gun, { x: [0, -14, 4, 0], rotate: [0, -4, 0.8, 0] }, { delay: FIRE_AT, duration: 0.42, ease: "easeOut" });
    if (flash) animate(flash, { scale: [0, 1.25, 0.2], opacity: [1, 1, 0] }, { delay: FIRE_AT, duration: 0.24, ease: "easeOut" });
    if (tracer) animate(tracer, { scaleX: [0, 1, 1], x: ["0%", "0%", "60%"], opacity: [1, 1, 0] }, { delay: FIRE_AT + 0.02, duration: 0.34, ease: "easeOut" });
    if (smoke) animate(smoke, { opacity: [0, 0.7, 0], scale: [0.4, 1.8], x: [0, 28], y: [0, -18] }, { delay: FIRE_AT + 0.06, duration: 1, ease: "easeOut" });
    if (soundRef.current) {
      sfx.rack(PUMP_AT);
      sfx.blast(FIRE_AT);
    }
  }, [loadedId, animate, scope]);

  const ink = "bg-ink";
  return (
    <div ref={scope} className="paper-card relative z-10 rounded-[22px] p-5">
      <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.26em] text-ink/50">
        <span>Chamber</span>
        <span className="flex items-center gap-1.5">
          <span className={`h-2 w-2 rounded-full transition-colors ${loaded ? "bg-[var(--accent)]" : "bg-ink/20"}`} aria-hidden />
          {loaded ? "Loaded" : "Empty"}
        </span>
      </div>

      {/* The gun, drawn with positioned shapes so the slot can host the flying shell. */}
      {/* Narrower on phones, so the muzzle flash has room inside the card. */}
      <div className="relative mt-4 aspect-[16/7] w-[84%] max-w-[460px] sm:mx-auto sm:w-full">
        <div data-gun className="absolute inset-0 origin-[18%_55%]">
          {/* stock */}
          <div className={`absolute left-[1%] top-[40%] h-[30%] w-[24%] -skew-y-6 rounded-l-[40%] rounded-r-md ${ink}`} />
          {/* receiver, with a highlight line */}
          <div className={`absolute left-[21%] top-[26%] h-[48%] w-[38%] rounded-md ${ink}`}>
            <span className="absolute inset-x-[6%] top-[10%] h-px bg-white/25" />
          </div>
          {/* barrel and magazine tube */}
          <div className={`absolute left-[57%] top-[30%] h-[12%] w-[41%] rounded-r-sm ${ink}`} />
          <div className="absolute left-[57%] top-[47%] h-[9%] w-[35%] rounded-r-sm bg-[#2a2a2a]" />
          {/* orange pump */}
          <div data-pump className="absolute left-[62%] top-[42%] h-[19%] w-[20%] rounded-md bg-[var(--accent)] shadow-[0_4px_10px_rgba(255,79,31,0.35)]">
            {[20, 40, 60, 80].map((x) => (
              <span key={x} className="absolute top-[18%] h-[64%] w-px bg-black/25" style={{ left: `${x}%` }} />
            ))}
          </div>
          {/* trigger guard */}
          <div className="absolute left-[33%] top-[72%] h-[16%] w-[12%] rounded-b-full border-2 border-t-0 border-ink" />
          {/* loading slot */}
          <div className="absolute left-[24%] top-[33%] h-[34%] w-[32%] rounded-sm bg-[var(--paper-2)] p-[2%] shadow-[inset_0_2px_8px_rgba(0,0,0,0.25)]">
            {loaded ? (
              <ShellArt key={loaded.id} project={loaded} inChamber />
            ) : (
              <span className="grid h-full place-items-center text-[9px] font-semibold uppercase tracking-[0.25em] text-ink/35">slot</span>
            )}
          </div>

          {/* muzzle: flash, smoke and the tracer leave from the end of the barrel */}
          <div className="pointer-events-none absolute left-[98%] top-[36%]" aria-hidden>
            <svg data-flash viewBox="0 0 60 60" className="absolute -left-1 -top-[30px] h-[60px] w-[60px] origin-left text-[var(--accent)]" style={{ transform: "scale(0)" }}>
              <path d="M0 30 L22 22 L30 2 L36 22 L60 30 L36 38 L30 58 L22 38 Z" fill="currentColor" />
              <circle cx="14" cy="30" r="9" fill="#ffd2a8" />
            </svg>
            <span data-smoke className="absolute -top-4 left-1 h-8 w-8 rounded-full bg-ink/10 opacity-0 blur-[2px]" />
          </div>
        </div>
        {/* The tracer is outside the recoiling body so it flies straight. */}
        <span
          data-tracer
          aria-hidden
          className="pointer-events-none absolute left-[99%] top-[calc(36%-1.5px)] h-[3px] w-[22%] origin-left sm:w-[70%] rounded-full bg-gradient-to-r from-[#ffd2a8] to-[var(--accent)] opacity-0"
          style={{ transform: "scaleX(0)" }}
        />
      </div>
    </div>
  );
}
