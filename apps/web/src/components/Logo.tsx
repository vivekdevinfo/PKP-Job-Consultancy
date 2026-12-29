/** Placeholder wordmark until a designer delivers the final logo (blueprint section 4). */
export function Logo({ inverted = false }: { inverted?: boolean }) {
  const ink = inverted ? "#ffffff" : "#0b1f3a";
  const sub = inverted ? "#c7d7fe" : "#1d4ed8";
  return (
    <span className="inline-flex items-center gap-2" aria-label="PKP Career Connect">
      <svg width="36" height="36" viewBox="0 0 36 36" aria-hidden="true">
        <rect width="36" height="36" rx="9" fill={inverted ? "#132c50" : "#0b1f3a"} />
        <path d="M10 25V11h6.5a4.5 4.5 0 010 9H10" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinejoin="round" />
        <path d="M19 25l7-8m0 0h-5m5 0v5" fill="none" stroke="#10b981" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className="leading-none">
        <span className="block font-display text-lg font-extrabold tracking-tight" style={{ color: ink }}>PKP</span>
        <span className="block text-[11px] font-semibold uppercase tracking-[0.14em]" style={{ color: sub }}>Career Connect</span>
      </span>
    </span>
  );
}
