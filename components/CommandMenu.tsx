"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { site } from "@/lib/site";
type Item = { label: string; hint: string; action: () => void };
export default function CommandMenu() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const items: Item[] = useMemo(() => [
    { label: "Telecom Ticket Triage Agent", hint: "Case study + live demo", action: () => router.push(site.caseStudy) },
    { label: "Ask about Ufedo", hint: "Case study", action: () => router.push(site.askStudy) },
    { label: "Platform Engineering IDP", hint: "GitHub", action: () => window.open(site.platformRepo, "_blank", "noopener") },
    { label: "Selected work", hint: "Home", action: () => router.push("/#work") },
    { label: "Experience", hint: "Home", action: () => router.push("/#experience") },
    { label: "Field notes", hint: "Writing", action: () => router.push("/notes") },
    { label: "Download CV", hint: "PDF", action: () => { window.location.href = site.cv; } },
    { label: "Copy email address", hint: site.email, action: () => { void navigator.clipboard?.writeText(site.email); } },
    { label: "Email Ufedo", hint: site.email, action: () => { window.location.href = `mailto:${site.email}`; } },
    { label: "LinkedIn", hint: "Profile", action: () => window.open(site.linkedin, "_blank", "noopener") },
    { label: "GitHub", hint: "Code", action: () => window.open(site.github, "_blank", "noopener") },
  ], [router]);
  const filtered = items.filter((i) => i.label.toLowerCase().includes(query.toLowerCase()));
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setOpen((o) => !o); setQuery(""); setIndex(0); }
      if (e.key === "Escape") setOpen(false);
    };
    const onOpen = () => { setOpen(true); setQuery(""); setIndex(0); };
    window.addEventListener("keydown", onKey);
    window.addEventListener("open-command-menu", onOpen);
    return () => { window.removeEventListener("keydown", onKey); window.removeEventListener("open-command-menu", onOpen); };
  }, []);
  useEffect(() => { if (open) input.current?.focus(); }, [open]);
  if (!open) return null;
  const run = (item: Item) => { setOpen(false); item.action(); };
  return (
    <div className="fixed inset-0 z-[60] flex items-start justify-center bg-black/50 p-4 pt-[12vh]" onClick={() => setOpen(false)}>
      <div role="dialog" aria-modal="true" aria-label="Command menu" className="w-full max-w-lg overflow-hidden rounded-2xl border border-line bg-bg shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <input ref={input} value={query} onChange={(e) => { setQuery(e.target.value); setIndex(0); }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") { e.preventDefault(); setIndex((i) => Math.min(filtered.length - 1, i + 1)); }
            if (e.key === "ArrowUp") { e.preventDefault(); setIndex((i) => Math.max(0, i - 1)); }
            if (e.key === "Enter" && filtered[index]) run(filtered[index]);
          }}
          placeholder="Jump to a project, note, CV…" aria-label="Search commands"
          className="min-h-12 w-full border-b border-line bg-transparent px-4 text-base outline-none" />
        <ul role="listbox" aria-label="Commands" className="max-h-80 overflow-y-auto p-2">
          {filtered.map((item, i) => (
            <li key={item.label}>
              <button type="button" role="option" aria-selected={i === index} onMouseEnter={() => setIndex(i)} onClick={() => run(item)}
                className={`flex min-h-11 w-full items-center justify-between rounded-xl px-3 text-left text-sm ${i === index ? "bg-panel text-accent" : ""}`}>
                <span className="font-medium">{item.label}</span><span className="text-muted">{item.hint}</span>
              </button>
            </li>
          ))}
          {filtered.length === 0 && <li className="px-3 py-4 text-sm text-muted">Nothing matches.</li>}
        </ul>
      </div>
    </div>
  );
}
