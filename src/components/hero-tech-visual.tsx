"use client";

import { useEffect, useRef, useState } from "react";

const CX = 235;
const W = 200;
const H = 78;
const PARTICLE_COUNT = 36;

type Pt = [number, number];

function P(u: number, v: number, y: number, z = 0): Pt {
  return [CX + ((u - v) * W) / 2, y + ((u + v) * H) / 2 - z];
}

function pts(points: Pt[]): string {
  return points.map((p) => `${p[0]},${p[1]}`).join(" ");
}

type BoxProps = {
  u: number;
  v: number;
  y: number;
  s: number;
  h: number;
  top: string;
  left: string;
  right: string;
};

function IsoBox({ u, v, y, s, h, top, left, right }: BoxProps) {
  const a = P(u - s, v - s, y, h);
  const b = P(u + s, v - s, y, h);
  const c = P(u + s, v + s, y, h);
  const d = P(u - s, v + s, y, h);

  return (
    <>
      <polygon
        points={pts([d, c, P(u + s, v + s, y), P(u - s, v + s, y)])}
        fill={left}
        stroke="none"
      />
      <polygon
        points={pts([c, b, P(u + s, v - s, y), P(u + s, v + s, y)])}
        fill={right}
        stroke="none"
      />
      <polygon points={pts([a, b, c, d])} fill={top} stroke="none" />
    </>
  );
}

type SlabProps = {
  y: number;
  top: string;
  left: string;
  right: string;
  edge: string;
};

function IsoSlab({ y, top, left, right, edge }: SlabProps) {
  const a = P(-1, -1, y);
  const b = P(1, -1, y);
  const c = P(1, 1, y);
  const d = P(-1, 1, y);
  const dn = (p: Pt): Pt => [p[0], p[1] + 16];

  return (
    <>
      <polygon points={pts([d, c, dn(c), dn(d)])} fill={left} />
      <polygon points={pts([c, b, dn(b), dn(c)])} fill={right} />
      <polygon
        points={pts([a, b, c, d])}
        fill={top}
        stroke={edge}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </>
  );
}

function LayerLabel({
  y,
  title,
  subtitle,
}: {
  y: number;
  title: string;
  subtitle: string;
}) {
  return (
    <>
      <path d={`M${CX + W + 8} ${y}h16`} stroke="#999" />
      <text x={CX + W + 30} y={y} fontSize="19" fontWeight="600" fill="#222">
        {title}
      </text>
      <text
        x={CX + W + 30}
        y={y + 22}
        fontSize="14"
        fill="#555"
        className="hidden sm:block"
      >
        {subtitle}
      </text>
    </>
  );
}

const SENSOR_POSITIONS: readonly Pt[] = [
  [-0.6, -0.5],
  [0.15, -0.6],
  [0.7, -0.35],
];

const SERVER_TOWERS = [
  { u: -0.55, v: -0.3, h: 44 },
  { u: -0.05, v: -0.45, h: 62 },
  { u: 0.5, v: -0.3, h: 38 },
  { u: -0.3, v: 0.35, h: 30 },
  { u: 0.3, v: 0.4, h: 48 },
] as const;

const AI_NODES: readonly Pt[] = [
  [-0.28, -0.2],
  [-0.28, 0.22],
  [0, -0.05],
  [0.27, -0.25],
  [0.27, 0.18],
].map(([u, v]) => P(u, v, 135, 22));

const AI_EDGES: readonly [number, number][] = [
  [0, 2],
  [1, 2],
  [2, 3],
  [2, 4],
  [0, 3],
  [1, 4],
];

const DASHBOARD_BARS = [24, 40, 32, 56] as const;

type Props = {
  locale: string;
  ariaLabel: string;
};

