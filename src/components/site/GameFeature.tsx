import Link from "next/link";
import { game } from "@/content/game";
import { Depth3D } from "./fx/Depth3D";
import { FxButton } from "./fx/FxButton";
import { GamePreview } from "./GamePreview";
import { CursorGlow } from "./fx/HeroGlow";
import { MouseDepth } from "./fx/MouseDepth";
import { Reveal, RevealGroup, RevealItem } from "./fx/Reveal";
import { GlassLayer } from "./glass/GlassLayer";

/**
 * The game, in a dark band in the middle of the page: a large glass panel with what it is, a few facts and a live
 * 3D view of the interview room, over an orange light that follows the mouse.
 */
export function GameFeature() {
  return (
    <section className="theme-ink relative mx-2 overflow-hidden rounded-[32px] bg-[#141414] ring-1 ring-ink/[0.08] px-4 py-20 sm:mx-4 sm:rounded-[44px] sm:px-6 sm:py-28">
      <CursorGlow size={760} start={[0.7, 0.45]} color="255,79,31" strength={0.16} />
      <div id="game" className="relative mx-auto max-w-6xl scroll-mt-28">
        <Depth3D max={4}>
          <div className="relative isolate overflow-hidden rounded-[36px] p-6 sm:p-12">
            <GlassLayer radius={36} bezel={30} refraction={52} dispersion />
            <div className="grid items-center gap-10 md:grid-cols-[1fr_1fr] md:gap-14">
              <div>
                <Reveal>
                  <div className="glass-card inline-flex items-center gap-2 rounded-xl px-3 py-2 font-code text-[11px] uppercase tracking-[0.18em] text-white/60">
                    <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" aria-hidden />
                    Featured project · Playable now
                  </div>
                  <h2 className="mt-4 text-5xl font-black leading-[0.9] tracking-[-0.05em] text-white sm:text-7xl">{game.title}</h2>
                  <p className="mt-3 text-xl font-medium tracking-[-0.015em] text-[var(--accent)]">{game.tagline}</p>
                  <p className="mt-4 max-w-[56ch] text-[15px] leading-relaxed text-white/65">{game.description}</p>
                </Reveal>
                <RevealGroup as="ul" className="mt-7 grid grid-cols-3 gap-3" stagger={0.1} delay={0.1}>
                  {game.facts.map((f) => (
                    <RevealItem as="li" key={f.value} className="glass-card rounded-2xl p-4">
                      <p className="text-xl font-semibold tracking-[-0.02em] text-white">{f.value}</p>
                      <p className="mt-1 text-xs leading-snug text-white/50">{f.label}</p>
                    </RevealItem>
                  ))}
                </RevealGroup>
                <Reveal delay={0.25} className="mt-8">
                  <FxButton href={game.href} variant="primary" arrow>
                    Play The Interview
                  </FxButton>
                </Reveal>
              </div>

              <MouseDepth tilt={6}>
                <Reveal delay={0.1}>
                  <Link
                    href={game.href}
                    aria-label={`Play ${game.title}`}
                    className="group relative isolate block rounded-[26px] p-2.5 outline-none focus-visible:ring-2 focus-visible:ring-white/70"
                  >
                    <GlassLayer radius={26} bezel={20} refraction={34} />
                    <div className="relative aspect-[4/3] overflow-hidden rounded-[18px] bg-[#050607]">
                      <GamePreview />
                      <div aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                      <p className="absolute inset-x-0 bottom-0 p-4 text-sm font-medium text-white/85">The Recruiter will see you now.</p>
                    </div>
                  </Link>
                </Reveal>
              </MouseDepth>
            </div>
          </div>
        </Depth3D>
      </div>
    </section>
  );
}
