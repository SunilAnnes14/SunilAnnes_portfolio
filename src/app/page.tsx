import { experience, profile, projects, skills } from "@/content/portfolio";
import { featuredProjects } from "@/content/projectHighlights";
import { ProjectsSection } from "@/components/site/projects/ProjectsSection";
import { AboutSection } from "@/components/site/about/AboutSection";
import { Portrait } from "@/components/site/about/Portrait";
import { BackToTop } from "@/components/site/fx/BackToTop";
import { CopyEmail } from "@/components/site/fx/CopyEmail";
import { CursorFollower } from "@/components/site/fx/CursorFollower";
import { Depth3D } from "@/components/site/fx/Depth3D";
import { FxButton } from "@/components/site/fx/FxButton";
import { GlassDrift } from "@/components/site/fx/GlassDrift";
import { CursorGlow, HeroGlow } from "@/components/site/fx/HeroGlow";
import { MouseDepth } from "@/components/site/fx/MouseDepth";
import { Reveal, RevealGroup, RevealItem } from "@/components/site/fx/Reveal";
import { ScrollTilt } from "@/components/site/fx/ScrollTilt";
import { Timeline } from "@/components/site/fx/Timeline";
import { GlassLayer } from "@/components/site/glass/GlassLayer";
import { GameFeature } from "@/components/site/GameFeature";
import { HeroKeycap } from "@/components/site/HeroKeycap";
import { RoleTicker } from "@/components/site/RoleTicker";
import { SiteNav } from "@/components/site/SiteNav";

function Eyebrow({ children }: { children: React.ReactNode }) {
  return <p className="text-[15px] font-semibold tracking-[-0.01em] text-white/50">{children}</p>;
}

function SectionHeading({ id, eyebrow, title, intro }: { id: string; eyebrow: string; title: string; intro?: string }) {
  return (
    <div id={id} className="mb-10 scroll-mt-28">
      <Reveal>
        <Eyebrow>{eyebrow}</Eyebrow>
        <h2 className="mt-3 text-3xl font-semibold tracking-[-0.03em] text-white sm:text-4xl">{title}</h2>
        {intro && <p className="mt-3 max-w-[60ch] text-[15px] leading-relaxed text-white/55">{intro}</p>}
      </Reveal>
    </div>
  );
}

const linkClass =
  "rounded underline-offset-4 outline-none transition-colors hover:text-white hover:underline focus-visible:ring-2 focus-visible:ring-white/70";

/** The project still in progress, shown on the portrait ("Currently building"). */
const building = projects.find((p) => p.tag?.includes("In progress"))?.title ?? projects[0].title;

