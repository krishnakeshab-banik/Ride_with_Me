const COLUMNS = [0, 1, 2, 3];
const ROWS = [0, 1, 2];
const TILE = { width: 50, height: 42, gap: 9 };
const PARK_TILE = { column: 1, row: 1 };

const Pin = ({ x, y, fill }: { x: number; y: number; fill: string }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M0 0C-6-10-14-16-14-26a14 14 0 1 1 28 0C14-16 6-10 0 0Z" fill={fill} />
    <circle cy={-26} r={5} fill="#fef0e5" />
  </g>
);

/** Decorative route-on-a-map artwork for the welcome screen. */
export function JourneyMapIllustration({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 320 240" role="img" aria-label="A car travelling along a route between two pins" className={className}>
      <g transform="rotate(-6 160 120)">
        {ROWS.flatMap((row) =>
          COLUMNS.map((column) => {
            const isPark = column === PARK_TILE.column && row === PARK_TILE.row;
            return (
              <rect
                key={`${column}-${row}`}
                x={50 + column * (TILE.width + TILE.gap)}
                y={40 + row * (TILE.height + TILE.gap)}
                width={TILE.width}
                height={TILE.height}
                rx={8}
                fill={isPark ? '#cfe3c6' : '#f2dccc'}
                stroke="#e3c3ad"
                strokeDasharray="3 3"
              />
            );
          }),
        )}
      </g>
      <path
        d="M70 190C110 192 92 142 132 140S160 110 202 100S240 70 252 48"
        fill="none"
        stroke="#2a2522"
        strokeWidth={9}
        strokeLinecap="round"
      />
      <path
        d="M70 190C110 192 92 142 132 140S160 110 202 100S240 70 252 48"
        fill="none"
        stroke="#fef0e5"
        strokeWidth={2}
        strokeLinecap="round"
        strokeDasharray="1 7"
      />
      <g transform="translate(150 122) rotate(-28)">
        <rect x={-20} y={-11} width={40} height={22} rx={8} fill="#b8470f" />
        <rect x={-6} y={-8} width={14} height={16} rx={3} fill="#f4d0b5" />
        <rect x={-18} y={-12} width={6} height={4} rx={1} fill="#2a2522" />
        <rect x={-18} y={8} width={6} height={4} rx={1} fill="#2a2522" />
      </g>
      <Pin x={252} y={50} fill="#b8470f" />
      <Pin x={66} y={198} fill="#e8a583" />
    </svg>
  );
}
