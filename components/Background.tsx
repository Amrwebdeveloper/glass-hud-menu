const R = 22;
const HEX_W = Math.sqrt(3) * R;
const HEX_H = 3 * R;
const HALF_W = HEX_W / 2;
const ROW_H = 1.5 * R;

function hexPath(cx: number, cy: number): string {
  const h = R / 2;
  return (
    `M${cx} ${cy - R}` +
    `L${cx - HALF_W} ${cy - h}` +
    `L${cx - HALF_W} ${cy + h}` +
    `L${cx} ${cy + R}` +
    `L${cx + HALF_W} ${cy + h}` +
    `L${cx + HALF_W} ${cy - h}Z`
  );
}

export default function Background() {
  return (
    <div id="bg" aria-hidden="true">
      <svg className="bg-grid" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern
            id="hex-grid"
            width={HEX_W}
            height={HEX_H}
            patternUnits="userSpaceOnUse"
          >
            <g fill="none" stroke="currentColor" strokeWidth="0.6">
              <path d={hexPath(0, 0)} />
              <path d={hexPath(HEX_W, 0)} />
              <path d={hexPath(0, HEX_H)} />
              <path d={hexPath(HEX_W, HEX_H)} />
              <path d={hexPath(HALF_W, ROW_H)} />
            </g>
          </pattern>
        </defs>

        <rect width="100%" height="100%" fill="url(#hex-grid)" />
      </svg>
    </div>
  );
}
