/** The diagonal "open" arrow used on the orange buttons. */
export function Arrow({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" className={className} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden>
      <path d="M5 11 11 5M6 5h5v5" />
    </svg>
  );
}
