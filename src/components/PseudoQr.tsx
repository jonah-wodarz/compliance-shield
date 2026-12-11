// A deliberately fake QR code (B-9): always the same pattern, stamped "DEMO", not scannable.
// A real code would invite scanning, and links only work on the demo device (D-3).

const SIZE = 25;

/** Fixed pseudo-random modules (small LCG with a constant seed), so the picture never changes. */
function modules(): boolean[][] {
  let seed = 20261211;
  const next = () => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return seed / 2147483648;
  };
  return Array.from({ length: SIZE }, () => Array.from({ length: SIZE }, () => next() < 0.48));
}

function inFinder(x: number, y: number): boolean {
  const corner = (cx: number, cy: number) => x >= cx && x < cx + 8 && y >= cy && y < cy + 8;
  return corner(0, 0) || corner(SIZE - 8, 0) || corner(0, SIZE - 8);
}

const GRID = modules();

export function PseudoQr({ size = 180 }: { size?: number }) {
  const finders = [
    [0, 0],
    [SIZE - 7, 0],
    [0, SIZE - 7],
  ];
  return (
    <svg width={size} height={size} viewBox={`-2 -2 ${SIZE + 4} ${SIZE + 4}`} role="img" aria-label="Sample QR code (demo, not scannable)">
      <rect x={-2} y={-2} width={SIZE + 4} height={SIZE + 4} fill="white" />
      {GRID.flatMap((row, y) =>
        row.map((on, x) => (on && !inFinder(x, y) ? <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill="#1e293b" /> : null)),
      )}
      {finders.map(([x, y]) => (
        <g key={`${x}-${y}`}>
          <rect x={x} y={y} width={7} height={7} fill="#1e293b" />
          <rect x={x + 1} y={y + 1} width={5} height={5} fill="white" />
          <rect x={x + 2} y={y + 2} width={3} height={3} fill="#1e293b" />
        </g>
      ))}
      <g transform={`rotate(-18 ${SIZE / 2} ${SIZE / 2})`}>
        <rect x={1} y={SIZE / 2 - 3} width={SIZE - 2} height={6} fill="white" stroke="#c0392b" strokeWidth={0.6} rx={0.8} />
        <text x={SIZE / 2} y={SIZE / 2 + 1.6} textAnchor="middle" fontSize={4.4} fontWeight={700} fill="#c0392b" fontFamily="system-ui, sans-serif">
          DEMO
        </text>
      </g>
    </svg>
  );
}
