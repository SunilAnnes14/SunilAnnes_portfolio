"use client";

import Link from "next/link";
import { useState, type PointerEvent, type ReactNode } from "react";
import { AnimatePresence, MotionConfig, motion, useMotionValue, useSpring } from "motion/react";
import { GlassLayer } from "../glass/GlassLayer";

/** primary: warm-tinted glass for the main action. glass: clear glass for everything else. */
const VARIANT = {
  primary: "text-amber-50 hover:brightness-110",
  glass: "text-white/90 hover:text-white",
} as const;

const RIPPLE = { primary: "bg-amber-100/30", glass: "bg-white/25" } as const;

const SIZE = {
  md: "h-12 px-6 text-sm",
  sm: "h-9 px-4 text-[13px]",
} as const;

const MAX_PULL = 6; // px the button leans toward the cursor
const MAX_TILT = 10; // degrees of 3D tilt toward the cursor

const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

interface Ripple {
  id: number;
  x: number;
  y: number;
  size: number;
}

/**
 * Liquid-glass call-to-action link: tilts in 3D and leans toward the cursor (mouse only), sweeps a
 * highlight across the glass on hover, sends a ripple out from where it's clicked, and presses
 * down. With `arrow`, a → slides on hover. Reduced motion keeps only colour changes and fades.
 */
export function FxButton({
  href,
  children,
  variant = "glass",
  size = "md",
  external = false,
  uppercase = false,
  arrow = false,
  className = "",
}: {
  href: string;
  children: ReactNode;
  variant?: keyof typeof VARIANT;
  size?: keyof typeof SIZE;
  external?: boolean;
  /** Small-caps style label. Off by default; email addresses must keep their case. */
  uppercase?: boolean;
  /** Adds a trailing arrow that slides on hover. */
  arrow?: boolean;
  className?: string;
}) {
  const spring = { stiffness: 260, damping: 18 };
  const x = useSpring(useMotionValue(0), spring);
  const y = useSpring(useMotionValue(0), spring);
  const rotateX = useSpring(useMotionValue(0), spring);
  const rotateY = useSpring(useMotionValue(0), spring);
  const [ripples, setRipples] = useState<Ripple[]>([]);

  const onMove = (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType !== "mouse" || reduced()) return;
    const r = e.currentTarget.getBoundingClientRect();
    const dx = (e.clientX - r.left) / r.width - 0.5;
    const dy = (e.clientY - r.top) / r.height - 0.5;
    x.set(dx * 2 * MAX_PULL);
    y.set(dy * 2 * MAX_PULL);
    rotateY.set(dx * 2 * MAX_TILT);
    rotateX.set(-dy * 2 * MAX_TILT);
  };
  const onLeave = () => {
    x.set(0);
    y.set(0);
    rotateX.set(0);
    rotateY.set(0);
  };
  const onDown = (e: PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const size = Math.max(r.width, r.height) * 2.4;
    setRipples((list) => [...list, { id: e.timeStamp, x: e.clientX - r.left, y: e.clientY - r.top, size }]);
  };

  const cls = `group relative isolate inline-flex items-center justify-center overflow-hidden rounded-full font-medium ${uppercase ? "uppercase tracking-[0.14em]" : "tracking-[-0.005em]"} outline-none transition-[color,filter] duration-300 focus-visible:ring-2 focus-visible:ring-amber-200/80 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0a0c] ${VARIANT[variant]} ${SIZE[size]} ${className}`;

  const inner = (
    <>
      <GlassLayer radius="pill" bezel={size === "sm" ? 9 : 12} refraction={size === "sm" ? 18 : 26} tone={variant === "primary" ? "accent" : "clear"} />
      {/* highlight sweeping across the glass */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 -translate-x-full skew-x-[-20deg] bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-[400%] motion-reduce:hidden"
      />
      {/* click ripples */}
      <AnimatePresence>
        {ripples.map((rp) => (
          <motion.span
            key={rp.id}
            aria-hidden
            className={`pointer-events-none absolute rounded-full ${RIPPLE[variant]}`}
            style={{ left: rp.x - rp.size / 2, top: rp.y - rp.size / 2, width: rp.size, height: rp.size }}
            initial={{ scale: 0, opacity: 0.9 }}
            animate={{ scale: 1, opacity: 0 }}
            transition={{ duration: 0.65, ease: "easeOut" }}
            onAnimationComplete={() => setRipples((list) => list.filter((r) => r.id !== rp.id))}
          />
        ))}
      </AnimatePresence>
      <span className="relative inline-flex items-center gap-2">
        {children}
        {arrow && (
          <span aria-hidden className="inline-block transition-transform duration-300 group-hover:translate-x-1.5 motion-reduce:transition-none">
            →
          </span>
        )}
      </span>
    </>
  );

  const motionProps = {
    style: { x, y, rotateX, rotateY, transformPerspective: 500 },
    onPointerMove: onMove,
    onPointerLeave: onLeave,
    onPointerDown: onDown,
    whileTap: { scale: 0.95 },
    className: cls,
  };

  return (
    <MotionConfig reducedMotion="user">
      {external || href.startsWith("mailto:") || href.startsWith("#") ? (
        <motion.a href={href} {...(external ? { target: "_blank", rel: "noreferrer" } : {})} {...motionProps}>
          {inner}
        </motion.a>
      ) : (
        <MotionLink href={href} {...motionProps}>
          {inner}
        </MotionLink>
      )}
    </MotionConfig>
  );
}

const MotionLink = motion.create(Link);
