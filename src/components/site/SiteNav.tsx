import Link from "next/link";
import { profile } from "@/content/portfolio";
import { CommandPalette } from "./fx/CommandPalette";
import { FxButton } from "./fx/FxButton";
import { NavLinks, type NavItem } from "./fx/NavLinks";
import { ScrollProgress } from "./fx/ScrollProgress";
import { GlassLayer } from "./glass/GlassLayer";

const LINKS: NavItem[] = [
  { href: "#about", label: "About" },
  { href: "#game", label: "Game", highlight: true },
  { href: "#work", label: "Work" },
  { href: "#skills", label: "Skills" },
  { href: "#experience", label: "Timeline" },
];

/** Floating liquid-glass bar: the page scrolls underneath it and bends at its rim. */
export function SiteNav() {
  return (
    <header className="fixed inset-x-0 top-3 z-40 px-3 sm:top-4 sm:px-6">
      <nav className="relative isolate mx-auto flex h-14 max-w-5xl items-center justify-between gap-4 overflow-hidden rounded-full pl-2.5 pr-2.5 sm:pl-3">
        <GlassLayer radius="pill" bezel={18} refraction={34} dispersion />
        <Link
          href="/"
          className="group flex items-center gap-2.5 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-amber-200/80"
          aria-label={`${profile.name}, home`}
        >
          <span className="relative isolate grid h-9 w-9 place-items-center rounded-full font-code text-[12px] font-medium text-amber-100 transition-transform duration-300 group-hover:scale-105">
            <GlassLayer radius="pill" bezel={8} refraction={14} tone="accent" />
            {profile.initials}
          </span>
          <span className="hidden text-[15px] font-medium tracking-[-0.01em] text-white/90 sm:inline">{profile.name}</span>
        </Link>
        <NavLinks links={LINKS} />
        <div className="flex items-center gap-2">
          <CommandPalette />
          <FxButton href="#contact" variant="primary" size="sm">
            Get in touch
          </FxButton>
        </div>
        <ScrollProgress />
      </nav>
    </header>
  );
}
