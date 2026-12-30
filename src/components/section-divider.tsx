"use client";

import { useEffect, useRef } from "react";

const COLORS = ["#ea4a2a", "#329e57", "#f2a20c"] as const;
// [startX, startY, endX, endY, colorIndex]
const PATHS: readonly [number, number, number, number, number][] = [
  [0.08, 0.82, 0.45, 0.52, 0],
  [0.35, 0.78, 0.88, 0.14, 1],
  [0.48, 0.74, 0.93, 0.2, 1],
  [0.84, 0.2, 0.94, 0.08, 2],
];

function rnd(n: number): number {
  const v = Math.sin(n * 91.7) * 43758.5;
  return v - Math.floor(v);
}

function drawSquare(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  angle: number,
  fill: string
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = fill;
  ctx.fillRect(-size / 2, -size / 2, size, size);
  ctx.restore();
}

function makeGradient(
  ctx: CanvasRenderingContext2D,
  colors: readonly [string, string],
  y0: number,
  y1: number
): CanvasGradient {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, colors[0]);
  g.addColorStop(1, colors[1]);
  return g;
}

type Props = {
  variant?: "stairs" | "data";
  topColor: string;
  bottomColor: string;
  stairColors?: [string, string];
  flipX?: boolean;
  flipY?: boolean;
  className?: string;
};

