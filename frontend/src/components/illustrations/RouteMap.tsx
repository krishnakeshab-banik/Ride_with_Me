/** Decorative route preview used until a maps provider is connected. */
export function RouteMap({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 320 140" aria-hidden className={className} preserveAspectRatio="xMidYMid slice">
      <rect width={320} height={140} fill="#ece8e1" />
      <rect x={18} y={16} width={70} height={36} rx={8} fill="#d9e4d0" />
      <rect x={230} y={78} width={68} height={42} rx={8} fill="#d9e4d0" />
      <g stroke="#ffffff" strokeWidth={10} strokeLinecap="round" fill="none">
        <path d="M0 58L320 46" />
        <path d="M96 0L108 140" />
        <path d="M214 0L228 140" />
      </g>
      <path
        className="route-draw"
        d="M42 108C78 104 92 78 132 70S188 52 228 40"
        fill="none"
        stroke="#c96a2a"
        strokeWidth={3}
      />
      <circle cx={42} cy={108} r={6} fill="#ffffff" stroke="#ac4000" strokeWidth={2} />
      <g transform="translate(228 42)">
        <path d="M0 0C-5-8-11-12-11-19a11 11 0 1 1 22 0C11-12 5-8 0 0Z" fill="#1a7f45" />
        <circle cy={-19} r={4} fill="#fff" />
      </g>
    </svg>
  );
}
