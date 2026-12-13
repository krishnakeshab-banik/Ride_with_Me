/** Decorative artwork of two students meeting a driver, used on intro screens. */
export function TravelersIllustration({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 320 240" role="img" aria-label="Two students talking to a driver beside a car" className={className}>
      {/* Direction sign */}
      <rect x={282} y={36} width={3} height={110} fill="#a7a09a" />
      <rect x={262} y={36} width={34} height={13} rx={3} fill="#cfe3c6" />
      <rect x={256} y={56} width={30} height={12} rx={3} fill="#f2c4b3" />

      {/* Ground shadow */}
      <ellipse cx={200} cy={196} rx={100} ry={7} fill="#e8c9b4" />

      {/* Car */}
      <path
        d="M148 184V158Q148 146 160 144L186 140L204 118Q210 112 220 112H256Q266 112 272 122L284 144Q300 146 300 160V184Z"
        fill="#b8470f"
      />
      <path d="M210 120H255L268 142H196Z" fill="#f4d0b5" />
      <circle cx={232} cy={130} r={7} fill="#c98b66" />
      <rect x={292} y={152} width={8} height={7} rx={2} fill="#fde7c7" />
      <circle cx={182} cy={186} r={14} fill="#2a2522" />
      <circle cx={182} cy={186} r={6} fill="#a7a09a" />
      <circle cx={268} cy={186} r={14} fill="#2a2522" />
      <circle cx={268} cy={186} r={6} fill="#a7a09a" />

      {/* Student with backpack */}
      <rect x={56} y={106} width={14} height={40} rx={6} fill="#d9a27c" />
      <rect x={66} y={104} width={30} height={50} rx={12} fill="#8fb5a2" />
      <circle cx={82} cy={90} r={13} fill="#8c5a3c" />
      <path d="M68 88Q70 72 86 74Q98 78 96 92Q90 82 80 84Q72 86 68 98Z" fill="#2a2522" />
      <rect x={68} y={150} width={11} height={40} rx={4} fill="#c0501a" />
      <rect x={83} y={150} width={11} height={40} rx={4} fill="#a8430f" />
      <rect x={64} y={186} width={17} height={7} rx={3} fill="#2a2522" />
      <rect x={82} y={186} width={17} height={7} rx={3} fill="#2a2522" />

      {/* Second student */}
      <circle cx={126} cy={78} r={13} fill="#b57e5a" />
      <path d="M113 76Q114 62 127 63Q139 65 139 77Q132 70 124 72Q118 74 113 82Z" fill="#2a2522" />
      <rect x={110} y={93} width={32} height={58} rx={12} fill="#e8dcc8" />
      <path d="M138 108L170 124" stroke="#b57e5a" strokeWidth={8} strokeLinecap="round" />
      <rect x={113} y={148} width={12} height={42} rx={4} fill="#3a4a3f" />
      <rect x={128} y={148} width={12} height={42} rx={4} fill="#2f3d33" />
      <rect x={109} y={186} width={18} height={7} rx={3} fill="#2a2522" />
      <rect x={127} y={186} width={18} height={7} rx={3} fill="#2a2522" />
    </svg>
  );
}
