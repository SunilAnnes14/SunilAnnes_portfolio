"use client";

import Image, { type StaticImageData } from "next/image";
import { useCallback, useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type PointerEvent as ReactPointerEvent } from "react";
import { usePrefersReducedMotion } from "../fx/motionPrefs";

import slide01 from "@/assets/behind-the-pages/licet-slides/slide-01.jpg";
import slide02 from "@/assets/behind-the-pages/licet-slides/slide-02.jpg";
import slide03 from "@/assets/behind-the-pages/licet-slides/slide-03.jpg";
import slide04 from "@/assets/behind-the-pages/licet-slides/slide-04.jpg";

type Slide = {
  src: StaticImageData;
  alt: string;
  caption: string;
};

const slides: Slide[] = [
  { src: slide01, alt: "LICET presentation slide 1", caption: "Slide 1" },
  { src: slide02, alt: "LICET presentation slide 2", caption: "Slide 2" },
  { src: slide03, alt: "LICET presentation slide 3", caption: "Slide 3" },
  { src: slide04, alt: "LICET presentation slide 4", caption: "Slide 4" },
];

const title = "Formation of LICET: Global partnership in higher education";

function ArrowIcon({ dir }: { dir: "left" | "right" }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      {dir === "left" ? <path d="M10 3 5 8l5 5M5 8h7" /> : <path d="M6 3l5 5-5 5M11 8H4" />}
    </svg>
  );
}

export function LicetSlides() {
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const drag = useRef<{ x: number; y: number } | null>(null);
  const still = usePrefersReducedMotion();

  const count = slides.length;
  const current = slides[index];

  const close = useCallback(() => {
    setOpen(false);
    triggerRef.current?.focus({ preventScroll: true });
  }, []);

  const step = useCallback((dir: 1 | -1) => {
    setIndex((value) => (value + dir + count) % count);
  }, [count]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus({ preventScroll: true });
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        close();
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        setIndex((value) => (value + 1) % count);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        setIndex((value) => (value - 1 + count) % count);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, close, count]);

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse") return;
    drag.current = { x: event.clientX, y: event.clientY };
  };

  const onPointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    const start = drag.current;
    drag.current = null;
    if (!start) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.2) step(dx < 0 ? 1 : -1);
  };

  const onDialogKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Tab") {
      const root = event.currentTarget;
      const focusable = Array.from(root.querySelectorAll<HTMLElement>('button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])'));
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  };

  return (
    <div className="mt-8">
      <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--accent)]">Also designed: department presentation</p>
      <div className="paper-card mt-4 max-w-md rounded-2xl p-3 sm:p-4">
        <button
          ref={triggerRef}
          type="button"
          onClick={() => { setIndex(0); setOpen(true); }}
          className="group block w-full overflow-hidden rounded-xl border border-ink/15 bg-[var(--paper-2)] text-left outline-none transition-[border-color,transform] duration-200 hover:-translate-y-0.5 hover:border-[var(--accent)] focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--card)] motion-reduce:transform-none"
          aria-label={`Open selected slides for ${title}`}
        >
          <span className="relative block aspect-[16/9] w-full overflow-hidden">
            <Image
              src={slides[0].src}
              alt={slides[0].alt}
              fill
              sizes="(min-width: 768px) 420px, 92vw"
              className="object-cover transition-transform duration-300 group-hover:scale-[1.01] motion-reduce:transform-none"
              placeholder="blur"
            />
          </span>
        </button>
        <div className="px-1 pb-1 pt-4">
          <p className="text-[15px] font-semibold leading-snug tracking-[-0.01em] text-ink sm:text-base">{title}</p>
          <p className="mt-2 text-[13px] leading-relaxed text-ink/60">Designed in Canva for the Department of AI &amp; DS</p>
          <button
            type="button"
            onClick={() => { setIndex(0); setOpen(true); }}
            className="mt-4 inline-flex h-9 items-center gap-2 rounded-full border border-ink/15 px-4 text-[11px] font-semibold uppercase tracking-[0.16em] text-ink outline-none transition-[border-color,color,transform] duration-200 hover:-translate-y-0.5 hover:border-[var(--accent)] hover:text-[var(--accent)] active:translate-y-0 focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--card)] motion-reduce:transform-none"
          >
            <span>View selected slides</span>
            <svg aria-hidden="true" viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 11 11 5M6 5h5v5" />
            </svg>
          </button>
        </div>
      </div>

      {open && current && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/72 p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={title}
          onKeyDown={onDialogKeyDown}
          onMouseDown={(event) => { if (event.target === event.currentTarget) close(); }}
        >
          <div className="relative flex w-full max-w-5xl flex-col">
            <div className="mb-3 flex items-center justify-between gap-4 text-white/85">
              <div className="min-w-0">
                <p className="truncate text-[11px] font-semibold uppercase tracking-[0.2em] text-white/60">Department presentation</p>
                <p className="mt-1 truncate text-sm text-white/85">{title}</p>
              </div>
              <button
                ref={closeRef}
                type="button"
                onClick={close}
                className="inline-flex h-9 shrink-0 items-center rounded-full border border-white/25 px-4 text-[11px] font-semibold uppercase tracking-[0.16em] text-white outline-none transition-[border-color,background-color] duration-200 hover:border-[var(--accent)] hover:bg-white/5 focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-black"
                aria-label="Close slides viewer"
              >
                Close
              </button>
            </div>

            <div
              className="relative overflow-hidden rounded-2xl border border-white/15 bg-[#111]"
              onPointerDown={onPointerDown}
              onPointerUp={onPointerUp}
              onPointerCancel={() => { drag.current = null; }}
            >
              <div className="relative aspect-[16/9] w-full touch-pan-y">
                <Image
                  src={current.src}
                  alt={current.alt}
                  fill
                  sizes="(min-width: 1024px) 960px, 96vw"
                  className="object-contain"
                  placeholder="blur"
                  priority
                />
              </div>

              <button
                type="button"
                onClick={() => step(-1)}
                className="absolute left-3 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-black/35 text-white outline-none backdrop-blur-sm transition-[border-color,background-color,transform] duration-200 hover:-translate-y-1/2 hover:border-[var(--accent)] hover:bg-black/55 focus-visible:ring-2 focus-visible:ring-[var(--accent)] motion-reduce:transform-none sm:left-4"
                aria-label="Previous slide"
              >
                <ArrowIcon dir="left" />
              </button>
              <button
                type="button"
                onClick={() => step(1)}
                className="absolute right-3 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-black/35 text-white outline-none backdrop-blur-sm transition-[border-color,background-color,transform] duration-200 hover:-translate-y-1/2 hover:border-[var(--accent)] hover:bg-black/55 focus-visible:ring-2 focus-visible:ring-[var(--accent)] motion-reduce:transform-none sm:right-4"
                aria-label="Next slide"
              >
                <ArrowIcon dir="right" />
              </button>
            </div>

            <div className="mt-3 flex items-center justify-between gap-4 px-1 text-[12px] text-white/75">
              <p aria-live="polite">{current.caption}</p>
              <p className="font-code tracking-[0.12em] text-white/60">
                <span className="sr-only">Slide </span>
                {String(index + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
