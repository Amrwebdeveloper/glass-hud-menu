"use client";

const DEPTH = 18;
const NEAR = [201, 217, 238];
const FAR = [26, 41, 66];

export const STEP = 0.25;

function layerColour(i: number): string {
  const t = i / (DEPTH - 1);
  const [r, g, b] = NEAR.map((n, k) => Math.round(n + (FAR[k] - n) * t));
  return `rgb(${r}, ${g}, ${b})`;
}

export default function Wordmark({ text = "Derabia" }: { text?: string }) {
  return (
    <h1 className="wordmark">
      <span className="wordmark__stack" aria-hidden="true">
        {Array.from({ length: DEPTH }, (_, i) => (
          <span
            key={i}
            className="wordmark__layer"
            style={{ color: layerColour(i), zIndex: DEPTH - i }}
          >
            {text}
          </span>
        ))}
      </span>

      <span className="wordmark__face">{text}</span>
    </h1>
  );
}
