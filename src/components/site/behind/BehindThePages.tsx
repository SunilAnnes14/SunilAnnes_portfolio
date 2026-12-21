"use client";

import Image from "next/image";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { behindThePages, type BehindPageImage } from "@/content/behindThePages";
import { Depth3D } from "../fx/Depth3D";
import { Reveal, RevealGroup, RevealItem } from "../fx/Reveal";

const LumoraReader = dynamic(() => import("./LumoraReader").then((mod) => mod.LumoraReader), { ssr: false });

function ZoomImage({
  image,
  onOpen,
  sizes,
  className = "",
}: {
  image: BehindPageImage;
  onOpen: (image: BehindPageImage) => void;
  sizes: string;
  className?: string;
}) {
  return (
    <figure className={className}>
      <button
        type="button"
        onClick={() => onOpen(image)}
        aria-label={`Open larger view: ${image.alt}`}
        className="paper-card group relative block w-full rounded-2xl p-2 outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--paper)]"
      >
        <Image
          src={image.src}
          alt={image.alt}
          sizes={sizes}
          placeholder="blur"
          loading="lazy"
          className="h-auto w-full rounded-xl transition-transform duration-500 group-hover:scale-[1.015] motion-reduce:transition-none"
        />
        <span
          aria-hidden
          className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full bg-ink text-[var(--paper)] opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100"
        >
          ↗
        </span>
      </button>
      <figcaption className="mt-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-ink/50">{image.caption}</figcaption>
    </figure>
  );
}

export function BehindThePages() {
  const [selected, setSelected] = useState<BehindPageImage | null>(null);
  const [readerOpen, setReaderOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (selected && !dialog.open) {
      dialog.showModal();
      closeRef.current?.focus({ preventScroll: true });
    } else if (!selected && dialog.open) {
      dialog.close();
    }
  }, [selected]);

  useEffect(() => {
    if (!selected) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [selected]);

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
            <ZoomImage
              image={behindThePages.cover}
              onOpen={setSelected}
              sizes="(min-width: 768px) 38vw, 80vw"
              className="mx-auto w-full max-w-sm"
            />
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
                Read Lumora <span aria-hidden>↗</span>
              </button>
            </div>
          </Reveal>
        </div>

        <div className="mt-16">
          <Reveal>
            <h3 className="text-[12px] font-semibold uppercase tracking-[0.26em] text-[var(--accent)]">{behindThePages.insideTitle}</h3>
          </Reveal>
          <RevealGroup as="div" className="mt-6 grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4" stagger={0.07} delay={0.08}>
            {behindThePages.inside.map((image) => (
              <RevealItem key={image.caption}>
                <ZoomImage image={image} onOpen={setSelected} sizes="(min-width: 1024px) 22vw, (min-width: 640px) 45vw, 78vw" />
              </RevealItem>
            ))}
          </RevealGroup>
        </div>

        <div className="mt-16">
          <Reveal>
            <h3 className="text-[12px] font-semibold uppercase tracking-[0.26em] text-[var(--accent)]">{behindThePages.scenesTitle}</h3>
          </Reveal>
          <Reveal delay={0.08} className="mt-6 max-w-sm">
            <ZoomImage image={behindThePages.team} onOpen={setSelected} sizes="(min-width: 768px) 38vw, 80vw" />
          </Reveal>
        </div>
      </Depth3D>

      <dialog
        id="behind-pages-dialog"
        ref={dialogRef}
        onClose={() => setSelected(null)}
        onClick={(event) => {
          if (event.target === dialogRef.current) setSelected(null);
        }}
        aria-label={selected ? selected.alt : "Image viewer"}
        className="w-[calc(100%-1.5rem)] max-w-5xl rounded-[24px] border border-white/10 bg-[#141414] p-3 text-white shadow-2xl outline-none"
      >
        {selected && (
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-4 px-2">
              <p className="font-code text-[11px] uppercase tracking-[0.18em] text-white/60">{selected.caption}</p>
              <button
                ref={closeRef}
                type="button"
                onClick={() => setSelected(null)}
                className="inline-flex items-center gap-2 rounded-lg border border-white/25 px-3 py-2 text-[12px] font-semibold uppercase tracking-[0.16em] text-white outline-none transition-colors hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
              >
                Close <span aria-hidden className="text-lg leading-none">×</span>
              </button>
            </div>
            <div className="flex justify-center">
              <Image
                src={selected.src}
                alt={selected.alt}
                sizes="(min-width: 1024px) 80vw, 92vw"
                placeholder="blur"
                className="h-auto max-h-[74vh] w-auto max-w-full rounded-xl object-contain"
              />
            </div>
          </div>
        )}
      </dialog>

      {readerOpen && <LumoraReader onClose={() => setReaderOpen(false)} />}
    </section>
  );
}
