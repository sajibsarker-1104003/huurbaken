/** Huurbaken mark: a house outline with a beacon (light + signal arcs) inside. */
export function LogoMark({ className = 'h-9 w-9' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true" focusable="false">
      <path d="M5 25 24 8l19 17" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M10 22v18h28V22" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="24" cy="30" r="4.5" fill="#FFB02E" />
      <path d="M16.5 25a10 10 0 0 0 0 10M31.5 25a10 10 0 0 1 0 10" stroke="#FFB02E" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

export function Logo({ className = '' }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <LogoMark />
      <span className="font-display text-2xl font-semibold tracking-tight">Huurbaken</span>
    </span>
  );
}
