"use client";

import { useEffect, useState } from "react";
import { motion, useMotionValue, useSpring } from "motion/react";
import { hasFinePointer, prefersReducedMotion } from "./motionPrefs";

const INTERACTIVE = "a, button, [role='button'], [role='option'], [data-cursor-label]";

/** Label for what's under the pointer: an explicit data-cursor-label, else a sensible default. */
function labelFor(el: Element | null): string | null {
  if (!el) return null;
  const labelled = el.closest("[data-cursor-label]");
  if (labelled) return labelled.getAttribute("data-cursor-label");
  const target = el.closest(INTERACTIVE);
  if (!target) return null;
  if (target.tagName === "A") return (target as HTMLAnchorElement).target === "_blank" ? "Open ↗" : "";
  return "";
}

/**
 * A small amber dot with a trailing ring that follows the mouse. The ring grows over anything
 * clickable and can show a short label ("Play", "Load"). The normal cursor stays visible.
 * Only on devices with a mouse, and never for reduced motion.
 */
export function CursorFollower() {
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [hover, setHover] = useState<string | null>(null);

  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const ringX = useSpring(x, { stiffness: 350, damping: 30, mass: 0.6 });
  const ringY = useSpring(y, { stiffness: 350, damping: 30, mass: 0.6 });

  useEffect(() => {
    if (!hasFinePointer() || prefersReducedMotion()) return;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      x.set(e.clientX);
      y.set(e.clientY);
      setEnabled(true);
      setVisible(true);
      setHover(labelFor(e.target as Element));
    };
    const onLeave = () => setVisible(false);
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, [x, y]);

  if (!enabled) return null;
  const active = hover !== null;

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[80]">
      {/* trailing ring */}
      <motion.div className="absolute left-0 top-0" style={{ x: ringX, y: ringY }}>
        {/* Grows with scale and fills with opacity only, so it stays cheap to animate. */}
        <div className="-translate-x-1/2 -translate-y-1/2">
          <motion.div
            className="relative h-[30px] w-[30px] rounded-full border border-amber-300/70"
            animate={{ scale: active ? (hover ? 1.95 : 1.45) : 1, opacity: visible ? 1 : 0 }}
            transition={{ type: "spring", stiffness: 400, damping: 30 }}
          >
            <motion.span
              className="absolute inset-0 rounded-full bg-amber-300/10"
              animate={{ opacity: active ? 1 : 0 }}
              transition={{ duration: 0.15 }}
            />
          </motion.div>
        </div>
        {hover && (
          <span className="absolute left-0 top-0 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap font-mono text-[9px] font-bold uppercase tracking-[0.2em] text-amber-200">
            {hover}
          </span>
        )}
      </motion.div>
      {/* dot */}
      <motion.div className="absolute left-0 top-0" style={{ x, y }}>
        <motion.div
          className="h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-amber-300"
          animate={{ opacity: visible && !hover ? 1 : 0, scale: active ? 0 : 1 }}
          transition={{ duration: 0.15 }}
        />
      </motion.div>
    </div>
  );
}