export default function Home() {
  return (
    <div
      className="relative isolate min-h-dvh overflow-x-clip font-sans text-white/80 selection:bg-white/20 selection:text-white"
      style={{
        background:
          "radial-gradient(900px circle at 78% 6%, rgb(122 107 255 / 0.1), transparent 65%), radial-gradient(800px circle at 6% 46%, rgb(255 94 196 / 0.05), transparent 70%), radial-gradient(700px circle at 94% 82%, rgb(70 180 255 / 0.05), transparent 70%), #000",
      }}
    >
      {/* Faint grid behind everything, so the glass has something to bend. */}
      <div aria-hidden className="site-grid pointer-events-none absolute inset-0 -z-10" />

      <SiteNav />

      <main>
        {/* hero */}
        <section className="relative overflow-hidden">
          <HeroGlow />
          <div className="relative mx-auto grid max-w-6xl items-center gap-14 px-4 pb-20 pt-32 sm:px-6 md:grid-cols-[1.1fr_0.9fr] md:pb-28 md:pt-40">
            <MouseDepth shift={8}>
              <p className="relative isolate inline-flex items-center gap-2 rounded-full py-1.5 pl-3 pr-3.5 text-[13px] text-white/80">
                <GlassLayer radius="pill" bezel={10} refraction={18} />
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60 motion-reduce:hidden" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_10px_#34d399]" />
                </span>
                {profile.availability}
              </p>
              <h1 className="mt-7 text-5xl font-semibold leading-[1.02] tracking-[-0.045em] text-white sm:text-7xl">{profile.name}</h1>
              <p className="mt-4 text-lg font-medium tracking-[-0.01em] text-iri sm:text-xl">
                <RoleTicker roles={profile.roles} />
              </p>
              <p className="mt-2 text-sm text-white/45">
                {profile.education} · {profile.location}
              </p>
              <p className="mt-7 max-w-xl text-base leading-relaxed text-white/65 sm:text-[17px]">{profile.headline}</p>
              <div className="mt-9 flex flex-wrap gap-3">
                <FxButton href="#work" variant="primary" arrow>
                  View my work
                </FxButton>
                <FxButton href="#contact" variant="glass">
                  Get in touch
                </FxButton>
              </div>
              <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-white/50">
                {profile.links.map((l) => (
                  <a key={l.href} href={l.href} target="_blank" rel="noreferrer" className={linkClass}>
                    {l.label}
                  </a>
                ))}
                <a href={`mailto:${profile.email}`} className={linkClass}>
                  {profile.email}
                </a>
              </div>
            </MouseDepth>
            <ScrollTilt className="mx-auto w-full max-w-[480px]">
              <Reveal>
                <HeroKeycap label="sk." />
              </Reveal>
            </ScrollTilt>
          </div>
        </section>

        {/* about */}
        <AboutSection
          portrait={<Portrait name={profile.name} location={profile.location} building={building} />}
        />

        {/* the game: featured right after the introduction, before the project list */}
        <GameFeature />

        {/* work */}
        <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
          <SectionHeading id="work" eyebrow="work." title="Selected projects" intro="A few things I've built recently, from full-stack apps to AI experiments." />
          <Depth3D max={4}>
            <ProjectsSection projects={featuredProjects} moreUrl={profile.moreProjectsUrl} />
          </Depth3D>
        </section>

        {/* skills */}
        <section className="relative overflow-hidden">
          <CursorGlow size={560} start={[0.2, 0.4]} color="122,107,255" strength={0.09} />
          <Depth3D className="relative mx-auto max-w-6xl px-4 py-20 sm:px-6">
            <SectionHeading id="skills" eyebrow="skills." title="What I work with" />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {skills.map((g, gi) => (
                <div key={g.group} className="glass-card rounded-2xl p-5">
                  <Reveal delay={(gi % 3) * 0.08}>
                    <p className="font-code text-[11px] uppercase tracking-[0.16em] text-white/45">{g.group}</p>
                  </Reveal>
                  <RevealGroup as="ul" className="mt-4 flex flex-wrap gap-1.5" stagger={0.04} delay={0.1 + (gi % 3) * 0.08}>
                    {g.items.map((s) => (
                      <RevealItem
                        as="li"
                        key={s}
                        className="cursor-default rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-[13px] text-white/75 transition-[border-color,background-color,color] duration-200 hover:border-white/25 hover:bg-white/[0.08] hover:text-white"
                      >
                        {s}
                      </RevealItem>
                    ))}
                  </RevealGroup>
                </div>
              ))}
            </div>
          </Depth3D>
        </section>

        {/* experience */}
        <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
          <SectionHeading id="experience" eyebrow="timeline." title="Education & journey" />
          <Depth3D max={4}>
            <Timeline items={experience} />
          </Depth3D>
        </section>

        {/* contact */}
        <section id="contact" className="relative scroll-mt-28 overflow-hidden px-4 pb-24 pt-12 sm:px-6">
          <CursorGlow size={620} start={[0.5, 0.55]} color="255,94,196" strength={0.1} />
          <Depth3D className="relative mx-auto max-w-4xl">
            <div className="relative isolate overflow-hidden rounded-[36px] px-6 py-14 text-center sm:px-12 sm:py-20">
              <GlassLayer radius={36} bezel={30} refraction={56} dispersion />
              <Reveal>
                <Eyebrow>contact.</Eyebrow>
                <h2 className="mt-4 text-4xl font-semibold tracking-[-0.04em] text-white sm:text-5xl">Let&apos;s talk.</h2>
                <p className="mx-auto mt-4 max-w-xl text-[15px] leading-relaxed text-white/60">
                  Open to internships, research collaborations and interesting problems. The quickest way to reach me is
                  email.
                </p>
              </Reveal>
              <Reveal delay={0.15} className="mt-9 flex flex-wrap items-center justify-center gap-3">
                <FxButton href={`mailto:${profile.email}`} variant="primary">
                  {profile.email}
                </FxButton>
                <CopyEmail email={profile.email} />
              </Reveal>
              <Reveal delay={0.25} className="mt-7 flex justify-center gap-6 text-sm text-white/50">
                {profile.links.map((l) => (
                  <a key={l.href} href={l.href} target="_blank" rel="noreferrer" className={linkClass}>
                    {l.label}
                  </a>
                ))}
              </Reveal>
            </div>
          </Depth3D>
        </section>
      </main>

      <footer className="border-t border-white/[0.06] py-7 text-center text-xs text-white/35">
        © {profile.name} · Built with Next.js ·{" "}
        <span className="hidden sm:inline">
          press the key up top, or <kbd className="rounded-md bg-white/[0.07] px-1.5 py-0.5 font-code text-white/55">Ctrl K</kbd>, to search
        </span>
      </footer>

      <GlassDrift />
      <BackToTop />
      <CursorFollower />
    </div>
  );
}
