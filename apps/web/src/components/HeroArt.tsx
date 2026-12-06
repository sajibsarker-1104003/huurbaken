/** Night skyline with a beacon on the tallest roof. Pure SVG, decorative. */
export function HeroArt({ className = '' }: { className?: string }) {
  const lit = [
    [62, 214], [62, 246], [98, 230], [150, 190], [150, 222], [150, 254], [186, 206], [186, 238],
    [250, 246], [286, 214], [286, 246], [322, 230], [358, 246],
  ];
  return (
    <svg viewBox="0 0 420 320" className={className} role="presentation" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="glow" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#FFB02E" stopOpacity="0.85" />
          <stop offset="1" stopColor="#FFB02E" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="cone" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#FFB02E" stopOpacity="0.38" />
          <stop offset="1" stopColor="#FFB02E" stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon points="214,70 420,10 420,130" fill="url(#cone)" />
      <polygon points="214,70 0,20 0,120" fill="url(#cone)" opacity="0.5" />
      <circle cx="214" cy="70" r="46" fill="url(#glow)" className="origin-center animate-beam [transform-box:fill-box]" />
      <g fill="#152C4A">
        <rect x="40" y="196" width="80" height="104" />
        <path d="M130 170h76v130h-76z" />
        <path d="M206 96h16l22 22v182h-60V118z" />
        <rect x="232" y="228" width="70" height="72" />
        <rect x="302" y="204" width="76" height="96" />
        <path d="M30 200 80 168l50 32z M296 208l44-32 44 32z" />
      </g>
      <rect x="206" y="82" width="16" height="18" fill="#152C4A" />
      <circle cx="214" cy="70" r="7" fill="#FFB02E" />
      <g fill="#FFB02E" opacity="0.9">
        {lit.map(([x, y]) => (
          <rect key={`${x}-${y}`} x={x} y={y} width="14" height="18" rx="1.5" />
        ))}
      </g>
      <rect x="0" y="298" width="420" height="22" fill="#0F2240" />
    </svg>
  );
}
