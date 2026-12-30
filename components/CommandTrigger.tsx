"use client";
export default function CommandTrigger() {
  return (
    <button type="button" aria-label="Open command menu (Command K)"
      onClick={() => window.dispatchEvent(new Event("open-command-menu"))}
      className="hidden min-h-11 items-center gap-1 rounded-full border border-line px-3 font-mono text-xs text-muted hover:text-accent sm:inline-flex">
      ⌘K
    </button>
  );
}
