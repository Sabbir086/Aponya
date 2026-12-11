"use client";

import * as React from "react";

export function ScrollReveal({
  children,
  delayMs = 0,
  className = "",
}: {
  children: React.ReactNode;
  delayMs?: number;
  className?: string;
}) {
  const ref = React.useRef<HTMLDivElement>(null);
  const [visible, setVisible] = React.useState(false);

  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      data-visible={visible}
      style={{ transitionDelay: `${Math.min(delayMs, 240)}ms` }}
      className={`aponya-reveal ${className}`}
    >
      {children}
    </div>
  );
}

export function AnimatedStat({
  value,
  label,
  suffix = "",
}: {
  value: number;
  label: string;
  suffix?: string;
}) {
  const ref = React.useRef<HTMLDivElement>(null);
  const [display, setDisplay] = React.useState(value);
  const hasAnimated = React.useRef(false);

  React.useEffect(() => {
    const el = ref.current;
    if (!el || hasAnimated.current) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !hasAnimated.current) {
          hasAnimated.current = true;
          const start = performance.now();
          const duration = 800;
          const step = (now: number) => {
            const t = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - t, 3);
            setDisplay(Math.round(eased * value));
            if (t < 1) requestAnimationFrame(step);
          };
          requestAnimationFrame(step);
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [value]);

  return (
    <div
      ref={ref}
      className="rounded-2xl border border-sand bg-surface px-5 py-4 text-center shadow-xs"
    >
      <div className="font-heading text-3xl font-bold tabular-nums text-moss">
        {display}
        {suffix}
      </div>
      <div className="mt-1 text-sm font-medium text-ink-muted">{label}</div>
    </div>
  );
}

export function HeroAmbientVisual() {
  return (
    <div
      aria-hidden="true"
      className="aponya-hero-ambient pointer-events-none select-none"
    >
      <svg viewBox="0 0 240 160" className="h-auto w-full max-w-[240px]">
        <circle cx="65" cy="75" r="36" fill="#DCCCAC" fillOpacity="0.65" />
        <circle cx="155" cy="60" r="28" fill="#99AD7A" fillOpacity="0.45" />
        <circle cx="120" cy="110" r="22" fill="#546B41" fillOpacity="0.25" />
        <path
          d="M65,75 L155,60 L120,110 Z"
          fill="none"
          stroke="#546B41"
          strokeWidth="2"
          strokeDasharray="4 4"
        />
      </svg>
    </div>
  );
}
