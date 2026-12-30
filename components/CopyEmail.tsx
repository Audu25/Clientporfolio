"use client";
import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { site } from "@/lib/site";
export default function CopyEmail() {
  const [copied, setCopied] = useState(false);
  return (
    <button type="button" aria-label={`Copy email address ${site.email}`}
      onClick={async () => { try { await navigator.clipboard.writeText(site.email); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { window.location.href = `mailto:${site.email}`; } }}
      className="inline-flex min-h-11 items-center gap-1.5 font-medium hover:text-accent">
      {copied ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
      {copied ? "Copied" : "Copy email"}
    </button>
  );
}
