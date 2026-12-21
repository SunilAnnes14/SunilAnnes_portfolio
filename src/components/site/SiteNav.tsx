import { profile } from "@/content/portfolio";
import { CommandPalette } from "./fx/CommandPalette";
import { NavLinks, type NavItem } from "./fx/NavLinks";
import { ScrollProgress } from "./fx/ScrollProgress";
import { Arrow } from "./editorial/Arrow";

const LEFT: NavItem[] = [
  { href: "#top", label: "Home" },
  { href: "#about", label: "About me" },
];
const RIGHT: NavItem[] = [
  { href: "#game", label: "Game", highlight: true },
  { href: "#work", label: "Work" },
  { href: "#behind-pages", label: "Behind the Pages" },
];

/** Paper nav bar: links either side of the name, search on the left, contact on the right. */
export function SiteNav() {
  const first = profile.name.split(" ")[0];
  return (
    <header className="fixed inset-x-0 top-0 z-40 bg-[var(--paper)]/85 backdrop-blur-md">
      <nav className="relative mx-auto flex h-[76px] items-center justify-between gap-4 px-[4vw]">
        <div className="flex w-40 items-center">
          <CommandPalette />
        </div>
        <NavLinks
          left={LEFT}
          right={RIGHT}
          logo={
            <a
              href="#top"
              aria-label={`${profile.name}, home`}
              className="rounded text-[28px] font-black leading-none tracking-[-0.06em] text-[var(--accent)] outline-none transition-transform duration-300 hover:scale-105 focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
            >
              {first.toUpperCase()}
            </a>
          }
        />
        <div className="flex w-40 justify-end">
          <a
            href="#contact"
            className="group inline-flex h-12 items-center gap-3 rounded-full border border-ink/20 pl-5 pr-1.5 text-[13px] font-semibold uppercase tracking-[0.14em] text-ink outline-none transition-colors hover:border-ink focus-visible:ring-2 focus-visible:ring-[var(--accent)] sm:pl-6"
          >
            Contact
            <span className="grid h-9 w-9 place-items-center rounded-full bg-[var(--accent)] text-white transition-transform duration-300 group-hover:rotate-45 motion-reduce:transition-none">
              <Arrow className="h-4 w-4" />
            </span>
          </a>
        </div>
        <ScrollProgress />
      </nav>
    </header>
  );
}
