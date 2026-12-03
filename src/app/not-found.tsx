import { FxButton } from "@/components/site/fx/FxButton";

export default function NotFound() {
  return (
    <main
      className="relative isolate grid min-h-dvh place-items-center px-4 text-center font-sans"
      style={{ background: "radial-gradient(700px circle at 50% 20%, rgb(251 191 36 / 0.1), transparent 70%), #0a0a0c" }}
    >
      <div aria-hidden className="site-grid pointer-events-none absolute inset-0 -z-10" />
      <div>
        <p className="font-code text-[11px] uppercase tracking-[0.18em] text-amber-200/80">Error 404</p>
        <h1 className="mt-4 text-4xl font-semibold tracking-[-0.04em] text-white sm:text-5xl">Page not found.</h1>
        <p className="mx-auto mt-4 max-w-md text-[15px] leading-relaxed text-white/55">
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
