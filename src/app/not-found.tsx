import { FxButton } from "@/components/site/fx/FxButton";

export default function NotFound() {
  return (
    <main className="theme-paper grid min-h-dvh place-items-center bg-[var(--paper)] px-4 text-center font-sans text-[#141414]">
      <div>
        <p className="text-[12px] font-semibold uppercase tracking-[0.26em] text-[var(--accent)]">Error 404</p>
        <p aria-hidden className="mt-4 text-[clamp(96px,22vw,260px)] font-black leading-[0.8] tracking-[-0.065em]">
          <span className="text-[var(--accent)]">4</span>0<span className="text-[var(--accent)]">4</span>
        </p>
        <h1 className="mt-6 text-3xl font-black tracking-[-0.04em] sm:text-4xl">Page not found.</h1>
        <p className="mx-auto mt-3 max-w-md text-[15px] leading-relaxed text-black/60">
          The page you&apos;re looking for doesn&apos;t exist or has moved.
        </p>
        <div className="mt-9 flex justify-center">
          <FxButton href="/" variant="primary" arrow>
            Back to the portfolio
          </FxButton>
        </div>
      </div>
    </main>
  );
}
