"use client";

import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent as ReactPointerEvent } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { GlobalWorkerOptions, getDocument, type PDFDocumentLoadingTask, type PDFDocumentProxy, type RenderTask } from "pdfjs-dist";
import { LUMORA_PDF, LUMORA_TOTAL_PAGES, lumoraPages } from "@/content/lumora";
import { useMediaQuery, usePrefersReducedMotion } from "../fx/motionPrefs";

const EASE = [0.22, 1, 0.36, 1] as const;
const MIN_ZOOM = 0.7;
const MAX_ZOOM = 2;
const SPREAD = "(min-width: 768px)";

function ArrowIcon({ dir }: { dir: "left" | "right" }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      {dir === "left" ? <path d="M10 3 5 8l5 5M5 8h7" /> : <path d="M6 3l5 5-5 5M11 8H4" />}
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
      <path d="M4 4l8 8M12 4 4 12" />
    </svg>
  );
}

function PageCanvas({ pdf, page, zoom }: { pdf: PDFDocumentProxy; page: number; zoom: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const parent = canvasRef.current?.parentElement;
    if (!parent) return;
    const update = () => setWidth(parent.clientWidth);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(parent);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !width) return;
    let cancelled = false;
    let task: RenderTask | null = null;

    const render = async () => {
      const pdfPage = await pdf.getPage(page);
      if (cancelled) return;
      const base = pdfPage.getViewport({ scale: 1 });
      const available = Math.max(120, width - 16);
      const fit = Math.min(1.35, Math.max(0.3, available / base.width));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const viewport = pdfPage.getViewport({ scale: fit * zoom * dpr });
      canvas.width = Math.floor(viewport.width);
      canvas.height = Math.floor(viewport.height);
      canvas.style.width = `${Math.floor(base.width * fit * zoom)}px`;
      canvas.style.height = "auto";
      task = pdfPage.render({ canvas, viewport });
      try {
        await task.promise;
      } catch {
        if (!cancelled) throw new Error("Page render failed");
      }
    };

    void render().catch(() => {});
    return () => {
      cancelled = true;
      task?.cancel();
    };
  }, [pdf, page, width, zoom]);

  return <canvas ref={canvasRef} className="mx-auto block bg-white" aria-label={`Lumora page ${page}`} role="img" />;
}

