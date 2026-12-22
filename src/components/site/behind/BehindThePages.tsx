"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useState } from "react";
import { behindThePages, selectedPages } from "@/content/behindThePages";
import { Depth3D } from "../fx/Depth3D";
import { Reveal } from "../fx/Reveal";
import { LumoraBook } from "./LumoraBook";

const LumoraReader = dynamic(() => import("./LumoraReader").then((mod) => mod.LumoraReader), { ssr: false });

export function BehindThePages() {
  const [readerOpen, setReaderOpen] = useState(false);

  return (
    <section id={behindThePages.id} className="mx-auto max-w-6xl scroll-mt-28 px-4 py-20 sm:px-6">
      <div className="mb-12">
        <Reveal>
          <p className="text-[12px] font-semibold uppercase tracking-[0.26em] text-[var(--accent)]">{behindThePages.label}</p>
          <h2 className="mt-4 max-w-[18ch] text-4xl font-black leading-[0.95] tracking-[-0.045em] text-ink sm:text-6xl">{behindThePages.title}</h2>
        </Reveal>
      </div>

      <Depth3D max={3}>
        <div className="grid gap-8 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] md:items-start md:gap-12">
          <Reveal>
            <LumoraBook pages={selectedPages} label={behindThePages.selectedTitle} />
          </Reveal>
          <Reveal delay={0.08}>
            <div className="paper-card rounded-2xl p-6 sm:p-8">
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--accent)]">{behindThePages.role}</p>
              <p className="mt-2 text-[13px] text-ink/55">{behindThePages.department}</p>
              <p className="mt-6 text-[17px] leading-relaxed text-ink/70">{behindThePages.description}</p>
              <button
                type="button"
                onClick={() => setReaderOpen(true)}
                className="mt-6 inline-flex h-10 items-center gap-2 rounded-full bg-[var(--accent)] px-4 text-[12px] font-semibold uppercase tracking-[0.16em] text-white outline-none transition-transform duration-200 hover:-translate-y-0.5 active:translate-y-0 active:scale-95 focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--paper)] motion-reduce:transform-none"
              >
                <span>Read Lumora</span>
                <svg aria-hidden="true" viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 11 11 5M6 5h5v5" />
                </svg>
              </button>
            </div>
          </Reveal>
        </div>

        <div className="mt-16">
          <Reveal>
            <h3 className="text-[12px] font-semibold uppercase tracking-[0.26em] text-[var(--accent)]">{behindThePages.scenesTitle}</h3>
          </Reveal>
          <Reveal delay={0.08} className="mt-6 max-w-sm">
            <figure>
              <div className="paper-card rounded-2xl p-2">
                <Image
                  src={behindThePages.team.src}
                  alt={behindThePages.team.alt}
                  sizes="(min-width: 768px) 38vw, 80vw"
                  placeholder="blur"
                  loading="lazy"
                  className="h-auto w-full rounded-xl"
                />
              </div>
              <figcaption className="mt-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-ink/50">{behindThePages.team.caption}</figcaption>
            </figure>
          </Reveal>
        </div>
      </Depth3D>

      {readerOpen && <LumoraReader onClose={() => setReaderOpen(false)} />}
    </section>
  );
}
