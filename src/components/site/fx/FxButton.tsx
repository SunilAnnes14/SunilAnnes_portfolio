"use client";

import Link from "next/link";
import { useState, type PointerEvent, type ReactNode } from "react";
import { AnimatePresence, MotionConfig, motion, useMotionValue, useSpring } from "motion/react";

const VARIANT = {
  danger:
    "border-red-400/40 bg-gradient-to-b from-[#5a1a16] to-[#2a0b09] text-red-100 font-bold shadow-[0_0_30px_rgba(200,40,30,0.3)] hover:shadow-[0_0_40px_rgba(220,50,40,0.45)]",
  amber: "border-amber-300/50 bg-amber-300/10 text-amber-100 font-bold hover:bg-amber-300/20 hover:shadow-[0_0_30px_rgba(252,211,77,0.2)]",
  ghost: "border-stone-600 text-stone-200 hover:bg-white/5 hover:border-stone-400",
} as const;

const RIPPLE = { danger: "bg-red-200/30", amber: "bg-amber-200/30", ghost: "bg-white/20" } as const;

const SIZE = {
  md: "px-5 py-3 text-sm tracking-[0.2em]",
  sm: "px-3.5 py-2 text-[11px] tracking-[0.2em]",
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
 * Call-to-action link: tilts in 3D and leans toward the cursor (mouse only), sweeps a light across
 * on hover, sends a ripple out from where it's clicked, and presses down. With `arrow`, a → slides
 * on hover. Red buttons breathe a soft glow. Reduced motion keeps only colour changes and fades.
 */
export function FxButton({
  href,
  children,
  variant = "ghost",
  size = "md",
  external = false,
  uppercase = true,
  arrow = false,
  className = "",
}: {
  href: string;
  children: ReactNode;
  variant?: keyof typeof VARIANT;
  size?: keyof typeof SIZE;
  external?: boolean;
  /** Set false for text that must keep its case, such as an email address. */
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

  const cls = `group relative inline-flex items-center justify-center overflow-hidden rounded-md border ${uppercase ? "uppercase" : ""} outline-none transition-[background-color,box-shadow,border-color,filter] duration-300 focus-visible:ring-2 focus-visible:ring-amber-300/80 focus-visible:ring-offset-2 focus-visible:ring-offset-[#08090a] ${VARIANT[variant]} ${SIZE[size]} ${className}`;

  const inner = (
    <>
      {/* soft breathing glow on the red buttons */}
      {variant === "danger" && (
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 animate-[pulse_2.6s_ease-in-out_infinite] bg-[radial-gradient(ellipse_at_center,rgba(248,113,113,0.22),transparent_70%)] motion-reduce:hidden"
        />
      )}
      {/* light sweep */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 -translate-x-full skew-x-[-20deg] bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-[400%] motion-reduce:hidden"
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
