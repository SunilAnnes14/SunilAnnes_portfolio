import Link from "next/link";
import { game } from "@/content/game";
import { Recruiter } from "@/components/game/Recruiter";
import { Depth3D } from "./fx/Depth3D";
import { FxButton } from "./fx/FxButton";
import { MouseDepth } from "./fx/MouseDepth";
import { Reveal, RevealGroup, RevealItem } from "./fx/Reveal";
import { GlassLayer } from "./glass/GlassLayer";

/** The game, featured mid-page: a glass panel with what it is, a few facts and a live preview. */
export function GameFeature() {
  return (
    <section className="relative px-4 py-20 sm:px-6">
      <div id="game" className="mx-auto max-w-6xl scroll-mt-28">
        <Depth3D max={4}>
          <div className="relative isolate overflow-hidden rounded-[32px] p-6 sm:p-10">
            <GlassLayer radius={32} bezel={28} refraction={48} dispersion />
            <div className="grid items-center gap-10 md:grid-cols-[1.05fr_0.95fr]">
              <div>
                <Reveal>
                  <p className="font-code text-[11px] uppercase tracking-[0.18em] text-amber-200/80">Featured · Browser game</p>
                  <h2 className="mt-3 text-3xl font-semibold tracking-[-0.03em] text-white sm:text-4xl">{game.title}</h2>
                  <p className="mt-2 text-lg font-medium tracking-[-0.01em] text-amber-100/90">{game.tagline}</p>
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
                    data-cursor-label="Play"
                    className="group relative isolate block rounded-[26px] p-2.5 outline-none focus-visible:ring-2 focus-visible:ring-amber-200/80"
                  >
                    <GlassLayer radius={26} bezel={20} refraction={34} />
                    <div className="relative aspect-[4/3] overflow-hidden rounded-[18px] bg-[radial-gradient(ellipse_at_50%_35%,#1d2520,#060807_70%)]">
                      <div className="absolute inset-x-[16%] bottom-0 top-[8%] transition-transform duration-500 group-hover:scale-[1.03]">
                        <Recruiter />
                      </div>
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