export function LumoraReader({ onClose }: { onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const drag = useRef<{ x: number; y: number } | null>(null);
  const [pdf, setPdf] = useState<PDFDocumentProxy | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [page, setPage] = useState(lumoraPages[0]);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [zoom, setZoom] = useState(1);
  const spread = useMediaQuery(SPREAD);
  const still = usePrefersReducedMotion();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (!dialog.open) dialog.showModal();
    closeRef.current?.focus({ preventScroll: true });
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    let task: PDFDocumentLoadingTask | null = null;

    const load = async () => {
      try {
        GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
        const response = await fetch(LUMORA_PDF);
        if (!response.ok) throw new Error("PDF unavailable");
        const data = new Uint8Array(await response.arrayBuffer());
        if (cancelled) return;
        task = getDocument({ data });
        const document = await task.promise;
        if (cancelled) {
          void task.destroy();
          return;
        }
        setPdf(document);
        setStatus("ready");
      } catch {
        if (!cancelled) setStatus("error");
      }
    };

    void load();
    return () => {
      cancelled = true;
      if (task) void task.destroy();
    };
  }, []);

  const storedIndex = Math.max(0, lumoraPages.indexOf(page));
  const currentIndex = spread && storedIndex % 2 === 1 ? Math.max(0, storedIndex - 1) : storedIndex;
  const current = lumoraPages[currentIndex];

  const goToIndex = useCallback((index: number) => {
    const safe = Math.min(lumoraPages.length - 1, Math.max(0, index));
    setPage(lumoraPages[safe]);
  }, []);

  const turn = useCallback(
    (step: 1 | -1) => {
      const stride = spread ? 2 : 1;
      setDirection(step);
      let target = currentIndex + step * stride;
      if (spread && step === 1 && target > lumoraPages.length - 2) target = lumoraPages.length - 2;
      goToIndex(target);
    },
    [currentIndex, goToIndex, spread],
  );

  const changeZoom = useCallback((delta: number) => {
    setZoom((value) => Math.round(Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, value + delta)) * 10) / 10);
  }, []);

  const onKeyDown = (event: KeyboardEvent<HTMLDialogElement>) => {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      turn(1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      turn(-1);
    } else if (event.key === "+" || event.key === "=") {
      event.preventDefault();
      changeZoom(0.1);
    } else if (event.key === "-") {
      event.preventDefault();
      changeZoom(-0.1);
    } else if (event.key === "Escape") {
      event.preventDefault();
      onClose();
    }
  };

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
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.2) turn(dx < 0 ? 1 : -1);
  };

  const rightPage = spread && currentIndex + 1 < lumoraPages.length ? lumoraPages[currentIndex + 1] : null;
  const visible = rightPage ? [current, rightPage] : [current];
  const nearby = [currentIndex - 2, currentIndex - 1, currentIndex, currentIndex + 1, currentIndex + 2, currentIndex + 3]
    .filter((index) => index >= 0 && index < lumoraPages.length)
    .map((index) => lumoraPages[index])
    .filter((p) => !visible.includes(p));
  const canPrev = currentIndex > 0;
  const canNext = currentIndex + (spread ? 2 : 1) < lumoraPages.length;

  const pageVariants = still
    ? { enter: { opacity: 0 }, center: { opacity: 1 }, exit: { opacity: 0, transition: { duration: 0.12 } } }
    : {
        enter: (next: number) => ({ opacity: 0, x: next * 24, rotateY: next * -14, scale: 0.97 }),
        center: { opacity: 1, x: 0, rotateY: 0, scale: 1 },
        exit: (next: number) => ({ opacity: 0, x: next * -24, rotateY: next * 14, scale: 0.97 }),
      };

  const control =
    "inline-flex h-9 items-center gap-1.5 rounded-full border border-white/25 px-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-white outline-none transition-colors hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-[var(--accent)] disabled:opacity-35";

  const sheet = (p: number, side: "left" | "right") => (
    <AnimatePresence mode="wait" initial={false} custom={direction}>
      <motion.div
        key={`${side}-${p}`}
        custom={direction}
        variants={pageVariants}
        initial="enter"
        animate="center"
        exit="exit"
        transition={still ? { duration: 0 } : { duration: 0.32, ease: EASE }}
        style={{ transformOrigin: side === "left" ? "right center" : "left center", transformStyle: "preserve-3d" }}
        className={`lumora-sheet lumora-sheet--${side}`}
      >
        <PageCanvas pdf={pdf as PDFDocumentProxy} page={p} zoom={zoom} />
      </motion.div>
    </AnimatePresence>
  );

  return (
    <MotionConfig reducedMotion="user">
      <dialog
        ref={dialogRef}
        onKeyDown={onKeyDown}
        onCancel={(event) => {
          event.preventDefault();
          onClose();
        }}
        onClose={onClose}
        onMouseDown={(event) => {
          if (event.target === dialogRef.current) onClose();
        }}
        aria-label="Read Lumora magazine"
        className="lumora-reader theme-ink w-[calc(100%-1rem)] max-w-[1040px] rounded-[24px] border border-white/10 bg-[#141414] p-3 text-white shadow-2xl outline-none sm:p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[var(--accent)]">Lumora <span aria-hidden className="mx-1 inline-block h-1 w-1 rounded-full bg-current align-middle" /> second edition</p>
            <p className="mt-1 text-[12px] text-white/50">
              {spread ? "Arrow keys, swipe or the buttons to turn spreads." : "Arrow keys, swipe or the buttons to turn pages."}
            </p>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-2 rounded-lg border border-white/25 px-3 py-2 text-[12px] font-semibold uppercase tracking-[0.16em] text-white outline-none transition-colors hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
          >
            <span>Close</span>
            <CloseIcon />
          </button>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-y border-white/10 py-2.5">
          <div className="flex items-center gap-2">
            <button type="button" className={control} onClick={() => turn(-1)} disabled={!canPrev} aria-label="Previous page">
              <ArrowIcon dir="left" />
              <span>Prev</span>
            </button>
            <button type="button" className={control} onClick={() => turn(1)} disabled={!canNext} aria-label="Next page">
              <span>Next</span>
              <ArrowIcon dir="right" />
            </button>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" className={control} onClick={() => changeZoom(-0.1)} disabled={zoom === MIN_ZOOM} aria-label="Zoom out">
              <span aria-hidden className="text-base leading-none">-</span>
            </button>
            <span className="font-code text-[11px] text-white/60" aria-live="polite">
              {Math.round(zoom * 100)}%
            </span>
            <button type="button" className={control} onClick={() => changeZoom(0.1)} disabled={zoom === MAX_ZOOM} aria-label="Zoom in">
              <span aria-hidden className="text-base leading-none">+</span>
            </button>
            <label className="ml-1 flex items-center gap-2 text-[11px] uppercase tracking-[0.14em] text-white/50">
              Page
              <select
                value={current}
                onChange={(event) => {
                  const index = lumoraPages.indexOf(Number(event.target.value));
                  const target = spread && index >= 0 && index % 2 === 1 ? index - 1 : index;
                  setDirection(target >= currentIndex ? 1 : -1);
                  goToIndex(target);
                }}
                aria-label="Jump to a Lumora page"
                className="rounded-lg border border-white/20 bg-[#1c1b19] px-2 py-1.5 font-code text-[11px] text-white outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
              >
                {lumoraPages.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>

        <div
          onPointerDown={onPointerDown}
          onPointerUp={onPointerUp}
          onPointerCancel={() => (drag.current = null)}
          className="relative mt-4 flex min-h-[54vh] touch-pan-y items-start justify-center overflow-auto rounded-xl bg-[#d8d5cd] p-2 sm:p-4"
        >
          {status === "loading" && (
            <div className="grid min-h-[54vh] w-full place-items-center text-center text-[#141414]">
              <div>
                <span aria-hidden className="mx-auto block h-8 w-8 animate-spin rounded-full border-2 border-[#141414]/20 border-t-[var(--accent)] motion-reduce:animate-none" />
                <p className="mt-3 font-code text-[11px] uppercase tracking-[0.18em]">Opening Lumora...</p>
              </div>
            </div>
          )}
          {status === "error" && (
            <div className="grid min-h-[54vh] w-full place-items-center text-center text-[#141414]">
              <p className="text-[14px] font-semibold">Lumora could not be opened right now.</p>
            </div>
          )}
          {status === "ready" && pdf && (
            <>
              {nearby.map((p) => (
                <div key={p} aria-hidden className="pointer-events-none absolute inset-2 overflow-hidden opacity-0 sm:inset-4">
                  <PageCanvas pdf={pdf} page={p} zoom={zoom} />
                </div>
              ))}
              <div className={`lumora-spread ${spread ? "lumora-spread--wide" : ""}`}>
                {sheet(current, "left")}
                {rightPage && sheet(rightPage, "right")}
              </div>
            </>
          )}
        </div>

        <p className="sr-only" aria-live="polite">
          {status === "loading"
            ? "Opening Lumora."
            : status === "error"
              ? "Lumora could not be opened."
              : rightPage
                ? `Pages ${current} and ${rightPage} of ${LUMORA_TOTAL_PAGES}.`
                : `Page ${current} of ${LUMORA_TOTAL_PAGES}.`}
        </p>
      </dialog>
    </MotionConfig>
  );
}
