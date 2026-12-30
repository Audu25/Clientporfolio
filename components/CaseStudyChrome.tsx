"use client";
import { useEffect, useState } from "react";
/** Scroll progress bar + sticky table of contents (desktop) for case studies. */
export default function CaseStudyChrome({ items }: { items: { id: string; label: string }[] }) {
  const [progress, setProgress] = useState(0);
  const [active, setActive] = useState(items[0]?.id ?? "");
  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      setProgress(max > 0 ? Math.min(1, scrollY / max) : 0);
      let current = items[0]?.id ?? "";
      for (const item of items) {
        const el = document.getElementById(item.id);
        if (el && el.getBoundingClientRect().top <= 140) current = item.id;
      }
      setActive(current);
    };
    onScroll();
    addEventListener("scroll", onScroll, { passive: true });
    return () => removeEventListener("scroll", onScroll);
  }, [items]);
  return (
    <>
      <div aria-hidden="true" className="fixed inset-x-0 top-0 z-50 h-0.5 bg-transparent">
        <div className="h-full bg-accent transition-[width] duration-150" style={{ width: `${progress * 100}%` }} />
      </div>
      <nav aria-label="On this page" className="sticky top-24 hidden self-start lg:block">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">On this page</p>
        <ul className="mt-3 space-y-1 border-l border-line">
          {items.map((item) => (
            <li key={item.id}>
              <a href={`#${item.id}`} aria-current={active === item.id ? "true" : undefined}
                className={`block py-1.5 pl-4 text-sm transition-colors ${active === item.id ? "font-semibold text-accent" : "text-muted hover:text-fg"}`}>
                {item.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}
