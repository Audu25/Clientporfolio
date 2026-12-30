"use client";
import { useEffect, useRef, useState } from "react";
/** Counts up once when visible; renders final value immediately for reduced motion / no JS value in aria-label. */
export default function CountUp({ value, suffix = "%" }: { value: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState(value);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return; io.disconnect();
      const start = performance.now();
      const tick = (now: number) => {
        const p = Math.min(1, (now - start) / 700);
        setShown(Math.round(value * p * 10) / 10);
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }, { threshold: 0.4 });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [value]);
  const text = Number.isInteger(value) ? String(Math.round(shown)) : shown.toFixed(1);
  return <span ref={ref} aria-label={`${value}${suffix}`}>{text}{suffix}</span>;
}
