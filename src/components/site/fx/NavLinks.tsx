"use client";

import { useEffect, useState } from "react";
import { MotionConfig, motion } from "motion/react";

export interface NavItem {
  href: `#${string}`;
  label: string;
  /** Marks a link to call out, with a small accent dot. */
  highlight?: boolean;
}

/**
 * Editorial nav: links either side of a centred logo. The link for the section you're reading
 * turns orange and gains a dot; a link can carry a small dot to call it out (the game).
 */
export function NavLinks({ left, right, logo }: { left: NavItem[]; right: NavItem[]; logo: React.ReactNode }) {
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    const ids = [...left, ...right].map((l) => l.href.slice(1));
    let frame = 0;
    const update = () => {
      frame = 0;
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      if (atBottom) return setActive(ids[ids.length - 1]);
      // The active section is the last one whose top has passed 40% of the viewport.
      let current: string | null = null;
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= window.innerHeight * 0.4) current = id;
      }
      setActive(current ?? ids[0]);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    onScroll();
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [left, right]);

  const item = (l: NavItem) => {
    const on = active === l.href.slice(1);
    return (
      <li key={l.href}>
        <a
          href={l.href}
          aria-current={on ? "true" : undefined}
          className={`relative flex items-center gap-2 rounded px-1 py-1 text-[13px] font-medium uppercase tracking-[0.14em] outline-none transition-colors focus-visible:ring-2 focus-visible:ring-[var(--accent)] ${
            on ? "text-[var(--accent)]" : "text-ink hover:text-[var(--accent)]"
          }`}
        >
          {on && (
            <motion.span
              layoutId="nav-dot"
              className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]"
              transition={{ type: "spring", stiffness: 420, damping: 32 }}
              aria-hidden
            />
          )}
          {l.label}
          {l.highlight && !on && <span aria-hidden className="absolute -right-2.5 -top-0.5 h-2 w-2 rounded-full bg-[var(--accent)]" />}
        </a>
      </li>
    );
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex items-center gap-6 xl:gap-10">
        <ul className="hidden items-center gap-6 lg:flex xl:gap-10">{left.map(item)}</ul>
        {logo}
        <ul className="hidden items-center gap-6 lg:flex xl:gap-10">{right.map(item)}</ul>
      </div>
    </MotionConfig>
  );
}
