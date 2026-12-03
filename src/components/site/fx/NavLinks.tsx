"use client";

import { useEffect, useState } from "react";
import { MotionConfig, motion } from "motion/react";

export interface NavItem {
  href: `#${string}`;
  label: string;
  /** Marks a link to call out, with a small accent dot. */
  highlight?: boolean;
}

/** Desktop nav links; a small glass droplet slides to the one for the section you're reading. */
export function NavLinks({ links }: { links: NavItem[] }) {
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    const ids = links.map((l) => l.href.slice(1));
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
      setActive(current);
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
  }, [links]);

  return (
    <MotionConfig reducedMotion="user">
      <ul className="hidden items-center gap-1 text-[13px] md:flex">
        {links.map((l) => {
          const on = active === l.href.slice(1);
          return (
            <li key={l.href} className="relative">
              {on && (
                <motion.span
                  layoutId="nav-droplet"
                  className="absolute inset-0 rounded-full bg-white/[0.09] shadow-[inset_0_1px_0_rgba(255,255,255,0.22),inset_0_0_0_1px_rgba(255,255,255,0.06)]"
                  transition={{ type: "spring", stiffness: 420, damping: 32 }}
                  aria-hidden
                />
              )}
              <a
                href={l.href}
                aria-current={on ? "true" : undefined}
                className={`relative block rounded-full px-3.5 py-1.5 outline-none transition-colors focus-visible:ring-2 focus-visible:ring-amber-200/80 ${
                  on ? "text-white" : "text-white/55 hover:text-white/90"
                }`}
              >
                {l.label}
                {l.highlight && <span aria-hidden className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-amber-300 shadow-[0_0_6px_#fcd34d]" />}
              </a>
            </li>
          );
        })}
      </ul>
    </MotionConfig>
  );
}