export default function SectionDivider({
  variant = "stairs",
  topColor,
  bottomColor,
  stairColors = ["#b5e5ca", "#daeee0"],
  flipX = false,
  flipY = false,
  className = "",
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;

    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isData = variant === "data";
    let width = 0;
    let height = 0;
    let active = false;
    let rafId = 0;

    const draw = (ms: number) => {
      if (!width || !height) return;
      const t = ms / 1000;

      ctx.clearRect(0, 0, width, height);
      if (topColor !== "transparent" || bottomColor !== "transparent") {
        ctx.fillStyle = makeGradient(
          ctx,
          [
            topColor === "transparent" ? "rgba(255,255,255,0)" : topColor,
            bottomColor === "transparent" ? "rgba(255,255,255,0)" : bottomColor,
          ],
          0,
          height
        );
        ctx.fillRect(0, 0, width, height);
      }

      if (isData) {
        const spacing = Math.max(20, width / 32);
        const size = spacing * 0.5;
        const shift = (t * 24) % spacing;
        const order = Math.floor((t * 24) / spacing);

        for (let i = -1; i < width / spacing + 1; i++) {
          for (let row = 0; row < 2; row++) {
            const n = (i - order) * 2 + row;
            const x = i * spacing + shift;
            const chaos = Math.max(0, 1 - x / (width * 0.65));
            const y =
              height * 0.5 +
              (row - 0.5) * spacing +
              (rnd(n) - 0.5) * height * 0.5 * chaos +
              Math.sin(t * 2 + n) * 7 * chaos;

            const fill =
              rnd(n + 7) < chaos
                ? ["#222222", "#6b6b6b", "#959595", "#c4c4c4"][
                    Math.floor(rnd(n + 3) * 4)
                  ]
                : rnd(n + 5) > 0.96
                  ? "#f2b705"
                  : "#2f9e50";

            drawSquare(
              ctx,
              x,
              y,
              size * (1 + (rnd(n + 1) - 0.5) * chaos),
              Math.sin(t + n) * 0.5 * chaos,
              fill
            );
          }
        }
        return;
      }

      const drawW = Math.max(820, width);
      const offsetX = (width - drawW) / 2;
      const scale = Math.max(0.75, Math.min(1, drawW / 1100));

      ctx.save();
      ctx.translate(flipX ? width - offsetX : offsetX, flipY ? height : 0);
      ctx.scale(flipX ? -1 : 1, flipY ? -1 : 1);

      // Stepped staircase background
      ctx.fillStyle = makeGradient(ctx, stairColors, 0, height);
      ctx.beginPath();
      ctx.moveTo(0, height);
      for (let i = 0; i < 14; i++) {
        const y = height * (0.9 - 0.82 * Math.pow(i / 13, 1.25));
        ctx.lineTo((drawW * i) / 14, y);
        ctx.lineTo((drawW * (i + 1)) / 14, y);
      }
      ctx.lineTo(drawW, height);
      ctx.fill();

      // Circuit paths with travelling light pulse
      PATHS.forEach(([x0, y0, x1, y1, colorIdx], j) => {
        const steps = colorIdx === 2 ? 1 : 3;
        const dx = ((x1 - x0) * drawW) / steps;
        const dy = ((y1 - y0) * height) / steps;
        const path = new Path2D();

        let x = x0 * drawW;
        let y = y0 * height;
        let length = 0;
        path.moveTo(x, y);

        for (let i = 0; i < steps; i++) {
          x += dx * 0.6;
          path.lineTo(x, y);
          x += dx * 0.4;
          y += dy;
          path.lineTo(x, y);
          length += dx * 0.6 + Math.hypot(dx * 0.4, dy);
        }

        const dashLen = Math.max(28, 48 * scale);
        ctx.strokeStyle = COLORS[colorIdx];
        ctx.lineWidth = Math.max(1.5, 2 * scale);
        ctx.globalAlpha = 0.35;
        ctx.setLineDash([]);
        ctx.stroke(path);

        ctx.globalAlpha = 1;
        ctx.lineWidth = Math.max(2.2, 3 * scale);
        ctx.lineCap = "round";
        ctx.setLineDash([dashLen, length + dashLen]);
        ctx.lineDashOffset =
          -((t * 160 * scale + j * 170 * scale) % (length + dashLen * 2)) +
          dashLen;
        ctx.stroke(path);
      });
      ctx.setLineDash([]);

      // Floating squares and pulsing dots
      const squareSize = Math.max(7.5, drawW * 0.011);
      const floatAmp = 6 * scale;
      for (let i = 0; i < 13; i++) {
        const x = drawW * (0.07 + i * 0.071);
        const y =
          height * (0.72 - i * 0.053) + Math.sin(t * 1.4 + i * 0.8) * floatAmp;
        const colorIdx = i < 5 ? 0 : i < 12 ? 1 : 2;
        drawSquare(
          ctx,
          x,
          y,
          squareSize,
          Math.sin(t * 0.9 + i) * 0.6,
          COLORS[colorIdx]
        );

        ctx.globalAlpha = 0.25 + 0.55 * Math.abs(Math.sin(t * 1.3 + i));
        ctx.fillStyle = COLORS[colorIdx];
        ctx.beginPath();
        ctx.arc(
          x + drawW * 0.035,
          y + (rnd(i) - 0.5) * height * 0.25,
          Math.max(1.5, (2 + rnd(i + 2) * 3) * scale),
          0,
          Math.PI * 2
        );
        ctx.fill();
        ctx.globalAlpha = 1;
      }

      ctx.restore();
    };

    const measure = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = cv.clientWidth;
      height = cv.clientHeight;
      cv.width = Math.round(width * dpr);
      cv.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw(performance.now());
    };

    const tick = (ms: number) => {
      draw(ms);
      if (active) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    window.addEventListener("resize", measure);
    measure();

    let observer: IntersectionObserver | null = null;
    if (!calm) {
      observer = new IntersectionObserver(([entry]) => {
        active = entry.isIntersecting;
        window.cancelAnimationFrame(rafId);
        if (active) {
          rafId = window.requestAnimationFrame(tick);
        }
      });
      observer.observe(cv);
    }

    return () => {
      window.removeEventListener("resize", measure);
      window.cancelAnimationFrame(rafId);
      observer?.disconnect();
    };
  }, [variant, topColor, bottomColor, stairColors, flipX, flipY]);

  const heightClass =
    variant === "data"
      ? "h-[clamp(88px,14vw,200px)]"
      : "h-[clamp(112px,22vw,360px)]";

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`block w-full ${heightClass} ${className}`}
    />
  );
}
