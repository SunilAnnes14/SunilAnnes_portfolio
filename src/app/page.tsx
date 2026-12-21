import { experience, profile, projects, skills } from "@/content/portfolio";
import { featuredProjects } from "@/content/projectHighlights";
import { ProjectsSection } from "@/components/site/projects/ProjectsSection";
import { BehindThePages } from "@/components/site/behind/BehindThePages";
import { AboutSection } from "@/components/site/about/AboutSection";
import { EditorialHero } from "@/components/site/editorial/EditorialHero";
import { BackToTop } from "@/components/site/fx/BackToTop";
import { CopyEmail } from "@/components/site/fx/CopyEmail";
import { Depth3D } from "@/components/site/fx/Depth3D";
import { FxButton } from "@/components/site/fx/FxButton";
import { AfterIntro, Intro } from "@/components/site/fx/Intro";
import { Reveal, RevealGroup, RevealItem } from "@/components/site/fx/Reveal";
import { ThemeCord } from "@/components/site/fx/ThemeCord";
import { Timeline } from "@/components/site/fx/Timeline";
import { GameFeature } from "@/components/site/GameFeature";
import { SiteNav } from "@/components/site/SiteNav";

/** Small orange label above each section title. */
function Label({ children }: { children: React.ReactNode }) {
  return <p className="text-[12px] font-semibold uppercase tracking-[0.26em] text-[var(--accent)]">{children}</p>;
}

function SectionHeading({ id, label, title, intro }: { id: string; label: string; title: string; intro?: string }) {
  return (
    <div id={id} className="mb-12 scroll-mt-28">
      <Reveal>
        <Label>{label}</Label>
        <h2 className="mt-4 max-w-[18ch] text-4xl font-black leading-[0.95] tracking-[-0.045em] text-ink sm:text-6xl">{title}</h2>
        {intro && <p className="mt-5 max-w-[56ch] text-[16px] leading-relaxed text-ink/60">{intro}</p>}
      </Reveal>
    </div>
  );
}

const linkClass =
  "rounded underline-offset-4 outline-none transition-colors hover:text-[var(--accent)] hover:underline focus-visible:ring-2 focus-visible:ring-[var(--accent)]";

/** The project still in progress, shown in the hero's "Currently building" note. */
const building = projects.find((p) => p.tag?.includes("In progress"))?.title ?? projects[0].title;
const [first, last] = profile.name.split(" ");

export default function Home() {
  return (
    <div className="theme-paper relative isolate min-h-dvh overflow-x-clip bg-[var(--paper)] font-sans text-ink selection:bg-[var(--accent)] selection:text-white">
      <SiteNav />

      <main>
        <div id="top">
          <AfterIntro>
            <EditorialHero
              first={first}
              last={last}
              roles={profile.heroRoles}
              motto={profile.motto}
              location={profile.location}
              availability={profile.availability}
              building={building}
              projects={featuredProjects}
            />
          </AfterIntro>
        </div>

        <AboutSection />

        {/* the game, in the middle of the page */}
        <GameFeature />

        {/* work */}
        <section className="mx-auto max-w-6xl px-4 py-24 sm:px-6">
          <SectionHeading id="work" label="Selected work" title="Things I've built." intro="A few recent projects, from full-stack apps to AI experiments." />
          <Depth3D max={3}>
            <ProjectsSection projects={featuredProjects} moreUrl={profile.moreProjectsUrl} />
          </Depth3D>
        </section>

        <BehindThePages />

        {/* skills */}
        <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
          <SectionHeading id="skills" label="Skills" title="What I work with." />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {skills.map((g, gi) => (
              <div key={g.group} className="paper-card rounded-2xl p-6">
                <Reveal delay={(gi % 3) * 0.08}>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-ink/50">
                    <span className="text-[var(--accent)]">0{gi + 1} / </span>
                    {g.group}
                  </p>
                </Reveal>
                <RevealGroup as="ul" className="mt-4 grid grid-cols-2 gap-2" stagger={0.04} delay={0.1 + (gi % 3) * 0.08}>
                  {g.items.map((s) => (
                    <RevealItem
                      as="li"
                      key={s}
                      className="cursor-default rounded-xl border border-ink/10 bg-[var(--paper)] px-3 py-2.5 text-[13px] text-ink/75 transition-[border-color,background-color,color] duration-200 hover:border-[var(--accent)] hover:bg-[var(--card)] hover:text-ink"
                    >
                      {s}
                    </RevealItem>
                  ))}
                </RevealGroup>
              </div>
            ))}
          </div>
        </section>

        {/* experience */}
        <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
          <SectionHeading id="experience" label="Timeline" title="Education & journey." />
          <Depth3D max={3}>
            <Timeline items={experience} />
          </Depth3D>
        </section>

        {/* contact */}
        <section id="contact" className="scroll-mt-28 px-[4vw] pb-20 pt-16">
          <div className="mx-auto max-w-[1400px] border-t border-ink/15 pt-14">
            <Reveal>
              <Label>Contact</Label>
            </Reveal>
            <Reveal delay={0.05}>
              <p aria-hidden className="mt-6 text-[clamp(64px,15vw,240px)] font-black leading-[0.8] tracking-[-0.065em]">
                <span className="text-[var(--accent)]">Let&apos;s</span> <span className="text-ink">talk.</span>
              </p>
              <h2 className="sr-only">Let&apos;s talk.</h2>
            </Reveal>
            <div className="mt-12 grid gap-10 md:grid-cols-[1fr_auto] md:items-end">
              <Reveal delay={0.1}>
                <p className="max-w-[46ch] text-[17px] leading-relaxed text-ink/65">
                  Open to internships, research collaborations and interesting problems. The quickest way to reach me is
                  email.
                </p>
                <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-[13px] font-semibold uppercase tracking-[0.16em] text-ink">
                  {profile.links.map((l) => (
                    <a key={l.href} href={l.href} target="_blank" rel="noreferrer" className={linkClass}>
                      {l.label} ↗
                    </a>
                  ))}
                </div>
              </Reveal>
              <Reveal delay={0.2} className="flex flex-wrap items-center gap-3">
                <FxButton href={`mailto:${profile.email}`} variant="primary" arrow>
                  {profile.email}
                </FxButton>
                <CopyEmail email={profile.email} />
              </Reveal>
            </div>
          </div>
        </section>
      </main>

      <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-ink/10 px-[4vw] py-7 pr-24 text-[12px] uppercase tracking-[0.16em] text-ink/50">
        <span>
          © {profile.name} <span className="text-[var(--accent)]">/</span> {profile.location}
        </span>
        <span className="hidden sm:inline">
          Press <kbd className="rounded-md bg-ink/[0.06] px-1.5 py-0.5 font-code normal-case tracking-normal text-ink/60">Ctrl K</kbd> to search
        </span>
      </footer>

      <BackToTop />
      <ThemeCord />
      <Intro />
    </div>
  );
}
