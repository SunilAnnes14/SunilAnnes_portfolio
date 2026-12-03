"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { webglAvailable } from "@/game/store";
import { OPEN_MENU_EVENT } from "./fx/events";
import { KeycapSvg } from "./KeycapSvg";

const GlassKeycap3D = dynamic(() => import("@/components/three/GlassKeycap3D"), { ssr: false });

const noop = () => () => {};
let cachedGl: boolean | null = null;
const clientMode = () => {
  cachedGl ??= webglAvailable();
  return cachedGl ? "3d" : "2d";
};
const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const isMac = () => /Mac|iPhone|iPad/.test(navigator.platform);

/**
 * The hero's crystal "sk." keycap. It leans toward the pointer, spins as the page scrolls, and,
 * being a key, can be pressed: that opens the command menu. Renders only while on screen; a flat
 * drawing stands in without WebGL.
 */
export function HeroKeycap({ label }: { label: string }) {
  const ref = useRef<HTMLButtonElement>(null);
  const mode = useSyncExternalStore(noop, clientMode, () => "pending");
  const still = useSyncExternalStore(noop, reducedMotion, () => false);
  const mac = useSyncExternalStore(noop, isMac, () => false);
  const [onScreen, setOnScreen] = useState(true);
  const [presses, setPresses] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting), { rootMargin: "100px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const press = () => {
    setPresses((n) => n + 1);
    window.setTimeout(() => window.dispatchEvent(new Event(OPEN_MENU_EVENT)), 180);
  };

  return (
    <div className="flex flex-col items-center">
      <button
        ref={ref}
        type="button"
        onClick={press}
        aria-label={`Open the command menu (${mac ? "⌘K" : "Ctrl K"})`}
        data-cursor-label="Press"
        className="relative block aspect-square w-full max-w-[520px] rounded-[40px] outline-none focus-visible:ring-2 focus-visible:ring-white/60"
      >
        {mode === "3d" && <GlassKeycap3D label={label} still={still} active={onScreen} pressSignal={presses} />}
        {mode === "2d" && <KeycapSvg id="hero" label={label} className="absolute inset-[18%] h-auto w-[64%]" />}
      </button>
      <p className="-mt-4 text-[13px] text-white/40">
        Press the key, or <kbd className="rounded-md bg-white/[0.07] px-1.5 py-0.5 font-code text-[11px] text-white/60">{mac ? "⌘K" : "Ctrl K"}</kbd>, to search
      </p>
    </div>
  );
}
