"use client";

import { useEffect, useRef, useState } from "react";

type Props = {
  locale: string;
};

export default function PatentSpeedDemo({ locale }: Props) {
  const isEn = locale === "en";
  const [paused, setPaused] = useState(false);

  const pausedRef = useRef(false);
  const numRef = useRef<HTMLSpanElement | null>(null);
  const msgRef = useRef<HTMLDivElement | null>(null);
  const carRef = useRef<SVGGElement | null>(null);
  const beamRef = useRef<SVGPathElement | null>(null);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reduced) {
      pausedRef.current = true;
      requestAnimationFrame(() => setPaused(true));
    }

    let fast = true;
    let p = reduced ? 0.7 : 0;
    let last = 0;
    let rafId = 0;

    const paint = () => {
      const x = -90 + p * 500;
      const speed = fast ? 62 : 46;
      const v = Math.round(speed * Math.max(0, Math.min(1, (x - 100) / 90)));

      if (carRef.current) {
        carRef.current.setAttribute("transform", `translate(${x})`);
      }
      if (beamRef.current) {
        beamRef.current.setAttribute("opacity", x > 100 && x < 220 ? "0.25" : "0");
      }

      const color = v > 50 ? "#ff6a45" : "#5fd07f";
      if (numRef.current) {
        numRef.current.textContent = String(v);
        numRef.current.style.color = color;
      }
      if (msgRef.current) {
        msgRef.current.style.color = color;
        msgRef.current.textContent = !v
          ? isEn
            ? "Measuring..."
            : "Mengukur..."
          : v < speed
            ? isEn
              ? "Reading..."
              : "Membaca..."
            : fast
              ? isEn
                ? "Slow down"
                : "Kurangi kecepatan"
              : isEn
                ? "Thank you, safe"
                : "Terima kasih, aman";
      }
    };

    const loop = (ms: number) => {
      const dt = Math.min(ms - (last || ms), 50);
      last = ms;
      if (!pausedRef.current) {
        p += dt / (fast ? 4500 : 6000);
        if (p >= 1) {
          p = 0;
          fast = !fast;
        }
        paint();
      }
      rafId = window.requestAnimationFrame(loop);
    };

    paint();
    rafId = window.requestAnimationFrame(loop);

    return () => window.cancelAnimationFrame(rafId);
  }, [isEn]);

  return (
    <div className="mx-auto w-full max-w-[440px] text-center">
      <div className="mx-auto w-[240px] rounded-[18px] bg-neutral-900 p-4 text-[15px] text-neutral-300 shadow-sm">
        <p>{isEn ? "Your Speed" : "Kecepatan Anda"}</p>
        <span
          ref={numRef}
          className="block text-[76px] font-bold leading-[1.1] tabular-nums"
        >
          0
        </span>
        <p>{isEn ? "km/h" : "km/jam"}</p>
        <div ref={msgRef} className="mt-1 text-base font-semibold">
          {isEn ? "Measuring..." : "Mengukur..."}
        </div>
      </div>

      <svg
        viewBox="0 0 400 130"
        aria-hidden="true"
        className="block h-auto w-full"
      >
        <path d="M200 0V88" stroke="#555" strokeWidth="6" />
        <path ref={beamRef} d="M200 22L140 100H260Z" fill="#079455" opacity="0" />
        <rect x="188" y="12" width="24" height="18" rx="4" fill="#079455" />
        <rect y="88" width="400" height="36" fill="#555" />
        <path
          d="M0 106H400"
          stroke="#fff"
          strokeWidth="2"
          strokeDasharray="16 14"
        />
        <g ref={carRef}>
          <path
            d="M0 100V86h12l10-16h30l14 16h14v14z"
            fill="#ea3214"
          />
          <path
            d="M26 74h11v12H19zM41 74h10l10 12H41z"
            fill="#fff"
          />
          <circle cx="18" cy="100" r="9" fill="#222" />
          <circle cx="63" cy="100" r="9" fill="#222" />
        </g>
        <circle
          cx="360"
          cy="45"
          r="24"
          fill="#fff"
          stroke="#ea3214"
          strokeWidth="6"
        />
        <text
          x="360"
          y="52"
          textAnchor="middle"
          fontSize="20"
          fontWeight="700"
          fill="#222"
        >
          50
        </text>
        <path d="M360 69V88" stroke="#555" strokeWidth="4" />
      </svg>

      <button
        type="button"
        onClick={() => setPaused((prev) => !prev)}
        className="mt-1 cursor-pointer rounded-lg border border-neutral-400 bg-transparent px-4 py-2 text-sm font-medium text-neutral-800 transition-colors hover:bg-neutral-200"
      >
        {paused ? (isEn ? "Play" : "Putar") : isEn ? "Pause" : "Jeda"}
      </button>
      <small className="mt-2.5 block text-xs text-neutral-600">
        {isEn
          ? "Simulation, 50 km/h speed limit"
          : "Simulasi, batas kecepatan 50 km/jam"}
      </small>
    </div>
  );
}