export default function HeroTechVisual({ locale, ariaLabel }: Props) {
  const isEn = locale === "en";
  const [activeLayer, setActiveLayer] = useState(0);

  const bitRefs = useRef<(SVGRectElement | null)[]>([]);
  const carRef = useRef<SVGGElement | null>(null);

  useEffect(() => {
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let rafId = 0;

    const draw = (ms: number) => {
      const T = ms / 1000;
      bitRefs.current.forEach((r, i) => {
        if (!r) return;
        const t = (T * 0.14 + i / PARTICLE_COUNT) % 1;
        const mess = Math.max(0, 1 - t * 1.5);
        const lane = CX + ((i % 3) - 1) * 44;
        const x = lane + Math.sin(i * 7.3 + T * 1.7) * 75 * mess;
        const y = 450 - t * 485;
        const s = 7 + (i % 3) * 2 * mess;

        r.setAttribute("x", String(x - s / 2));
        r.setAttribute("y", String(y - s / 2));
        r.setAttribute("width", String(s));
        r.setAttribute("height", String(s));
        r.setAttribute(
          "transform",
          `rotate(${mess * (i * 40 + T * 90)} ${x} ${y})`
        );
        r.setAttribute(
          "fill",
          t < 0.3
            ? ["#ea3214", "#f2a20c", "#8a8a8a"][i % 3]
            : t < 0.62
              ? "#e07a3f"
              : "#079455"
        );
        r.setAttribute("opacity", String(Math.min(1, t * 8, (1 - t) * 8)));
      });

      if (carRef.current) {
        const k = (T * 0.22) % 1;
        const d = (k - 0.5) * 1.6;
        carRef.current.setAttribute(
          "transform",
          `translate(${(d * W) / 2} ${(d * H) / 2})`
        );
        carRef.current.style.opacity = String(
          Math.min(1, k * 8, (1 - k) * 8)
        );
      }

      if (!reduced) {
        rafId = window.requestAnimationFrame(draw);
      }
    };

    if (reduced) {
      draw(3000);
    } else {
      rafId = window.requestAnimationFrame(draw);
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  useEffect(() => {
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reduced) return;

    const timer = window.setInterval(() => {
      setActiveLayer((prev) => (prev + 1) % 4);
    }, 2800);

    return () => window.clearInterval(timer);
  }, []);

  const layerLabels = isEn
    ? [
        { y: 455, title: "IoT & Field", subtitle: "Raw data" },
        { y: 295, title: "Cloud AWS", subtitle: "Historical Big Data" },
        { y: 135, title: "AI Engine", subtitle: "Decisions" },
        { y: -25, title: "Software", subtitle: "Ready-to-use apps" },
      ]
    : [
        { y: 455, title: "IoT & Field", subtitle: "Data mentah" },
        { y: 295, title: "Cloud AWS", subtitle: "Big Data historis" },
        { y: 135, title: "AI Engine", subtitle: "Keputusan" },
        { y: -25, title: "Software", subtitle: "Aplikasi siap pakai" },
      ];

  const roadLineStart = P(-1, 0.35, 455);
  const roadLineEnd = P(1, 0.35, 455);

  const flatQuad = (
    u1: number,
    v1: number,
    u2: number,
    v2: number,
    z: number,
    fill: string
  ) => (
    <polygon
      points={pts([
        P(u1, v1, -25, z),
        P(u2, v1, -25, z),
        P(u2, v2, -25, z),
        P(u1, v2, -25, z),
      ])}
      fill={fill}
      stroke="#d9603f"
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
  );

  return (
    <div className="mx-auto w-full max-w-[330px] lg:ml-auto lg:mr-0 lg:max-w-[360px] xl:max-w-[380px]">
      <svg
        viewBox="0 -168 600 738"
        role="img"
        aria-label={ariaLabel}
        className="block h-auto w-full overflow-visible"
      >
        {/* Layer 1: Road, vehicle, IoT sensors */}
        <g className={`veloct-layer ${activeLayer === 0 ? "on" : ""}`}>
          <IsoSlab
            y={455}
            top="#eef8f1"
            left="#a9d5b9"
            right="#8cc5a1"
            edge="#8cc5a1"
          />
          <polygon
            points={pts([
              P(-1, 0.1, 455),
              P(1, 0.1, 455),
              P(1, 0.6, 455),
              P(-1, 0.6, 455),
            ])}
            fill="#555"
          />
          <path
            className="veloct-flow"
            d={`M${roadLineStart[0]} ${roadLineStart[1]} L${roadLineEnd[0]} ${roadLineEnd[1]}`}
            stroke="#fff"
            strokeWidth="2"
            fill="none"
          />
          <g ref={carRef}>
            <IsoBox
              u={0}
              v={0.35}
              y={455}
              s={0.11}
              h={16}
              top="#ff6a45"
              left="#c92e12"
              right="#ea3214"
            />
          </g>
          {SENSOR_POSITIONS.map(([u, v], i) => {
            const [x, y] = P(u, v, 455, 42);
            return (
              <g key={i}>
                <IsoBox
                  u={u}
                  v={v}
                  y={455}
                  s={0.04}
                  h={38}
                  top="#222"
                  left="#333"
                  right="#444"
                />
                <circle cx={x} cy={y} r="6" fill="#079455" />
                <circle
                  className="veloct-wave"
                  style={{ animationDelay: `${i * 0.5}s` }}
                  cx={x}
                  cy={y}
                  r="16"
                  fill="none"
                  stroke="#079455"
                  strokeWidth="2"
                />
              </g>
            );
          })}
          <LayerLabel {...layerLabels[0]} />
        </g>

        {/* Layer 2: Cloud & Big Data storage */}
        <g className={`veloct-layer ${activeLayer === 1 ? "on" : ""}`}>
          <IsoSlab
            y={295}
            top="#fff8e6"
            left="#f3d58a"
            right="#eac365"
            edge="#eac365"
          />
          {SERVER_TOWERS.map((tower, i) => {
            const [x, y] = P(tower.u - 0.07, tower.v + 0.16, 295, tower.h - 12);
            return (
              <g key={i}>
                <IsoBox
                  u={tower.u}
                  v={tower.v}
                  y={295}
                  s={0.16}
                  h={tower.h}
                  top="#fff"
                  left="#f08a6e"
                  right="#d9603f"
                />
                <circle
                  className="veloct-blink"
                  style={{ animationDelay: `${i * 0.3}s` }}
                  cx={x}
                  cy={y}
                  r="3"
                  fill="#fff"
                />
              </g>
            );
          })}
          <LayerLabel {...layerLabels[1]} />
        </g>

        {/* Layer 3: AI chip & neural network */}
        <g className={`veloct-layer ${activeLayer === 2 ? "on" : ""}`}>
          <IsoSlab
            y={135}
            top="#dcf1e4"
            left="#4fae7b"
            right="#2f9462"
            edge="#4fae7b"
          />
          <IsoBox
            u={0}
            v={0}
            y={135}
            s={0.45}
            h={22}
            top="#222"
            left="#0f0f0f"
            right="#333"
          />
          {AI_EDGES.map(([a, b], i) => (
            <path
              key={i}
              className="veloct-flow"
              d={`M${AI_NODES[a][0]} ${AI_NODES[a][1]} L${AI_NODES[b][0]} ${AI_NODES[b][1]}`}
              stroke="#7fe0ab"
              strokeWidth="1.5"
              fill="none"
            />
          ))}
          {AI_NODES.map((p, i) => (
            <circle
              key={i}
              className="veloct-blink"
              style={{ animationDelay: `${i * 0.25}s` }}
              cx={p[0]}
              cy={p[1]}
              r="6"
              fill="#fff"
            />
          ))}
          <LayerLabel {...layerLabels[2]} />
        </g>

        {/* Layer 4: Software dashboard */}
        <g className={`veloct-layer ${activeLayer === 3 ? "on" : ""}`}>
          <IsoSlab
            y={-25}
            top="#ffeae5"
            left="#f4ab98"
            right="#e98e77"
            edge="#e98e77"
          />
          {flatQuad(-0.7, -0.65, 0.55, 0.6, 12, "#fff")}
          {flatQuad(-0.7, -0.65, 0.55, -0.4, 13, "#ea3214")}
          {DASHBOARD_BARS.map((h, i) => (
            <IsoBox
              key={i}
              u={-0.45 + i * 0.26}
              v={0.15}
              y={-25}
              s={0.08}
              h={h}
              top="#7fe0ab"
              left="#079455"
              right="#0a7a48"
            />
          ))}
          <IsoBox
            u={0.75}
            v={0.3}
            y={-25}
            s={0.13}
            h={10}
            top="#fff"
            left="#222"
            right="#333"
          />
          <LayerLabel {...layerLabels[3]} />
        </g>

        {/* Rising data particles */}
        <g aria-hidden="true">
          {Array.from({ length: PARTICLE_COUNT }, (_, i) => (
            <rect
              key={i}
              ref={(el) => {
                bitRefs.current[i] = el;
              }}
              rx="2"
            />
          ))}
        </g>

        {/* Status badge */}
        <g transform="translate(330 -142)">
          <rect
            width="196"
            height="44"
            rx="22"
            fill="#fff"
            stroke="#8cc5a1"
          />
          <circle className="veloct-blink" cx="24" cy="22" r="6" fill="#079455" />
          <text x="40" y="27" fontSize="15" fill="#222">
            {isEn ? "Predictions updated" : "Prediksi diperbarui"}
          </text>
        </g>
      </svg>
    </div>
  );
}
