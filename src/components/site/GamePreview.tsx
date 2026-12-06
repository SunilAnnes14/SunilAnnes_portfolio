"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Recruiter } from "@/components/game/Recruiter";
import { webglAvailable } from "@/game/store";

const GamePreview3D = dynamic(() => import("@/components/three/GamePreview3D"), { ssr: false });

const noop = () => () => {};
let cachedGl: boolean | null = null;
const clientMode = () => {
  cachedGl ??= webglAvailable();
  return cachedGl ? "3d" : "2d";
};
const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Live 3D view of the interview room for the game section: the camera drifts, leans toward the
 * pointer and pushes in as you scroll. The 3D scene only loads once the section first comes near
 * the screen (so it doesn't hold up the intro and first paint), and rendering pauses off screen. Without WebGL it shows the 2D
 * Recruiter instead; with reduced motion the camera holds still.
 */
export function GamePreview() {
  const ref = useRef<HTMLDivElement>(null);
  const mode = useSyncExternalStore(noop, clientMode, () => "pending");
  const still = useSyncExternalStore(noop, reducedMotion, () => false);
  const [onScreen, setOnScreen] = useState(false);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        setOnScreen(entry.isIntersecting);
        if (entry.isIntersecting) setSeen(true);
      },
      { rootMargin: "400px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} id="game-preview" className="absolute inset-0">
      {mode === "3d" && seen && <GamePreview3D still={still} active={onScreen} />}
      {mode === "2d" && (
        <div className="absolute inset-x-[16%] bottom-0 top-[8%]">
          <Recruiter />
        </div>
      )}
    </div>
  );
}
