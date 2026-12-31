"use client";

import { useEffect, useRef, useState } from "react";

type Effect = "naik" | "turun" | "kiri" | "kanan" | "pop" | "dum";

const EFFECT_CLASS: Record<Effect, string> = {
  naik: "animate-reveal-naik",
  turun: "animate-reveal-turun",
  kiri: "animate-reveal-kiri",
  kanan: "animate-reveal-kanan",
  pop: "animate-reveal-pop",
  dum: "animate-reveal-dum",
};

type Props = {
  effect: Effect;
  delay?: number;
  className?: string;
  children: React.ReactNode;
};

export default function Reveal({
  effect,
  delay = 0,
  className = "",
  children,
}: Props) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      requestAnimationFrame(() => setVisible(true));
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={visible && delay ? { animationDelay: `${delay}ms` } : undefined}
      className={`${
        visible ? EFFECT_CLASS[effect] : "reveal-pending"
      } ${className}`}
    >
      {children}
    </div>
  );
}
