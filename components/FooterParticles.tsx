"use client";

import { useEffect, useRef } from "react";
import { useViewport } from "@/lib/viewport";

const COLORS: readonly [number, number, number][] = [
  [58, 240, 226],
  [96, 186, 255],
  [138, 154, 255],
  [232, 246, 255],
];

const SPRITE = 64;

type Dot = {
  x: number;
  y: number;
  r: number;
  soft: number;
  rise: number;
  sway: number;
  swaySpeed: number;
  swayPhase: number;
  twinkleSpeed: number;
  twinklePhase: number;
  age: number;
  life: number;
  color: number;
};

function makeSprite(rgb: readonly [number, number, number]): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = c.height = SPRITE;
  const g = c.getContext("2d")!;
  const half = SPRITE / 2;
  const [r, gr, b] = rgb;

  const grad = g.createRadialGradient(half, half, 0, half, half, half);
  grad.addColorStop(0, `rgba(255,255,255,0.95)`);
  grad.addColorStop(0.18, `rgba(${r},${gr},${b},0.9)`);
  grad.addColorStop(0.45, `rgba(${r},${gr},${b},0.22)`);
  grad.addColorStop(1, `rgba(${r},${gr},${b},0)`);

  g.fillStyle = grad;
  g.fillRect(0, 0, SPRITE, SPRITE);
  return c;
}

const rand = (min: number, max: number) => min + Math.random() * (max - min);

export default function FooterParticles() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { width, height, dpr, reducedMotion, ready } = useViewport();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !ready) return;

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const scale = Math.min(dpr, 2);
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);

    const sprites = COLORS.map(makeSprite);

    const band = Math.min(height * 0.62, 680);
    const bandTop = height - band;
    const count = Math.round(Math.min(Math.max(width / 26, 18), 62));

    const spawn = (dot: Dot, seeded: boolean) => {
      dot.x = rand(-40, width + 40);
      dot.y = seeded ? rand(bandTop, height + 30) : rand(height, height + 90);
      const bokeh = Math.random() < 0.1;
      dot.r = bokeh ? rand(2.2, 3.6) : rand(0.32, 1.15);
      dot.soft = bokeh ? rand(0.16, 0.3) : 1;
      dot.rise = bokeh ? rand(5, 13) : rand(9, 34);
      dot.sway = rand(6, 26);
      dot.swaySpeed = rand(0.2, 0.75);
      dot.swayPhase = rand(0, Math.PI * 2);
      dot.twinkleSpeed = rand(0.9, 3.1);
      dot.twinklePhase = rand(0, Math.PI * 2);
      dot.life = rand(7, 18);
      dot.age = seeded ? rand(0, dot.life * 0.85) : 0;
      dot.color = Math.random() < 0.14 ? 3 : Math.floor(rand(0, 3));
    };

    const dots: Dot[] = Array.from({ length: count }, () => {
      const dot = {} as Dot;
      spawn(dot, true);
      return dot;
    });

    const draw = (time: number) => {
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      ctx.clearRect(0, 0, width, height);
      ctx.globalCompositeOperation = "lighter";

      for (const dot of dots) {
        const t = dot.age / dot.life;
        const fade =
          t < 0.2 ? t / 0.2 : t > 0.67 ? Math.max(0, (1 - t) / 0.33) : 1;
        const climb = Math.max(0, Math.min(1, (dot.y - bandTop) / band));
        const twinkle =
          0.55 + 0.45 * Math.sin(time * dot.twinkleSpeed + dot.twinklePhase);

        const alpha = fade * climb * twinkle * dot.soft;
        if (alpha <= 0.01) continue;

        const x =
          dot.x + Math.sin(time * dot.swaySpeed + dot.swayPhase) * dot.sway;
        const size = dot.r * 8;

        ctx.globalAlpha = alpha;
        ctx.drawImage(
          sprites[dot.color],
          x - size / 2,
          dot.y - size / 2,
          size,
          size,
        );
      }

      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
    };

    if (reducedMotion) {
      draw(0);
      return;
    }

    let frame = 0;
    let last = performance.now();

    const loop = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;

      for (const dot of dots) {
        dot.age += dt;
        dot.y -= dot.rise * dt;
        if (dot.age >= dot.life || dot.y < bandTop - 30) spawn(dot, false);
      }

      draw(now / 1000);
      frame = requestAnimationFrame(loop);
    };

    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [width, height, dpr, reducedMotion, ready]);

  return (
    <footer className="page-footer" aria-hidden="true">
      <canvas ref={canvasRef} className="footer-motes" />
    </footer>
  );
}
