/** Static, decorative map thumbnail. Not an interactive map. */
export function MapPreview({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 320 120" aria-hidden className={className} preserveAspectRatio="xMidYMid slice">
      <rect width={320} height={120} fill="#ece8e1" />
      <rect x={20} y={8} width={60} height={34} rx={6} fill="#d9e4d0" />
      <rect x={220} y={70} width={70} height={40} rx={6} fill="#d9e4d0" />
      <g stroke="#ffffff" strokeWidth={10} strokeLinecap="round" fill="none">
        <path d="M0 50L320 40" />
        <path d="M110 0L120 120" />
        <path d="M210 0L225 120" />
      </g>
      <path d="M40 98C80 96 100 80 150 66S185 38 208 30" fill="none" stroke="#c96a2a" strokeWidth={2.5} />
      <circle cx={40} cy={98} r={4.5} fill="#2f9e5f" stroke="#fff" strokeWidth={1.5} />
      <g transform="translate(208 32)">
        <path d="M0 0C-5-8-11-12-11-19a11 11 0 1 1 22 0C11-12 5-8 0 0Z" fill="#ac4000" />
        <circle cy={-19} r={4} fill="#fff" />
      </g>
    </svg>
  );
}
